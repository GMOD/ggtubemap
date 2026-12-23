# REF walks a, b, d and e. H1, H2 and H3 also have the 400 bp of x and y after
# b, H1 with 3 bp of its own between a and b, and H3 stored back to front. H4
# is as REF. The bases are drawn at random, so a stretch is known by them
set.seed(1)
bases <- function(n) paste(sample(c("A", "C", "G", "T"), n, replace = TRUE), collapse = "")
segments <- vapply(c(a = 100, b = 200, d = 100, e = 300, x = 250, y = 150, i = 3), bases, "")
walks <- list(
  "REF#0#c" = list(start = 0, steps = c("a", "b", "d", "e")),
  "H1#1#c1" = list(start = 10000, steps = c("a", "i", "b", "x", "y", "d", "e")),
  "H2#1#c2" = list(start = 50, steps = c("a", "b", "x", "y", "d", "e")),
  "H3#1#c3" = list(start = 0, steps = c("-e", "-d", "-y", "-x", "-b", "-a")),
  "H4#1#c4" = list(start = 0, steps = c("a", "b", "d", "e"))
)

reverse_complement <- function(s) {
  chartr("ACGT", "TGCA", paste(rev(strsplit(s, "")[[1]]), collapse = ""))
}

contig_bases <- function(walk) {
  paste(vapply(walk$steps, function(step) {
    s <- segments[[sub("^-", "", step)]]
    if (startsWith(step, "-")) reverse_complement(s) else s
  }, ""), collapse = "")
}

unfolded <- function(walks) {
  gfa <- tempfile(fileext = ".gfa")
  writeLines(c(
    paste("S", names(segments), segments, sep = "\t"),
    vapply(names(walks), function(name) {
      w <- walks[[name]]
      steps <- paste0(ifelse(startsWith(w$steps, "-"), "<", ">"), sub("^-", "", w$steps))
      paste("W", gsub("#", "\t", name), w$start, w$start + nchar(contig_bases(w)),
            paste(steps, collapse = ""), sep = "\t")
    }, "")
  ), gfa)
  read_gfa(gfa)
}

# The same walks as a walk file's cut, folded
folded <- function(walks, fold = 50, cluster = FALSE) {
  call <- js_call
  cut <- jsonlite::toJSON(list(
    nodes = list(name = names(segments), sequence_length = nchar(segments),
                 seq = unname(segments), abridged = rep(FALSE, length(segments))),
    tracks = lapply(names(walks), function(name) {
      list(name = name, sequence = walks[[name]]$steps, index_of_first_base = walks[[name]]$start)
    }),
    threshold = fold, cluster = cluster
  ), auto_unbox = TRUE)
  local_mocked_bindings(js_call = function(fun, ...) {
    if (fun == "cutWalks") call("foldCut", cut) else call(fun, ...)
  })
  read_gfa(test_path("testdata", "stepless.REF.walks.gz"), region = "c:1-700", fold = fold,
           cluster = cluster)
}

# 50 bp of b and 200 of the 400 after it: a gene that starts on the reference's
# nodes and ends off them, with an exon on each
gene_on <- function(contig, start, name = "G") {
  out <- data.frame(contig = contig, name = name, start = start, end = start + 250, strand = "+")
  out$exons <- I(list(cbind(start = start + c(0, 150), end = start + c(20, 190))))
  out
}
on_h1 <- gene_on("H1#1#c1", 10253)
on_h2 <- gene_on("H2#1#c2", 300)
on_h3 <- gene_on("H3#1#c3", 1100 - 500)
on_h3$strand <- "-"
on_h3$exons <- I(list(cbind(start = 850 - c(20, 190), end = 850 - c(0, 150))))

place_in <- function(tm, node, bp) {
  n <- tm$nodes[tm$nodes$name == node, ][1, ]
  n$left + bp / n$sequence_length * (n$right - n$left)
}

drawn_bases <- function(tm, node, xmin, xmax) {
  b <- tm$bases[tm$bases$node %in% node & tm$bases$x > xmin & tm$bases$x < xmax, ]
  paste(b$base[order(b$x)], collapse = "")
}

test_that("a gene that runs off the reference is drawn once, along its haplotype's walk, on a folded map", {
  tm <- tubemap_layout(folded(walks), haplotype_genes = on_h1)
  expect_equal(nrow(tm$genes), 1)
  expect_equal(tm$genes$label, "G \u00b7 H1#1")
  expect_equal(tm$genes$haplotype, "H1#1")
  expect_equal(tm$genes[c("start", "end")], data.frame(start = 10254, end = 10503))
  on_reference <- tm$branches$from
  inserted <- tm$branches$nodes[[1]]
  expect_equal(tm$genes$xmin, place_in(tm, on_reference, 250))
  expect_equal(tm$genes$xmax, place_in(tm, inserted, 200))
  expect_true(tm$genes$three_prime)
  expect_equal(tm$exons$xmin, c(place_in(tm, on_reference, 250), place_in(tm, inserted, 100)))
  expect_equal(tm$exons$xmax, c(place_in(tm, on_reference, 270), place_in(tm, inserted, 140)))
  expect_equal(tm$gene_lines$kind, c("node", "node", "gap"))
})

test_that("a haplotype's gene lands on the same bases however its walk is stored, folded or not", {
  span <- c("xmin", "xmax", "three_prime_x", "direction")
  for (graph in list(folded(walks), unfolded(walks))) {
    drawn <- lapply(list(on_h1, on_h2, on_h3), function(gene) {
      tubemap_layout(graph, haplotype_genes = gene)
    })
    expect_equal(vapply(drawn, function(tm) nrow(tm$genes), 0L), c(1, 1, 1))
    expect_equal(drawn[[2]]$genes[span], drawn[[1]]$genes[span])
    expect_equal(drawn[[3]]$genes[span], drawn[[1]]$genes[span])
    sorted <- function(tm) tm$exons[order(tm$exons$xmin), c("xmin", "xmax")]
    expect_equal(sorted(drawn[[2]]), sorted(drawn[[1]]), ignore_attr = TRUE)
    expect_equal(sorted(drawn[[3]]), sorted(drawn[[1]]), ignore_attr = TRUE)
  }
})

test_that("the bases drawn at an exon are the exon's, on nodes merged and turned round", {
  # y is stored backwards, so the layout turns it, and joins it to x
  turned <- walks[1:2]
  turned[[2]]$steps[5] <- "-y"
  contig <- contig_bases(turned[[2]])
  gene <- data.frame(contig = "c1", name = "G", start = 10310, end = 10700)
  gene$exons <- I(list(cbind(start = c(10320, 10540, 10600), end = c(10350, 10560, 10690))))
  for (transform in list("merge", character())) {
    tm <- tubemap_layout(unfolded(turned), transform = transform, haplotype_genes = gene)
    expect_equal(nrow(tm$genes), 1)
    exons <- tm$exons[order(tm$exons$xmin), ]
    off <- setdiff(tm$nodes$name, c("a", "b", "d", "e"))
    drawn <- mapply(function(from, to) drawn_bases(tm, off, from, to), exons$xmin, exons$xmax)
    expect_equal(paste(drawn, collapse = ""), paste(
      mapply(function(from, to) substr(contig, from + 1, to), c(320, 540, 600), c(350, 560, 690)),
      collapse = ""
    ))
  }
})

test_that("a branch names a gene for the haplotypes it was given on, and counts the rest", {
  graph <- folded(walks)
  label <- function(genes, ...) tubemap_layout(graph, haplotype_genes = genes, ...)$branches$label
  expect_equal(label(on_h1), "insertion 400 bp, 3 haplotypes: holds 80% of G in H1#1")
  expect_equal(label(rbind(on_h1, on_h2)),
               "insertion 400 bp, 3 haplotypes: holds 80% of G in H1#1, H2#1")
  whole <- data.frame(contig = "H1#1#c1", name = "W", start = 10310, end = 10400)
  expect_equal(label(whole), "insertion 400 bp, 3 haplotypes: holds W in H1#1")
  twice <- data.frame(contig = "H1#1#c1", name = "W", start = c(10310, 10500), end = c(10400, 10600))
  expect_equal(label(twice), "insertion 400 bp, 3 haplotypes: holds W (2 copies) in H1#1")
})

test_that("a label says which C4A the insertion is in where it holds another", {
  graph <- folded(walks)
  reference <- data.frame(name = "G", start = 250, end = 500)
  reference$exons <- I(list(cbind(start = c(250, 400), end = c(270, 440))))
  alone <- tubemap_layout(graph, genes = reference)
  both <- tubemap_layout(graph, genes = reference, haplotype_genes = on_h1)
  expect_equal(alone$branches$label, "insertion 400 bp, 3 haplotypes: in an intron of G")
  expect_true(is.na(alone$branches$haplotype_genes))
  expect_equal(both$branches$label, paste0(
    "insertion 400 bp, 3 haplotypes: in an intron of REF's G \u00b7 holds 80% of G in H1#1"
  ))
  expect_equal(both$branches$group_label, both$branches$label)
  expect_equal(both$genes$label, c("G", "G \u00b7 H1#1"))
  expect_equal(both$genes[1, names(alone$genes)], alone$genes)
  expect_no_error(ggplot2::ggplot_build(ggplot2::autoplot(both)))
})

test_that("every gene of a haplotype is drawn, on rows of its own under the reference's", {
  # H1 has a G on the reference's nodes and into the insertion, another from the
  # insertion on into d and e, and a third on the reference's nodes alone
  own <- rbind(on_h1, gene_on("H1#1#c1", 10603, "LATE"), gene_on("H1#1#c1", 10010, "EARLY"), on_h2)
  reference <- data.frame(name = c("R1", "R2"), start = c(10, 450), end = c(60, 690))
  for (graph in list(folded(walks), unfolded(walks))) {
    tm <- tubemap_layout(graph, genes = reference, haplotype_genes = own)
    expect_equal(tm$genes$name, c("R1", "R2", "EARLY", "G", "LATE", "G"))
    expect_equal(tm$genes$haplotype, c(NA, NA, "H1#1", "H1#1", "H1#1", "H2#1"))
    y <- split(tm$genes$y, factor(tm$genes$haplotype, c(NA, "H1#1", "H2#1"), exclude = NULL))
    expect_lt(max(y[[1]]), min(y[[2]]))
    expect_lt(max(y[[2]]), min(y[[3]]))
    expect_gt(tm$bounds$maxY, max(tm$genes$y))
  }
  expect_equal(tubemap_layout(folded(walks), haplotype_genes = own)$branches$haplotype_genes,
               "holds 80% of G and 40% of LATE in H1#1; 80% of G in H2#1")
})

test_that("haplotypes with the same genes in a branch are named together, with the range of their shares", {
  shorter <- on_h2
  shorter$start <- 325
  label <- tubemap_layout(folded(walks), haplotype_genes = rbind(on_h1, shorter))$branches$haplotype_genes
  expect_equal(label, "holds 80-89% of G in H1#1, H2#1")
  # a sliver is neither none of a gene nor a gene all but a base in it the whole
  edge <- data.frame(contig = "H1#1#c1", name = c("SLIVER", "NEARLY"), start = c(9000, 10302),
                     end = c(10304, 10703))
  expect_equal(tubemap_layout(folded(walks), haplotype_genes = edge)$branches$haplotype_genes,
               "holds 1% of SLIVER and 99% of NEARLY in H1#1")
})

test_that("a branch names no gene of a haplotype without it, nor one the reference's nodes hold", {
  on_b <- data.frame(contig = c("H1#1#c1", "H4#1#c4"), name = "B", start = c(10150, 150),
                     end = c(10250, 250))
  for (steps in list(c("a", "-b", "d", "e"), c("a", "b", "b", "d", "e"), c("a", "d", "b", "e"))) {
    changed <- walks
    changed[["H4#1#c4"]]$steps <- steps
    tm <- tubemap_layout(folded(changed), haplotype_genes = on_b)
    expect_gt(nrow(tm$branches), 1)
    expect_true(all(is.na(tm$branches$haplotype_genes)))
  }
})

test_that("a folded walk that reads a node twice in a row has its bases on both visits", {
  tandem <- walks[1:2]
  tandem[[2]] <- list(start = 0, steps = c("a", "b", "b", "x", "d", "e"))
  gene <- data.frame(contig = "H1#1#c1", name = "G", start = 350, end = 700)
  gene$exons <- I(list(cbind(start = c(350, 600), end = c(450, 650))))
  g <- folded(tandem)
  on_b <- g$walks[g$walks$node == g$walks$node[g$walks$start == 300], ]
  expect_equal(on_b$to - on_b$from, on_b$length)
  exon_px <- function(graph) {
    tm <- tubemap_layout(graph, haplotype_genes = gene)
    nrow(tm$exons)
  }
  expect_equal(exon_px(g), 2)
  expect_equal(exon_px(unfolded(tandem)), 2)
})

test_that("a gene in sequence the fold merged away is named in a message, and drawn by a smaller fold", {
  inside <- data.frame(contig = "H1#1#c1", name = "W", start = 10310, end = 10400)
  expect_message(tm <- tubemap_layout(folded(walks, fold = 500), haplotype_genes = inside),
                 "`fold` merged away, so not drawn: W \u00b7 H1#1", fixed = TRUE)
  expect_null(tm$genes)
  expect_silent(tm <- tubemap_layout(folded(walks, fold = 50), haplotype_genes = inside))
  expect_equal(tm$genes$name, "W")
})

test_that("a gene's transcripts are one gene, from a GFF3 file or a data frame, and a full lane names the rest", {
  gff <- tempfile(fileext = ".gff3.gz")
  con <- gzfile(gff, "w")
  row <- function(type, start, end, attributes) {
    paste("H1#1#c1", ".", type, start, end, ".", "+", ".", attributes, sep = "\t")
  }
  writeLines(c("##gff-version 3", row("gene", 10254, 10503, "ID=g;Name=G"),
               row("mRNA", 10254, 10503, "ID=t;Parent=g"),
               row("exon", 10254, 10273, "Parent=t"), row("exon", 10404, 10443, "Parent=t")), con)
  close(con)
  graph <- folded(walks)
  one <- tubemap_layout(graph, haplotype_genes = on_h1)
  expect_equal(nrow(one$genes), 1)
  expect_equal(tubemap_layout(graph, haplotype_genes = gff)[c("genes", "exons")], one[c("genes", "exons")])
  expect_equal(nrow(tubemap_layout(graph, haplotype_genes = rbind(on_h1, on_h1))$genes), 1)

  many <- do.call(rbind, lapply(1:14, function(i) gene_on("H1#1#c1", 10253, paste0("G", i))))
  crowded <- tubemap_layout(graph, haplotype_genes = many)
  expect_equal(nrow(crowded$genes), 12)
  expect_equal(crowded$unplaced_genes, paste0(c("G8", "G9"), " \u00b7 H1#1"))
})

test_that("two fragments of one contig are one walk", {
  gapped <- unfolded(walks[1:2])
  gapped$tracks[[2]]$sequence <- c("a", "b", "x")
  gapped$tracks[[2]]$index_of_first_base <- 0
  gapped$tracks[[3]] <- list(name = "H1#1#c1", sequence = c("d", "e"), index_of_first_base = 1000)
  tm <- tubemap_layout(gapped, transform = character(), haplotype_genes = data.frame(
    contig = "c1", name = c("ON1", "ON2"), start = c(110, 1010), end = c(190, 1050)
  ))
  expect_equal(tm$genes$xmin, c(place_in(tm, "b", 10), place_in(tm, "d", 10)))
})

test_that("names can be coloured by haplotype, in a lane with none too", {
  layer <- geom_tubemap_genes(ggplot2::aes(colour = haplotype))
  for (tm in list(tubemap_layout(folded(walks), haplotype_genes = on_h1),
                  tubemap_layout(folded(walks)))) {
    expect_no_error(ggplot2::ggplot_build(ggplot2::autoplot(tm, genes = FALSE) + layer))
  }
})

test_that("a gene the map ends inside is not drawn as whole", {
  short <- walks
  short[["H1#1#c1"]]$steps <- c("a", "i", "b", "x")
  tm <- tubemap_layout(unfolded(short), haplotype_genes = data.frame(
    contig = "c1", name = "G", start = 10400, end = 10900, strand = "+"
  ))
  expect_false(tm$genes$three_prime)
  expect_true("stub" %in% tm$gene_lines$kind)
  expect_equal(tm$genes$label, "G \u00b7 H1#1 \u2192")
})

test_that("a contig is named as its walk or alone, and one that several walks have is refused", {
  graph <- unfolded(walks)
  bed <- tempfile(fileext = ".bed")
  writeLines("c1\t10253\t10503\tG\t0\t+\t10253\t10503\t0\t2\t20,40\t0,150", bed)
  expect_equal(tubemap_layout(graph, haplotype_genes = bed)[c("genes", "exons")],
               tubemap_layout(graph, haplotype_genes = on_h1)[c("genes", "exons")])

  same <- stats::setNames(walks, c("REF#0#c", "H1#1#chr", "H2#1#chr", "H3#1#c", "H4#1#c4"))
  alone <- function(contig) {
    tubemap_layout(unfolded(same), haplotype_genes = gene_on(contig, 10253))
  }
  expect_error(alone("chr"), "genes on chr, which 2 walks here have.*\"H2#1#chr\"")
  expect_error(alone("c"), "genes on c, which 2 walks here have.*\"H3#1#c\"")
  expect_equal(alone("H1#1#chr")$genes$haplotype, "H1#1")
})

test_that("genes of no haplotype in the graph warn, and a table needs its columns", {
  graph <- folded(walks)
  expect_warning(tm <- tubemap_layout(graph, haplotype_genes = gene_on("chr9", 1)),
                 "contigs it has are chr9.*\"H1#1#c1\"")
  expect_null(tm$genes)
  expect_error(tubemap_layout(graph, haplotype_genes = data.frame(name = "G", start = 1, end = 2)),
               "`haplotype_genes` has no contig column")
  expect_warning(tubemap_layout(graph, haplotype_genes = gene_on("REF#0#c", 1)),
                 "REF#0#c, the reference: give those as `genes`")
  bare <- unfolded(walks)
  bare$tracks <- lapply(bare$tracks, function(t) t[c("name", "sequence")])
  expect_error(tubemap_layout(bare, haplotype_genes = on_h1), "no haplotype has an `index_of_first_base`")
  # a reference without coordinates makes no haplotype the reference
  bare <- unfolded(walks)
  bare$tracks[[1]]$index_of_first_base <- NULL
  expect_equal(tubemap_layout(bare, haplotype_genes = on_h1)$genes$haplotype, "H1#1")
  # a path of part of a contig, whose genes are placed on the contig
  bare$tracks[[2]]$name <- "H1#1#c1:10000-10703"
  part <- on_h1
  part$contig <- "H1#1#c1:10000-10703"
  expect_equal(tubemap_layout(bare, haplotype_genes = part)$genes$start, 10254)
  expect_silent(tm <- tubemap_layout(graph, haplotype_genes = gene_on("H1#1#c1", 90000)))
  expect_null(tm$genes)
})

test_that("a folded graph with no `walks`, as one saved before it had them, is refused", {
  graph <- folded(walks)
  graph$walks <- NULL
  expect_error(tubemap_layout(graph, haplotype_genes = on_h1), "read it again")
  expect_no_error(tubemap_layout(graph))
})

test_that("genes draw on a folded map of a panel per sample, and on one of bands", {
  split <- tubemap_layout(folded(walks), facet = "sample", haplotype_genes = on_h1)
  expect_equal(split$genes$xmin, place_in(split, split$branches$from, 250))
  expect_equal(split$genes$xmax, place_in(split, split$branches$nodes[[1]], 200))
  expect_true(all(split$genes$y > max(split$outlines$y)))
  bands <- tubemap_layout(unfolded(walks), tubes = list(stat = "band"), haplotype_genes = on_h1)
  expect_equal(bands$genes$label, "G \u00b7 H1#1")
})

test_that("a gene a haplotype reads round a turn is drawn in passes", {
  inverted <- walks[1]
  inverted[["H1#1#c1"]] <- list(start = 0, steps = c("a", "x", "-x", "d", "e"))
  tm <- tubemap_layout(unfolded(inverted), haplotype_genes = data.frame(
    contig = "c1", name = "G", start = 200, end = 500, strand = "+"
  ))
  expect_equal(tm$genes$label, c("G \u00b7 H1#1 (1/2) \u2192", "G \u00b7 H1#1 (2/2)"))
  expect_equal(tm$genes$direction, c(1, -1))
  expect_equal(tm$genes$three_prime, c(FALSE, TRUE))
})

test_that("a gene on a stretch whose sequence was not read is placed by the stretch's length", {
  g <- read_gfa(test_path("testdata", "ownends.R.walks.gz"), region = "c:1-30", context = 0,
                unabridged = FALSE)
  hollow <- g$nodes$name[g$nodes$sequence_length == 70010]
  gene <- data.frame(contig = "S#1#c", name = "G", start = 12 + 17502, end = 12 + 35005)
  tm <- tubemap_layout(g, haplotype_genes = gene)
  expect_equal(tm$genes$xmin, place_in(tm, hollow, 17502))
  expect_equal(tm$genes$xmax, place_in(tm, hollow, 35005))
})

test_that("a folded graph's `walks` cover each haplotype's bases, a branch's on its node", {
  graphs <- list(
    folded(walks),
    folded(walks, cluster = TRUE),
    read_gfa(test_path("testdata", "stepless.REF.walks.gz"), region = "chr1:1-7000", fold = 500),
    read_gfa(test_path("testdata", "ecoli_pggb.K12.walks.gz"), region = "chr:1004500-1009000",
             fold = 50)
  )
  for (g in graphs) {
    of_walk <- split(g$walks, g$walks$walk)
    expect_setequal(names(of_walk), unlist(lapply(g$tracks[-1], `[[`, "haplotypes")))
    for (w in of_walk) expect_equal(w$start[-1], (w$start + w$length)[-nrow(w)])
    branch <- g$walks[!g$walks$node %in% sub("^-", "", g$tracks[[1]]$sequence), ]
    bp <- g$nodes$sequence_length[match(branch$node, g$nodes$name)]
    expect_equal(abs(branch$to - branch$from), bp)
    expect_equal(branch$length, bp)
  }
  h1 <- graphs[[1]]$walks[graphs[[1]]$walks$walk == "H1#1#c1", ]
  expect_equal(sum(h1$length), 1103)
  expect_equal(h1$length[h1$node == graphs[[1]]$branches$nodes[[1]]], 400)
  expect_null(unfolded(walks)$walks)
})

test_that("an allele shorter than the cluster it is drawn in is spread over the cluster's node", {
  clustered <- walks[c(1, 2, 3, 4)]
  clustered[["H4#1#c4"]] <- list(start = 0, steps = c("a", "b", "x", "d", "e"))
  g <- folded(clustered, cluster = TRUE)
  tm <- tubemap_layout(g, haplotype_genes = data.frame(contig = "c4", name = "G",
                                                       start = 300, end = 425))
  expect_equal(tm$genes$xmin, place_in(tm, g$branches$nodes[[1]], 0))
  expect_equal(tm$genes$xmax, place_in(tm, g$branches$nodes[[1]], 200))
  expect_match(tm$branches$label, "holds G in H4#1", fixed = TRUE)
})
