# Rscript tools/hla-a-example.R, from the package root, with samtools and vg
# on the PATH: writes inst/extdata/hla-a.json, NA12878's reads at the end of
# HLA-A exon 3 mapped onto the HPRC graph cut from its walk file, and
# inst/extdata/hla-a-grch38.json, the same reads mapped onto GRCh38 alone
devtools::load_all(quiet = TRUE)

walks <- "https://jbrowse.org/demos/hprc/hprc-v2.1-mc-grch38-chr6-sequences-f8.GRCh38.walks.gz"
cram <- "https://s3.amazonaws.com/1000genomes/1000G_2504_high_coverage/data/ERR3239334/NA12878.final.cram"
fasta <- "https://ftp.1000genomes.ebi.ac.uk/vol1/ftp/technical/reference/GRCh38_reference_genome/GRCh38_full_analysis_set_plus_decoy_hla.fa"
gene <- "chr6:29,941,001-29,947,000"
shown_region <- "chr6:29,943,381-29,943,520"
haplotypes <- c("CHM13#0", "HG00408#1")

work <- tempfile("hla-a-")
dir.create(work)
work_file <- function(name) file.path(work, name)
run <- function(command, args, stdout = "") {
  status <- system2(command, args, stdout = stdout)
  if (status != 0) stop(command, " failed", call. = FALSE)
}

oriented <- function(s) paste0(sub("^-", "", s), ifelse(startsWith(s, "-"), "-", "+"))

write_gfa <- function(graph, name) {
  links <- unique(unlist(lapply(graph$tracks, function(track) {
    s <- oriented(unlist(track$sequence))
    from <- head(s, -1)
    to <- s[-1]
    sprintf("L\t%s\t%s\t%s\t%s\t0M", substr(from, 1, nchar(from) - 1), substring(from, nchar(from)),
            substr(to, 1, nchar(to) - 1), substring(to, nchar(to)))
  })))
  paths <- vapply(graph$tracks, function(track) {
    sprintf("P\t%s\t%s\t*", gsub("#", "_", track$name), paste(oriented(unlist(track$sequence)), collapse = ","))
  }, "")
  on_paths <- unique(sub("^-", "", unlist(lapply(graph$tracks, `[[`, "sequence"))))
  nodes <- graph$nodes[graph$nodes$name %in% on_paths, ]
  writeLines(c("H\tVN:Z:1.0", sprintf("S\t%s\t%s", nodes$name, nodes$seq), links, paths),
             work_file(paste0(name, ".gfa")))
}

graph <- read_gfa(walks, region = gene)
write_gfa(graph, "hprc")
write_gfa(list(nodes = graph$nodes, tracks = graph$tracks[1]), "grch38")

header <- system2("samtools", c("view", "-H", "-X", cram, paste0(cram, ".crai")), stdout = TRUE)
contigs <- regmatches(header, regexpr("(?<=SN:)HLA-A\\*[^\t]+\tLN:[0-9]+", header, perl = TRUE))
contig_bed <- do.call(rbind, strsplit(contigs, "\tLN:"))
writeLines(c(sprintf("%s\t0\t%s", contig_bed[, 1], contig_bed[, 2]), "chr6\t29941000\t29947000"),
           work_file("regions.bed"))
run("samtools", c("view", "-b", "-M", "-T", fasta, "-L", work_file("regions.bed"), "-o", work_file("reads.bam"),
                  "-X", cram, paste0(cram, ".crai")))
run("samtools", c("sort", "-n", "-o", work_file("reads.n.bam"), work_file("reads.bam")))
run("samtools", c("fastq", "-F", "0x900", "-0", "/dev/null", "-s", "/dev/null",
                  "-1", work_file("r1.fq"), "-2", work_file("r2.fq"), work_file("reads.n.bam")))

map_reads <- function(name) {
  prefix <- work_file(name)
  run("vg", c("autoindex", "--workflow", "giraffe", "-g", paste0(prefix, ".gfa"), "-p", prefix))
  run("vg", c("giraffe", "--named-coordinates", "-Z", paste0(prefix, ".giraffe.gbz"),
              "-m", paste0(prefix, ".shortread.withzip.min"), "-z", paste0(prefix, ".shortread.zipcodes"),
              "-d", paste0(prefix, ".dist"), "-f", work_file("r1.fq"), "-f", work_file("r2.fq")),
      stdout = paste0(prefix, ".gam"))
  run("vg", c("view", "-a", paste0(prefix, ".gam")), stdout = paste0(prefix, ".jsonl"))
  lapply(readLines(paste0(prefix, ".jsonl")), jsonlite::fromJSON, simplifyVector = FALSE)
}

edit_mismatches <- function(edits, offset) {
  pos <- offset
  out <- list()
  for (edit in edits) {
    from <- edit$from_length
    to <- edit$to_length
    out <- c(out, if (is.null(from) && !is.null(to)) {
      list(list(type = "insertion", pos = pos, seq = edit$sequence))
    } else if (!is.null(from) && is.null(to)) {
      list(list(type = "deletion", pos = pos, length = from))
    } else if (!is.null(edit$sequence)) {
      list(list(type = "substitution", pos = pos, seq = edit$sequence))
    })
    pos <- pos + if (is.null(from)) 0 else from
  }
  out
}

offset_of <- function(mapping) {
  if (is.null(mapping$position$offset)) 0 else as.numeric(mapping$position$offset)
}

as_reads <- function(alignments, nodes) {
  Filter(Negate(is.null), lapply(alignments, function(a) {
    kept <- Filter(function(m) m$position$name %in% nodes$name, a$path$mapping)
    if (length(kept)) {
      node_names <- vapply(kept, function(m) {
        paste0(if (isTRUE(m$position$is_reverse)) "-" else "", m$position$name)
      }, "")
      first <- if (identical(kept[[1]], a$path$mapping[[1]])) offset_of(kept[[1]]) else 0
      last <- kept[[length(kept)]]
      list(
        sequence = as.list(node_names),
        sequenceNew = Map(function(name, m, i) {
          list(nodeName = name, mismatches = edit_mismatches(m$edit, if (i == 1) first else 0))
        }, node_names, kept, seq_along(kept), USE.NAMES = FALSE),
        type = "read",
        firstNodeOffset = first,
        finalNodeCoverLength = offset_of(last) + sum(vapply(last$edit, function(e) {
          if (is.null(e$from_length)) 0 else as.numeric(e$from_length)
        }, 0)),
        mapping_quality = if (is.null(a$mapping_quality)) 0 else a$mapping_quality,
        is_secondary = isTRUE(a$is_secondary),
        sample_name = "NA12878",
        name = a$name
      )
    }
  }))
}

write_example <- function(tracks, alignments, file) {
  mapped <- unique(unlist(lapply(alignments, function(a) {
    vapply(a$path$mapping, function(m) m$position$name, "")
  })))
  on_tracks <- unique(sub("^-", "", unlist(lapply(tracks, `[[`, "sequence"))))
  nodes <- everyone$nodes[everyone$nodes$name %in% c(on_tracks, mapped), ]
  reads <- as_reads(alignments, nodes)
  track_rows <- lapply(tracks, function(track) {
    list(name = track$name, sequence = as.list(track$sequence),
         indexOfFirstBase = track$index_of_first_base)
  })
  node_rows <- lapply(seq_len(nrow(nodes)), function(i) {
    list(name = nodes$name[i], sequenceLength = nodes$sequence_length[i], seq = nodes$seq[i])
  })
  jsonlite::write_json(list(nodes = node_rows, tracks = track_rows, reads = reads),
                       file, auto_unbox = TRUE, digits = NA, null = "null")
  message(sprintf("%s: %d nodes, %d haplotypes, %d reads", file, length(node_rows),
                  length(track_rows), length(reads)))
}

shown <- read_gfa(walks, region = shown_region, haplotypes = haplotypes, context = 0)
everyone <- read_gfa(walks, region = shown_region, context = 0)
write_example(shown$tracks, map_reads("hprc"), "inst/extdata/hla-a.json")
write_example(shown$tracks[1], map_reads("grch38"), "inst/extdata/hla-a-grch38.json")
