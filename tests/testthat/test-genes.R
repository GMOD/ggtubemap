# REF walks seven 1 kb nodes, DEL >1>6>7, INS >1>8>6>7 through a 2 kb node of
# its own, and SNP >1>2>3>5>6>7
stepless <- test_path("testdata", "stepless.REF.walks.gz")

genes <- data.frame(
  contig = c("chr1", "1", "chr1", "chr2"),
  name = c("IN", "ACROSS", "LATE", "ELSEWHERE"),
  start = c(1500, 4500, 6200, 1500),
  end = c(4800, 5600, 9000, 4800),
  strand = c("-", "+", "+", "+")
)
genes$exons <- I(list(
  cbind(start = c(1500, 3200), end = c(1700, 3400)),
  cbind(start = 4500, end = 5600),
  cbind(start = 6200, end = 6400),
  cbind(start = 1500, end = 4800)
))

folded <- function(...) {
  tubemap_layout(read_gfa(stepless, region = "chr1:1-7000", fold = 500), ...)
}

test_that("genes on the ruler's contig are placed along it, under the map", {
  plain <- folded()
  tm <- folded(genes = genes)
  expect_equal(tm$genes$name, c("IN", "ACROSS", "LATE"))
  expect_equal(tm$genes$xmin, tubemap_x(tm, c(1501, 4501, 6201)) - 0.5 * diff(tubemap_x(tm, 1:2)))
  expect_true(all(tm$genes$y > plain$bounds$maxY))
  expect_gt(tm$bounds$maxY, max(tm$genes$y))
  expect_equal(tm$bounds$minY, plain$bounds$minY)
  expect_equal(unique(tm$exons$name), c("IN", "ACROSS", "LATE"))
})

test_that("a gene the map cuts off at its 3' end carries its strand beside its name", {
  tm <- folded(genes = genes)
  expect_equal(tm$genes$three_prime, c(TRUE, TRUE, FALSE))
  expect_equal(tm$genes$label, c("IN", "ACROSS", "LATE →"))
})

test_that("a branch's label says what it does to the genes", {
  tm <- folded(genes = genes)
  expect_equal(tm$branches$genes, c(
    "skips IN · skips part of ACROSS",
    "replaces IN · replaces part of ACROSS",
    "in an exon of IN"
  ))
  expect_equal(tm$branches$label[1],
               "skips 4 kb, 1 haplotype: skips IN · skips part of ACROSS")
  intron <- genes
  intron$exons[[1]] <- cbind(start = 1500, end = 1700)
  expect_equal(folded(genes = intron)$branches$genes[3], "in an intron of IN")
})

test_that("a BED12 file gives the same genes as a data frame", {
  bed <- tempfile(fileext = ".bed.gz")
  con <- gzfile(bed, "w")
  writeLines(c(
    "track name=genes",
    "chr1\t1500\t4800\tIN\t0\t-\t1500\t4800\t0\t2\t200,200\t0,1700",
    "1\t4500\t5600\tACROSS\t0\t+\t4500\t5600\t0\t1\t1100\t0",
    "chr1\t6200\t9000\tLATE\t0\t+\t6200\t9000\t0\t1\t200\t0",
    "chr2\t1500\t4800\tELSEWHERE\t0\t+\t1500\t4800\t0\t1\t3300\t0"
  ), con)
  close(con)
  expect_equal(folded(genes = bed)[c("genes", "exons")],
               folded(genes = genes)[c("genes", "exons")])
})

test_that("genes draw as a layer, and autoplot adds it for a layout made with them", {
  tm <- folded(genes = genes)
  expect_true(all(vapply(geom_tubemap_genes(data = folded()), function(l) nrow(l$data), 0) == 0))
  expect_no_error(ggplot2::ggplot_build(ggplot2::autoplot(tm)))
  with <- length(ggplot2::autoplot(tm)$layers)
  expect_equal(length(ggplot2::autoplot(tm, genes = FALSE)$layers), with - 5)
})

test_that("the legend names the marks the gene lane has, and guides() removes it", {
  # each label beside its own mark, whichever of the others the map lacks
  named <- function(plot) {
    key <- ggplot2::get_guide_data(plot, "gene_mark")
    if (!is.null(key)) expect_equal(key$.label, unname(GENE_MARKS[key$gene_mark]))
    key$.label
  }
  own <- function(...) ggplot2::autoplot(folded(genes = data.frame(name = "G", ...)))
  whole <- own(start = 6200, end = 6400, strand = "+")
  expect_equal(named(whole), c("exon", "3' end"))
  expect_equal(named(own(start = 6200, end = 9000)), c("exon", "rest not shown"))
  expect_equal(named(ggplot2::autoplot(folded(genes = genes))),
               c("exon", "3' end", "spacer (0 bp)", "rest not shown"))
  expect_null(named(whole + ggplot2::guides(gene_mark = "none")))
  expect_null(named(ggplot2::autoplot(folded())))
})

test_that("the gene legend draws under the haplotypes', in the layer's colours", {
  tm <- folded(genes = genes)
  drawn_with <- function(...) {
    layers <- geom_tubemap_genes(...)
    key <- layers[[5]]
    lapply(names(GENE_MARKS), function(mark) {
      key$geom$draw_key(data.frame(gene_mark = mark), key$geom_params, 1)
    })
  }
  keys <- drawn_with(colour = "red", exon_fill = "blue")
  expect_equal(keys[[1]]$children[[1]]$gp$col, ggplot2::alpha("red", 1))
  expect_equal(keys[[1]]$children[[2]]$gp$fill, "blue")
  expect_s3_class(keys[[2]]$children[[2]], "polygon")
  expect_equal(keys[[3]]$children[[2]]$gp$col, ggplot2::alpha("red", PALE))
  expect_equal(keys[[3]]$children[[2]]$gp$lty, "solid")
  for (k in 4:5) expect_equal(keys[[k]]$children[[2]]$gp$lty, STUB_DOTS)
  legends <- ggplot2::ggplot_build(ggplot2::autoplot(tm))$plot$guides$aesthetics
  expect_equal(legends, c("fill", "tube_mark", "gene_mark"))
  # the layer twice has one legend and says nothing of a second scale
  expect_no_message(twice <- ggplot2::autoplot(tm) + geom_tubemap_genes(colour = "red"))
  file <- tempfile(fileext = ".png")
  expect_no_error(ggplot2::ggsave(file, twice, width = 6, height = 3))
})

test_that("genes need a ruler track, and a name, start and end", {
  expect_error(tubemap_layout(tubemap_example("example-6"), genes = genes), "ruler track")
  expect_error(folded(genes = genes["name"]), "start, end")
})

test_that("a data frame may leave out contig, strand and exons, and hold factors", {
  bare <- data.frame(name = factor(c("IN", "ACROSS")), start = c(1500, 4500),
                     end = c(4800, 5600))
  tm <- folded(genes = bare)
  expect_equal(tm$genes$label, c("IN", "ACROSS"))
  expect_equal(tm$genes$three_prime, c(FALSE, FALSE))
  expect_equal(tapply(tm$exons$xmin, tm$exons$name, min)[tm$genes$name],
               tm$genes$xmin, ignore_attr = TRUE)
  expect_equal(tapply(tm$exons$xmax, tm$exons$name, max)[tm$genes$name],
               tm$genes$xmax, ignore_attr = TRUE)
  expect_equal(tm$branches$genes[3], "in an exon of IN")
})

test_that("exons may be unnamed matrices, and a gene with none is one exon", {
  loose <- genes[1:2, ]
  loose$exons <- I(list(cbind(c(1500, 3200), c(1700, 3400)), NULL))
  tm <- folded(genes = loose)
  expect_equal(tm$exons$xmin[tm$exons$name == "IN"], tubemap_x(tm, c(1501, 3201)) - 0.5 * diff(tubemap_x(tm, 1:2)))
  expect_equal(max(tm$exons$xmax[tm$exons$name == "ACROSS"]), tm$genes$xmax[2])
})

test_that("a gene with no strand has no arrowhead and no arrow by its name", {
  unstranded <- genes
  unstranded$strand <- c(NA, ".", "*", "+")
  tm <- folded(genes = unstranded)
  expect_equal(tm$genes$label, c("IN", "ACROSS", "LATE"))
  expect_false(any(tm$genes$three_prime))
})

test_that("a minus gene the map cuts off at its start has its arrow before its name", {
  early <- data.frame(contig = "chr1", name = "EARLY", start = -500, end = 800, strand = "-")
  expect_equal(folded(genes = early)$genes$label, "\u2190 EARLY")
})

test_that("a BED file's header and spanless rows are skipped, transcripts of a gene merge, and a nameless row is named by its span", {
  bed <- tempfile(fileext = ".bed")
  writeLines(c(
    "chrom\tstart\tend\tname",
    "chr1\t1500\t3000\tIN\t0\t-\t1500\t3000\t0\t1\t200\t0",
    "chr1\t2500\t4800\tIN\t0\t-\t2500\t4800\t0\t1\t200\t700",
    "chr1\t6000\t6500\tIN\t0\t-",
    "chr1\t5000\t5000\tEMPTY",
    "chr1\t5200\t5600"
  ), bed)
  tm <- folded(genes = bed)
  expect_equal(tm$genes$name, c("IN", "chr1:5201-5600", "IN"))
  expect_equal(tm$genes$start, c(1501, 5201, 6001))
  expect_equal(tm$genes$end, c(4800, 5600, 6500))
  expect_equal(sum(tm$exons$y == tm$genes$y[1] & tm$exons$xmax <= tm$genes$xmax[1]), 2)
  expect_equal(tm$branches$genes[1], "skips IN")
})

test_that("genes that would meet take separate rows, and the bounds hold every row", {
  crowd <- data.frame(name = c("A", "B", "C"), start = c(1000, 1200, 5000),
                      end = c(3000, 2800, 6000))
  tm <- folded(genes = crowd)
  expect_equal(tm$genes$y[1], tm$genes$y[3])
  expect_gt(tm$genes$y[2], tm$genes$y[1])
  expect_gt(tm$bounds$maxY, tm$genes$y[2] + tm$gene_size * 0.4)
})

test_that("an insertion names a gene only between two of the gene's bases", {
  at <- function(position) {
    branch <- data.frame(kind = "insertion", inserted_bp = 900, deleted_bp = 0,
                         ref_start = position + 1, ref_end = position)
    branch_genes(branch, gene_table(genes[1, ]))
  }
  expect_equal(at(1500), NA_character_)
  expect_equal(at(1600), "in an exon of IN")
  expect_equal(at(2000), "in an intron of IN")
  expect_equal(at(4800), NA_character_)
})

test_that("past four genes a label counts the rest, and an inversion inverts or breaks", {
  many <- data.frame(name = paste0("G", 1:6), start = 1000 + 100 * (1:6),
                     end = 1050 + 100 * (1:6))
  branch <- data.frame(kind = "inversion", inserted_bp = 0, deleted_bp = 0,
                       ref_start = 1001, ref_end = 1620)
  expect_equal(branch_genes(branch, gene_table(many)),
               "inverts G1, G2, G3, G4 and 1 more \u00b7 breaks G6")
})

test_that("the lane of a map that is not folded is in the map's own text size", {
  tm <- tubemap_layout(read_gfa(stepless, region = "chr1:1-7000"),
                       nodes = list(encoding = list(width = list(scale = list(type = "log")))),
                       genes = genes)
  expect_equal(tm$gene_size, 14)
})

test_that("rows of one name on opposite strands stay two genes", {
  both <- data.frame(name = c("X", "X"), start = c(1500, 2000), end = c(2500, 3000),
                     strand = c("+", "-"))
  tm <- folded(genes = both)
  expect_equal(tm$genes$strand, c("+", "-"))
  expect_equal(tm$genes$end, c(2500, 3000))
})

test_that("exons are read by their column names where they have them", {
  swapped <- genes[1, ]
  swapped$exons <- I(list(data.frame(end = c(1700, 3400), start = c(1500, 3200))))
  expect_equal(folded(genes = swapped)$exons, folded(genes = genes[1, ])$exons)
  short <- genes[1, ]
  short$exons <- I(list(1500))
  expect_error(folded(genes = short), "exons")
  expect_error(folded(genes = c("a.bed", "b.bed")), "one file")
})

test_that("genes leave each track's allele as it was, and draw under a panel per sample", {
  graph <- read_gfa(stepless, region = "chr1:1-7000", fold = 500)
  plain <- tubemap_layout(graph, facet = "sample")
  tm <- tubemap_layout(graph, facet = "sample", genes = genes)
  expect_equal(tm$shapes$allele, plain$shapes$allele)
  expect_false(any(grepl("IN", tm$shapes$allele)))
  expect_true(all(tm$genes$y > plain$bounds$maxY))
  expect_gt(tubemap_size(tm)[["height"]], tubemap_size(plain)[["height"]])
  expect_no_error(ggplot2::ggplot_build(ggplot2::autoplot(tm)))
})

test_that("a dispersed cluster, and a branch of no size, name no genes", {
  branches <- data.frame(
    kind = c("insertion", "other"), inserted_bp = c(900, 0), deleted_bp = c(0, 0),
    ref_start = c(1001, 2001), ref_end = c(5000, 2000), cluster = c(TRUE, FALSE),
    label = c("a", "b"), group = 1:2, group_label = c("a", "b")
  )
  named <- name_branch_genes(branches, gene_table(genes[1, ]))
  expect_equal(named$genes, c(NA_character_, NA_character_))
  expect_equal(named$label, c("a", "b"))
  expect_equal(named$group_label, c("a", "b"))
})

test_that("the bounds hold a branch label that gene names make wider than the map", {
  many <- data.frame(name = paste0("LONGGENENAME", 1:12), start = 1100 + 300 * (0:11),
                     end = 1300 + 300 * (0:11))
  tm <- folded(genes = many)
  b <- tm$branches[!is.na(tm$branches$x), ]
  expect_true(all(b$label_x + b$label_width / 2 <= tm$bounds$maxX))
})

test_that("a gene file with no gene on the ruler's contig warns, naming its contigs", {
  elsewhere <- genes[4, ]
  expect_warning(tm <- folded(genes = elsewhere), "No gene in `genes` is on REF#0#chr1; its contigs are chr2")
  expect_null(tm$genes)
  expect_no_warning(folded(genes = genes[0, ]))
})

test_that("the exons of a gene's transcripts that overlap draw as one", {
  transcripts <- genes[c(1, 1), ]
  transcripts$exons <- I(list(cbind(start = c(1500, 3200), end = c(1700, 3400)),
                              cbind(start = c(1600, 4000), end = c(1900, 4200))))
  tm <- folded(genes = transcripts)
  expect_equal(nrow(tm$genes), 1)
  expect_equal(tm$exons$xmin, tubemap_x(tm, c(1501, 3201, 4001)) - 0.5 * diff(tubemap_x(tm, 1:2)))
})

test_that("a gene with no contig is taken to be on the ruler's", {
  unplaced <- data.frame(name = c("IN", "ACROSS"), start = c(1500, 4500), end = c(4800, 5600),
                         contig = c(NA, "chr2"))
  expect_equal(folded(genes = unplaced)$genes$name, "IN")
  expect_equal(folded(genes = unplaced[1, ])$genes$name, "IN")
})

test_that("rows of one name and strand that touch are one gene, and their exons one exon", {
  split_gene <- data.frame(name = c("IN", "IN"), start = c(1500, 3000), end = c(3000, 4800),
                           strand = "-")
  tm <- folded(genes = split_gene)
  expect_equal(tm$genes[c("name", "start", "end")],
               data.frame(name = "IN", start = 1501, end = 4800))
  whole <- folded(genes = data.frame(name = "IN", start = 1500, end = 4800, strand = "-"))
  expect_equal(tm$exons, whole$exons)
})

# testdata/genes.gff3, genes.gtf and genes.bed.gz hold the genes of `genes`
# above, all on chr1 and chr2; the .gz files are bgzipped, with a .tbi beside
# the GFF3 and the BED and a .csi beside the GTF
gene_file <- function(name) test_path("testdata", name)
drawn <- function(tm) tm[c("genes", "exons")]
on_chr1 <- transform(genes, contig = sub("^1$", "chr1", contig))

test_that("a GFF3 and a GTF file give the genes a data frame of them gives", {
  expected <- drawn(folded(genes = on_chr1))
  expect_equal(drawn(folded(genes = gene_file("genes.gff3"))), expected)
  expect_equal(drawn(folded(genes = gene_file("genes.gtf"))), expected)
  expect_equal(folded(genes = gene_file("genes.gtf"))$branches$genes,
               folded(genes = on_chr1)$branches$genes)
})

test_that("a bgzipped file with a .tbi or a .csi beside it is read over the map's stretch alone", {
  expected <- drawn(folded(genes = on_chr1))
  local_mocked_bindings(read_lines = function(...) stop("read whole"))
  for (name in c("genes.gff3.gz", "genes.gtf.gz", "genes.bed.gz")) {
    expect_equal(drawn(folded(genes = gene_file(name))), expected)
  }
  late <- tubemap_layout(read_gfa(stepless, region = "chr1:6100-7000", context = 0),
                         genes = gene_file("genes.gff3.gz"))
  expect_equal(late$genes$name, "LATE")
})

test_that("a bgzipped file with no index is read whole", {
  bare <- tempfile(fileext = ".gff3.gz")
  file.copy(gene_file("genes.gff3.gz"), bare)
  expect_equal(drawn(folded(genes = bare)), drawn(folded(genes = on_chr1)))
})

test_that("an indexed file with no gene on the ruler's contig warns, naming its contigs", {
  graph <- read_gfa(stepless, region = "chr1:1-7000", fold = 500)
  graph$tracks <- lapply(graph$tracks, function(t) {
    t$name <- sub("chr1", "chr9", t$name)
    t
  })
  expect_warning(tm <- tubemap_layout(graph, genes = gene_file("genes.bed.gz")),
                 "No gene in `genes` is on .*chr9; its contigs are chr1, chr2")
  expect_null(tm$genes)
})

test_that("a contig matches with or without chr, and the mitochondrion as M or MT", {
  expect_equal(contig_spellings("chr1"), c("chr1", "1"))
  expect_equal(contig_spellings("1"), c("1", "chr1"))
  expect_setequal(contig_spellings("chrM"), c("chrM", "M", "MT", "chrMT"))
  expect_equal(bare_contig(c("GRCh38#0#chrMT", "MT", "chrM:1-200")), c("M", "M", "M"))
})

# a reference of four 10 bp nodes, 1 2 3 1 2 4, which turns back to read 1
# and 2 again, or 1 2 3 -2 -1, which reads 2 and 1 back right to left
looped <- function(reference, genes) {
  nodes <- data.frame(name = as.character(1:5), seq = strrep(c("A", "C", "G", "T", "A"), 10))
  tracks <- list(list(name = "ref", sequence = reference, index_of_first_base = 0L),
                 list(name = "alt", sequence = c("1", "5", "4")))
  tubemap_layout(list(nodes = nodes, tracks = tracks), transform = character(), genes = genes)
}

test_that("each pass of the reference over a gene is drawn and named in reading order", {
  genes <- data.frame(name = c("PLUS", "MINUS"), start = 25, end = 55, strand = c("+", "-"))
  tm <- looped(c("1", "2", "3", "1", "2", "4"), genes)
  r <- tm$ruler
  x <- function(position) tubemap_x(tm, position) + c(-0.5, 0.5) * diff(tubemap_x(tm, 1:2))
  plus <- tm$genes[tm$genes$name == "PLUS", ]
  expect_equal(plus$pass, 1:2)
  expect_equal(plus$passes, c(2, 2))
  expect_equal(plus$label, c("PLUS (1/2) \u2192", "PLUS (2/2)"))
  expect_equal(plus$xmin, c(x(26)[1], r$left[4]))
  expect_equal(plus$xmax, c(r$right[3], x(55)[2]))
  expect_equal(plus$three_prime, c(FALSE, TRUE))
  expect_equal(plus$three_prime_x[2], x(55)[2])
  expect_equal(plus$direction, c(1, 1))
  expect_false(plus$label_y[1] == plus$label_y[2])
  minus <- tm$genes[tm$genes$name == "MINUS", ]
  expect_equal(minus$label, c("MINUS (1/2)", "\u2190 MINUS (2/2)"))
  expect_equal(minus$three_prime_x[1], x(26)[1])
  expect_equal(minus$direction, c(-1, -1))
})

test_that("a pass is joined across the space between nodes, with a stub where the gene goes on", {
  tm <- looped(c("1", "2", "3", "1", "2", "4"),
               data.frame(name = "G", start = 25, end = 55, strand = "+"))
  r <- tm$ruler
  lines <- tm$gene_lines
  stub <- tm$gene_size * 10 / 14
  expect_equal(lines$kind[lines$id == 1], c("node", "stub"))
  expect_equal(lines$xmax[lines$id == 1 & lines$kind == "stub"], r$right[3] + stub)
  second <- lines[lines$id == 2, ]
  expect_equal(second$kind, c("node", "node", "node", "gap", "gap", "stub"))
  expect_equal(second$xmin[second$kind == "gap"], r$right[4:5])
  expect_equal(second$xmin[second$kind == "stub"], r$left[4] - stub)
  built <- ggplot2::layer_data(ggplot2::ggplot(tm) + geom_tubemap_genes(), 1)
  expect_equal(built$linetype == STUB_DOTS, lines$kind == "stub")
  expect_equal(built$alpha == PALE, lines$kind == "gap")
  # the rest of this gene is on the map, in its other pass
  expect_equal(gene_marks(tm)$mark, c("exon", "three_prime", "gap", "stub_pass"))
  # facets put each arrowhead with its own gene
  expect_equal(gene_heads(tm)$haplotype, rep(NA_character_, 3))
})

test_that("a gene the reference reads back right to left points left at its 3' end", {
  tm <- looped(c("1", "2", "3", "-2", "-1"), data.frame(name = "BACK", start = 5, end = 45, strand = "+"))
  expect_equal(tm$genes$label, c("BACK (1/2) \u2192", "BACK (2/2)"))
  expect_equal(tm$genes$direction, c(1, -1))
  expect_equal(tm$genes$three_prime_x[2], min(tm$gene_lines$xmin[tm$gene_lines$id == 2 &
                                                                    tm$gene_lines$kind == "node"]))
  heads <- gene_heads(tm)
  expect_lt(heads$x[2], heads$x[1])
})

test_that("a minus gene read right to left points right, and one with no strand has no head", {
  genes <- data.frame(name = c("MINUS", "NONE"), start = 32, end = 48, strand = c("-", "."))
  tm <- looped(c("1", "2", "3", "-2", "-1"), genes)
  minus <- tm$genes[tm$genes$name == "MINUS", ]
  expect_equal(minus$direction, 1)
  expect_equal(minus$three_prime_x, tm$ruler$right[4] - 0.2 * (tm$ruler$right[4] - tm$ruler$left[4]))
  none <- tm$genes[tm$genes$name == "NONE", ]
  expect_false(none$three_prime)
  expect_true(is.na(none$direction))
  expect_equal(none$label, "NONE")
  expect_equal(nrow(gene_heads(tm)), 3)
})

test_that("a gene the map cuts off is marked by the way it reads where it stops", {
  tm <- looped(c("1", "2", "3", "-2", "-1"), data.frame(name = "CUT", start = 5, end = 80, strand = "+"))
  expect_equal(tm$genes$label, c("CUT (1/2) \u2192", "\u2190 CUT (2/2)"))
  expect_false(any(tm$genes$three_prime))
  expect_equal(nrow(gene_heads(tm)), 0)
})

test_that("the lane has twelve rows, and the caption counts the genes left out", {
  crowd <- data.frame(name = sprintf("G%02d", 1:14), start = 2, end = 18, strand = "+")
  tm <- looped(c("1", "2", "3", "1", "2", "4"), crowd)
  expect_length(unique(tm$genes$label_y), 12)
  expect_equal(tm$unplaced_genes, c("G13", "G14"))
  expect_equal(ggplot2::autoplot(tm)$labels$caption,
               "2 more genes, no room to draw them: G13, G14")
  expect_null(ggplot2::autoplot(tm, genes = FALSE)$labels$caption)
})

test_that("the caption counts the genes left out where none could be drawn", {
  tm <- looped(rep("1", 14), data.frame(name = "REP", start = 2, end = 138, strand = "+"))
  expect_null(tm$genes)
  expect_equal(tm$unplaced_genes, "REP")
  plot <- ggplot2::autoplot(tm)
  expect_equal(plot$labels$caption, "1 more gene, no room to draw it: REP")
  expect_no_error(ggplot2::ggplot_build(plot))
})

test_that("the caption names five genes left out and counts the rest", {
  crowd <- data.frame(name = sprintf("G%02d", 1:18), start = 2, end = 18, strand = "+")
  tm <- looped(c("1", "2", "3", "1", "2", "4"), crowd)
  expect_equal(ggplot2::autoplot(tm)$labels$caption,
               "6 more genes, no room to draw them: G13, G14, G15, G16, G17, 1 more")
})
