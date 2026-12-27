# REF walks seven 1 kb nodes, DEL >1>6>7, INS >1>8>6>7 through a 2 kb node of
# its own, and SNP >1>2>3>5>6>7
stepless <- test_path("testdata", "stepless.REF.walks.gz")
pggb <- test_path("testdata", "ecoli_pggb.K12.walks.gz")

# No fixture's reference passes a node twice, so the cut is folded as one from
# a file whose header counts `revisits` such nodes
revisiting <- function(revisits) {
  call <- js_call
  function(fun, args, ...) {
    if (fun == "cutWalks") {
      cut <- call(fun, args[setdiff(names(args), c("fold", "cluster"))], ...)
      options <- sprintf('{"threshold":%s,"cluster":%s,"referenceRevisits":%s,',
                         args$fold, tolower(args$cluster), revisits)
      call("foldCut", sub("{", options, cut, fixed = TRUE))
    } else {
      call(fun, args, ...)
    }
  }
}

test_that("fold keeps the variants of its size or more as branches, in reference order", {
  g <- read_gfa(stepless, region = "chr1:1-7000", fold = 500)
  expect_true(g$fold$folded)
  expect_equal(g$fold$threshold, 500)
  expect_equal(g$fold$haplotypes, 4)
  b <- g$branches
  expect_s3_class(b, "data.frame")
  expect_equal(b$kind, c("deletion", "other", "deletion"))
  expect_equal(b$form, rep("detour", 3))
  expect_equal(b$inserted_bp, c(0, 2000, 0))
  expect_equal(b$deleted_bp, c(4000, 4000, 1000))
  expect_equal(b$ref_start, c(1001, 1001, 3001))
  expect_equal(b$ref_end, c(5000, 5000, 4000))
  expect_equal(b$haplotypes, c(1, 1, 1))
  expect_equal(b$from, c("1", "1", "2~3"))
  expect_equal(b$to, c("6~7", "6~7", "5"))
  expect_equal(lengths(b$nodes), c(0, 1, 0))
  expect_true(all(b$anchored))
  expect_false(any(b$open))
  expect_true(all(is.na(b$beyond)))
  carried_by <- function(i) g$tracks[[b$tracks[[i]]]]$haplotypes
  expect_equal(c(carried_by(1), carried_by(2), carried_by(3)),
               c("DEL#1#chr1", "INS#1#chr1", "SNP#1#chr1"))
  expect_false(any(b$cluster))
  expect_true(all(is.na(b$cluster_members)))
  expect_equal(b$label, c("deletion 4 kb, 1 haplotype",
                          "2 kb in place of 4 kb, 1 haplotype",
                          "deletion 1 kb, 1 haplotype"))
})

# The cut with SNP's walk cut short after its first two nodes, as a contig
# that ends inside the window, folded
shortened <- function() {
  call <- js_call
  function(fun, args, ...) {
    if (fun == "cutWalks") {
      cut <- jsonlite::fromJSON(
        call(fun, args[setdiff(names(args), c("fold", "cluster"))], ...),
        simplifyVector = FALSE
      )
      cut$tracks <- lapply(cut$tracks, function(t) {
        if (startsWith(t$name, "SNP")) t$sequence <- t$sequence[1:2]
        t
      })
      cut$threshold <- args$fold
      cut$cluster <- args$cluster
      call("foldCut", jsonlite::toJSON(cut, auto_unbox = TRUE, null = "null"))
    } else {
      call(fun, args, ...)
    }
  }
}

test_that("a branch counts its carriers among the haplotypes with a walk across its site", {
  local_mocked_bindings(js_call = shortened())
  g <- read_gfa(stepless, region = "chr1:1-7000", fold = 500)
  b <- g$branches
  expect_equal(b$form, c("detour", "detour", "walk-end"))
  # the reference is not counted among them, as in a VCF's AN
  expect_equal(b$crossing, c(2, 2, NA))
  # graph-fold 6.2.1 says "1 of 2 spanning haplotypes"
  expect_equal(sub("spanning ", "", b$label),
               c("deletion 4 kb, 1 of 2 haplotypes",
                 "2 kb in place of 4 kb, 1 of 2 haplotypes",
                 "walk end at 2,001, 1 haplotype"))
  # an allele is named without the count, in the words graph-fold gives now or next
  alleles <- track_alleles(g)
  expect_false(any(grepl("haplotype", alleles)))
  expect_true("deletion 4 kb" %in% alleles)
  for (words in c("of 2 haplotypes", "of 2 spanning haplotypes")) {
    g$branches$label <- sub("of 2 (spanning )?haplotypes", words, b$label)
    expect_equal(track_alleles(g), alleles)
  }
})

# The cut with DEL's walk on a second haplotype too, folded
doubled <- function() {
  call <- js_call
  function(fun, args, ...) {
    if (fun == "cutWalks") {
      cut <- jsonlite::fromJSON(
        call(fun, args[setdiff(names(args), c("fold", "cluster", "minHaplotypes"))], ...),
        simplifyVector = FALSE
      )
      del <- Filter(function(t) startsWith(t$name, "DEL"), cut$tracks)[[1]]
      del$name <- "DEL#2#chr1"
      cut$tracks <- c(cut$tracks, list(del))
      cut$threshold <- args$fold
      cut$cluster <- args$cluster
      cut$minHaplotypes <- args$minHaplotypes
      call("foldCut", jsonlite::toJSON(cut, auto_unbox = TRUE, null = "null"))
    } else {
      call(fun, args, ...)
    }
  }
}

test_that("min_haplotypes draws the tracks of that many haplotypes or more, and the caption says what it leaves out", {
  local_mocked_bindings(js_call = doubled())
  read <- function(...) read_gfa(stepless, region = "chr1:1-7000", fold = 500, ...)
  every <- read()
  expect_equal(every$tubes$haplotypes, c(1, 2, 1, 1))
  expect_null(every$fold$hidden)
  one <- read(min_haplotypes = 1)
  expect_equal(one$fold$min_haplotypes, 1)
  one$fold["min_haplotypes"] <- list(NULL)
  expect_equal(one, every)

  g <- read(min_haplotypes = 2)
  expect_equal(g$tubes$haplotypes, c(1, 2))
  expect_equal(g$tubes$track, 1:2)
  expect_equal(g$tubes$name, vapply(g$tracks, `[[`, "", "name"))
  expect_equal(g$tracks[[2]]$haplotypes, c("DEL#1#chr1", "DEL#2#chr1"))
  # the tracks are renumbered, and the branch is the one those drawn carry
  expect_equal(g$branches$label, "deletion 4 kb, 2 haplotypes")
  expect_equal(unclass(g$branches$tracks), list(2L))
  steps <- sub("^-", "", unlist(lapply(g$tracks, `[[`, "sequence")))
  expect_setequal(g$nodes$name, steps)
  expect_setequal(g$walks$walk, c("DEL#1#chr1", "DEL#2#chr1"))
  hidden <- g$fold$hidden
  expect_equal(hidden[c("tracks", "haplotypes", "branches")],
               list(tracks = 2L, haplotypes = 2L, branches = 2L))
  expect_equal(hidden[c("of_haplotypes", "of_branches")], list(of_haplotypes = 4L, of_branches = 3L))
  expect_setequal(hidden$walks, c("INS#1#chr1", "SNP#1#chr1"))

  caption <- gsub("\n", " ", autoplot(tubemap_layout(g))$labels$caption)
  expect_match(caption, "Only tubes of 2 or more haplotypes are drawn beside the reference: 2 of 4 haplotypes, 1 of 3 variants.", fixed = TRUE)
  expect_match(caption, "A variant's label counts every haplotype that has it, drawn or not.", fixed = TRUE)
  expect_no_match(autoplot(tubemap_layout(every))$labels$caption, "Only tubes")

  gene <- function(contig) data.frame(contig = contig, start = 0, end = 900, name = "G")
  expect_message(none <- tubemap_layout(g, haplotype_genes = gene("INS#1#chr1")),
                 "`min_haplotypes` leaves out their haplotypes: INS#1.", fixed = TRUE)
  expect_equal(NROW(none$genes), 0)
  # one of a contig's two haplotypes is not drawn, and it is no less ambiguous
  expect_error(tubemap_layout(g, haplotype_genes = gene("chr1")), "walks here have")
  expect_equal(unique(tubemap_layout(g, haplotype_genes = gene("DEL#2#chr1"))$genes$haplotype), "DEL#2")
  expect_no_error(ggplot2::ggplot_build(autoplot(tubemap_layout(g, facet = "sample"))))
})

# The stepless file's cut replaced by one of these walks, each from a start, on
# seven nodes, folded
cut_of <- function(walks, starts, min_haplotypes = NULL) {
  call <- js_call
  sizes <- c(1000, 20, 4000, 20, 1000, 2000, 1000)
  cut <- c(list(
    threshold = 500, cluster = FALSE,
    nodes = list(name = as.character(1:7), seq = rep(list(NULL), 7), sequence_length = sizes),
    tracks = unname(Map(function(name, steps, start) {
      list(name = name, sequence = as.character(steps), index_of_first_base = start)
    }, names(walks), walks, starts)),
    absent = list()
  ), if (!is.null(min_haplotypes)) list(minHaplotypes = min_haplotypes))
  local_mocked_bindings(js_call = function(...) {
    call("foldCut", jsonlite::toJSON(cut, auto_unbox = TRUE, null = "null"))
  })
  read_gfa(stepless, region = "chr1:1-7040", fold = 500, min_haplotypes = min_haplotypes)
}

test_that("a haplotype with one fragment drawn and one not keeps the genes on the one drawn", {
  walks <- list("REF#0#chr1" = c(1:5, 7), "A#1#ctgA" = c(1, 5, 7), "B#1#ctgB" = c(1, 5, 7),
                "B#1#ctgB" = 1:7)
  g <- cut_of(walks, c(0, 0, 0, 50000), min_haplotypes = 2)
  expect_equal(g$fold$hidden$tracks, 1)
  expect_equal(g$fold$hidden$walks, character())
  expect_true(all(g$walks$start[g$walks$walk == "B#1#ctgB"] < 50000))
  gene <- data.frame(contig = "B#1#ctgB", start = 0, end = 900, name = "G")
  expect_equal(unique(tubemap_layout(g, haplotype_genes = gene)$genes$haplotype), "B#1")
})

test_that("a variant near one min_haplotypes leaves out keeps the label of both", {
  walks <- list("REF#0#chr1" = c(1:5, 7), "A#1#chr1" = c(1, 5, 7), "B#1#chr1" = c(1, 5, 7),
                "C#1#chr1" = c(1, 2, 5, 7), "D#1#chr1" = c(1, 4, 5, 7))
  label <- function(min) {
    tm <- tubemap_layout(cut_of(walks, rep(0, 5), min))
    unique(geom_tubemap_branches(data = tm)[[4]]$data$label)
  }
  expect_equal(label(2), "deletion about 4 kb (3 nearby alleles), 4 haplotypes")
  expect_equal(label(2), label(NULL))
})

test_that("a map with no track of min_haplotypes draws the reference alone and says so", {
  g <- read_gfa(stepless, region = "chr1:1-7000", fold = 500, min_haplotypes = 9)
  expect_length(g$tracks, 1)
  expect_equal(nrow(g$branches), 0)
  p <- autoplot(tubemap_layout(g))
  expect_match(gsub("\n", " ", p$labels$caption), "Only tubes of 9 or more haplotypes are drawn beside the reference: 0 of 3 haplotypes, 0 of 3 variants.")
  expect_no_error(ggplot2::ggplot_build(p))
})

test_that("min_haplotypes is a count, and goes with fold", {
  expect_error(read_gfa(stepless, region = "chr1:1-7000", min_haplotypes = 3), "give `fold` too")
  for (bad in list("3", 0, c(2, 3), NA)) {
    expect_error(read_gfa(stepless, region = "chr1:1-7000", fold = 500, min_haplotypes = bad),
                 "fewest haplotypes")
  }
})

test_that("the folded nodes are the reference between breakpoints, and every step is on one", {
  g <- read_gfa(stepless, region = "chr1:1-7000", fold = 500)
  expect_equal(g$tracks[[1]]$name, "REF#0#chr1")
  expect_equal(g$tracks[[1]]$sequence, c("1", "2~3", "4", "5", "6~7"))
  expect_equal(g$nodes$sequence_length[match(g$tracks[[1]]$sequence, g$nodes$name)],
               c(1000, 2000, 1000, 1000, 2000))
  steps <- sub("^-", "", unlist(lapply(g$tracks, `[[`, "sequence")))
  expect_true(all(steps %in% g$nodes$name))
  expect_true(all(unlist(g$branches$nodes) %in% g$nodes$name))
})

test_that("walks that fold to the same steps are one track that counts and lists them", {
  g <- read_gfa(stepless, region = "chr1:1-7000", fold = 1500)
  expect_equal(g$branches$label, c("deletion 4 kb, 1 haplotype",
                                   "2 kb in place of 4 kb, 1 haplotype"))
  freq <- vapply(g$tracks, `[[`, 0, "count")
  expect_equal(sum(freq), 4)
  expect_equal(lengths(lapply(g$tracks, `[[`, "haplotypes")), freq)
  as_reference <- g$tracks[[which(vapply(g$tracks, function(t) "SNP#1#chr1" %in% t$haplotypes, NA))]]
  expect_equal(as_reference$sequence, g$tracks[[1]]$sequence)
})

test_that("without fold a cut is as it was, with no fold or branches", {
  g <- read_gfa(stepless, region = "chr1:1-7000")
  expect_named(g, c("nodes", "tracks", "left_out", "abridged"))
  expect_length(g$tracks, 4)
})

test_that("a threshold larger than every variant leaves the reference and no branch", {
  g <- read_gfa(stepless, region = "chr1:1-7000", fold = 1e6)
  expect_true(g$fold$folded)
  expect_equal(nrow(g$branches), 0)
  expect_named(g$branches, names(read_gfa(stepless, region = "chr1:1-7000", fold = 500)$branches))
  tm <- tubemap_layout(g)
  expect_equal(nrow(tm$branches), 0)
  expect_no_error(ggplot2::ggplot_build(autoplot(tm)))
})

test_that("fold and cluster say what they need", {
  expect_error(read_gfa(stepless, region = "chr1:1-7000", fold = "big"), "size in bp")
  expect_error(read_gfa(stepless, region = "chr1:1-7000", fold = 0), "size in bp")
  expect_error(read_gfa(stepless, region = "chr1:1-7000", fold = c(50, 100)), "size in bp")
  expect_error(read_gfa(stepless, region = "chr1:1-7000", cluster = TRUE), "give `fold` too")
  expect_error(read_gfa(stepless, region = "chr1:1-7000", fold = 500, cluster = NA),
               "TRUE or FALSE")
  expect_error(read_gfa(stepless, region = "chr1:1-7000", fold = 500, reference = "DEL#1#chr1"),
               "takes no `reference`")
  gfa <- tempfile(fileext = ".gfa")
  writeLines(c("S\t1\tACGT", "P\tp\t1+\t*"), gfa)
  expect_error(read_gfa(gfa, fold = 500), "cut from a walk file")
})

test_that("cluster folds a window with no near-equal alleles as fold alone does", {
  plain <- read_gfa(stepless, region = "chr1:1-7000", fold = 500)
  clustered <- read_gfa(stepless, region = "chr1:1-7000", fold = 500, cluster = TRUE)
  expect_true(clustered$fold$cluster)
  expect_equal(clustered$branches, plain$branches)
})

test_that("a pggb window whose reference passes each node once folds, by either way in", {
  g <- read_gfa(pggb, region = "chr:1004500-1004961", fold = 50)
  local_mocked_bindings(js_call = revisiting(0))
  expect_equal(read_gfa(pggb, region = "chr:1004500-1004961", fold = 50), g)
  expect_true(g$fold$folded)
  expect_equal(sum(vapply(g$tracks, `[[`, 0, "count")), 5)
})

test_that("a graph that cannot be folded is drawn as it is, with a warning that says why", {
  reason <- "the reference passes 3 nodes of the graph more than once, so a run off it may be a copy of reference sequence and not a variant"
  as_it_is <- read_gfa(pggb, region = "chr:1004500-1004961")
  tube_columns <- names(read_gfa(pggb, region = "chr:1004500-1004961", fold = 50)$tubes)
  local_mocked_bindings(js_call = revisiting(3))
  expect_warning(
    g <- read_gfa(pggb, region = "chr:1004500-1004961", fold = 50),
    paste0("chr:1004500-1004961 is drawn unfolded: ", reason, "."),
    fixed = TRUE
  )
  expect_false(g$fold$folded)
  expect_equal(g$fold$reason, reason)
  expect_equal(nrow(g$branches), 0)
  expect_equal(g$nodes, as_it_is$nodes)
  expect_equal(g$tracks, as_it_is$tracks)
  expect_equal(nrow(g$tubes), 0)
  expect_named(g$tubes, tube_columns)
  tm <- tubemap_layout(g)
  expect_true(ggtubemap:::by_base(tm$spec))
  expect_null(tm$branches)
  expect_equal(nrow(geom_tubemap_branches(data = tm)[[4]]$data), 0)
  expect_null(tm$pieces)
  p <- autoplot(tm)
  outlines <- Filter(function(l) inherits(l$geom, "GeomTubemapOutline"), p$layers)
  expect_null(outlines[[1]]$aes_params$fill)
  expect_length(p$layers, length(autoplot(tubemap_layout(as_it_is))$layers))
})

linear_width <- function(bp_per_px) {
  list(encoding = list(width = list(scale = list(type = "linear", domain = c(0, bp_per_px), range = c(0, 1)))))
}

test_that("a folded graph is laid out linear, to scale, with its nodes unmerged", {
  g <- read_gfa(stepless, region = "chr1:1-7000", fold = 500)
  tm <- tubemap_layout(g)
  scale <- tm$spec$nodes$encoding$width$scale
  expect_equal(scale$range, c(0, 1))
  expect_length(tm$spec$transform, 0)
  expect_setequal(tm$nodes$name, g$nodes$name)
  expect_equal(tm$nodes$sequence_length[match(g$nodes$name, tm$nodes$name)],
               g$nodes$sequence_length)
  on_reference <- tm$nodes[match(g$tracks[[1]]$sequence, tm$nodes$name), ]
  expect_equal(on_reference$pixel_width / on_reference$sequence_length * scale$domain[2],
               rep(1, 5), tolerance = 0.15)
  wide <- tubemap_layout(g, nodes = linear_width(50))
  expect_gt(tm$bounds$maxX, 2 * wide$bounds$maxX)
  example <- tubemap_example("micb-kir3dl1")
  expect_gt(tubemap_layout(example, nodes = linear_width(100 / 8.401))$bounds$maxX,
            tubemap_layout(example, nodes = linear_width(100))$bounds$maxX)
  logged <- tubemap_layout(g, nodes = list(encoding = list(width = list(scale = list(type = "log")))))
  expect_equal(logged$spec$nodes$encoding$width$scale$type, "log")
  expect_false(ggtubemap:::by_base(logged$spec))
})

test_that("the ruler of a folded graph reads in true coordinates", {
  g <- read_gfa(stepless, region = "chr1:1-7000", fold = 500)
  tm <- tubemap_layout(g)
  expect_equal(tm$ruler$node, c("1", "2~3", "4", "5", "6~7"))
  expect_equal(tm$ruler$start, c(1, 1001, 3001, 4001, 5001))
  expect_equal(tm$ruler$length, c(1000, 2000, 1000, 1000, 2000))
  expect_false(is.na(tubemap_x(tm, 7000)))
  expect_true(is.na(tubemap_x(tm, 7001)))
  expect_true(is.na(tubemap_x(tm, 0)))
})

test_that("each branch is placed on the map and labelled above it", {
  g <- read_gfa(stepless, region = "chr1:1-7000", fold = 500)
  tm <- tubemap_layout(g)
  b <- tm$branches
  expect_equal(b$label, g$branches$label)
  expect_false(anyNA(b[c("x", "xmin", "xmax", "y", "label_x", "label_y")]))
  box <- tm$outlines[tm$outlines$name == b$nodes[[2]], ]
  expect_equal(c(b$xmin[2], b$xmax[2]), range(box$x))
  gap <- function(from, to) {
    c(max(tm$outlines$x[tm$outlines$name == from]), min(tm$outlines$x[tm$outlines$name == to]))
  }
  expect_equal(c(b$xmin[1], b$xmax[1]), gap("1", "6~7"))
  expect_equal(c(b$xmin[3], b$xmax[3]), gap("2~3", "5"))
  expect_lt(tm$bounds$minY, min(tm$shapes$y))
  expect_true(all(b$label_y > tm$bounds$minY & b$label_y < min(tm$outlines$y)))
  p <- autoplot(tm)
  expect_no_error(ggplot2::ggplot_gtable(ggplot2::ggplot_build(p)))
  labels <- unlist(lapply(ggplot2::ggplot_build(p)$data, function(d) d$label))
  expect_true(all(b$label %in% labels))
  bare <- autoplot(tm, branches = FALSE)
  expect_false(any(b$label %in% unlist(lapply(ggplot2::ggplot_build(bare)$data, function(d) d$label))))
})

test_that("a branch with no box or tube of its own is named in the caption", {
  g <- read_gfa(pggb, region = "chr:1004500-1004961", fold = 50)
  expect_equal(g$branches$kind, "other")
  expect_equal(g$branches$form, "walk-end")
  expect_equal(g$branches$ref_start, g$branches$ref_end + 1)
  expect_equal(g$branches$ref_start, 1004668)
  expect_equal(g$branches$label, "walk end at 1,004,668, 1 haplotype")
  tm <- tubemap_layout(g)
  expect_false(g$branches$anchored)
  expect_true(is.na(tm$branches$x))
  expect_equal(nrow(geom_tubemap_branches(data = tm)[[4]]$data), 0)
  expect_equal(autoplot(tm)$labels$caption,
               paste0("Folded at 50 bp: smaller variants between haplotypes are not drawn.\n",
                      "Not labelled on the map: ", g$branches$label))
  expect_equal(autoplot(tm, branches = FALSE)$labels$caption,
               "Folded at 50 bp: smaller variants between haplotypes are not drawn.")
})

test_that("the caption gives the size a folded map was folded at", {
  said <- function(fold) {
    autoplot(tubemap_layout(read_gfa(stepless, region = "chr1:1-7000", fold = fold)))$labels$caption
  }
  expect_equal(said(500), "Folded at 500 bp: smaller variants between haplotypes are not drawn.")
  expect_equal(said(1000), "Folded at 1 kb: smaller variants between haplotypes are not drawn.")
  expect_equal(said(1500), "Folded at 1.5 kb: smaller variants between haplotypes are not drawn.")
  expect_equal(fold_caption(1234), "Folded at 1.234 kb: smaller variants between haplotypes are not drawn.")
  expect_equal(fold_caption(1e6), "Folded at 1,000 kb: smaller variants between haplotypes are not drawn.")
  expect_null(autoplot(tubemap_layout(read_gfa(stepless, region = "chr1:1-7000")))$labels$caption)
})

# Three deletions of one stretch whose ends are 20 bp apart, on four
# haplotypes, and an insertion after them on another
near_deletions <- function() {
  sizes <- c("1" = 1000, "2" = 20, "3" = 4000, "4" = 20, "5" = 1000, "6" = 2000, "7" = 1000)
  walks <- list(
    "REF#0#chr1" = c("1", "2", "3", "4", "5", "7"),
    "A#1#chr1" = c("1", "5", "7"),
    "B#1#chr1" = c("1", "5", "7"),
    "C#1#chr1" = c("1", "2", "5", "7"),
    "D#1#chr1" = c("1", "4", "5", "7"),
    "E#1#chr1" = c("1", "2", "3", "4", "5", "6", "7")
  )
  cut <- list(
    threshold = 500, cluster = FALSE, referenceRevisits = 0,
    nodes = list(name = names(sizes), seq = rep(list(NULL), 7), sequence_length = unname(sizes)),
    tracks = unname(Map(function(name, sequence) {
      list(name = name, sequence = sequence, index_of_first_base = 0)
    }, names(walks), walks)),
    absent = list()
  )
  call <- js_call
  local_mocked_bindings(js_call = function(fun, args, ...) {
    call("foldCut", as.character(jsonlite::toJSON(cut, auto_unbox = TRUE, null = "null")))
  })
  read_gfa(stepless, region = "chr1:1-7040", fold = 500)
}

test_that("near branches of like size are a group, with one label over a line to each", {
  g <- near_deletions()
  b <- g$branches
  expect_equal(b$kind, c("deletion", "deletion", "deletion", "insertion"))
  expect_setequal(b$label[1:3], c("deletion 4 kb, 2 haplotypes", "deletion 4 kb, 1 haplotype"))
  expect_equal(b$group, c(1, 1, 1, 2))
  together <- "deletion about 4 kb (3 nearby alleles), 4 haplotypes"
  alone <- "insertion 2 kb, 1 haplotype"
  expect_equal(b$group_label, c(rep(together, 3), alone))
  expect_equal(b$label[4], alone)

  tm <- tubemap_layout(g)
  placed <- tm$branches
  expect_false(anyNA(placed[c("x", "y", "label_x", "label_y")]))
  expect_length(unique(placed$label_x[1:3]), 1)
  expect_length(unique(placed$label_y[1:3]), 1)
  layers <- geom_tubemap_branches(data = tm)
  expect_equal(layers[[4]]$data$label, c(together, alone))
  leaders <- layers[[2]]$data
  down <- leaders[leaders$x == leaders$xend, ]
  for (i in seq_len(nrow(placed))) {
    expect_true(any(down$x == placed$x[i] & down$yend == placed$y[i]))
  }
  expect_no_error(ggplot2::ggplot_gtable(ggplot2::ggplot_build(autoplot(tm))))
  expect_setequal(unique(tm$shapes$allele),
                  c("REF", "deletion 4 kb", "insertion 2 kb"))
})

test_that("groups numbered apart, or left with one branch, are drawn under each branch's own label", {
  g <- near_deletions()
  g$branches$group <- seq_len(nrow(g$branches))
  expect_equal(geom_tubemap_branches(data = tubemap_layout(g))[[4]]$data$label, g$branches$label)
  g <- near_deletions()
  g$branches <- g$branches[c(2, 4), ]
  expect_equal(geom_tubemap_branches(data = tubemap_layout(g))[[4]]$data$label, g$branches$label)
})

test_that("a group's label names a gene once, by the most any of its branches does to it", {
  g <- near_deletions()
  own <- sort(g$branches$ref_start[1:3])
  expect_equal(own, c(1001, 1001, 1021))
  # the gene starts at the first base only the longer deletions take
  genes <- data.frame(name = "EDGE", start = 1010, end = 4000)
  b <- tubemap_layout(g, genes = genes)$branches
  expect_setequal(b$genes[1:3], c("deletes EDGE", "cuts EDGE"))
  expect_equal(unique(b$group_label[1:3]),
               "deletion about 4 kb (3 nearby alleles), 4 haplotypes: deletes EDGE")
  expect_equal(b$group_label[4], "insertion 2 kb, 1 haplotype")
})

test_that("the caption names a group with no box once, and not one that has a box", {
  branches <- data.frame(group = c(1, 1, 2, 2, 3), x = c(NA, NA, NA, 5, NA),
                         haplotypes = c(2, 3, 1, 1, 4),
                         label = letters[1:5], group_label = c("A", "A", "B", "B", "e"))
  unplaced <- unplaced_branches(list(branches = branches))
  expect_equal(unplaced$label, c("A", "e"))
  expect_equal(unplaced$haplotypes, c(5, 4))
})

test_that("the caption names the five branches with no box the most haplotypes carry, in lines that fit", {
  ends <- function(haplotypes) {
    n <- length(haplotypes)
    label <- sprintf("walk end at 103,611,%03d, %d haplotypes", seq_len(n), haplotypes)
    list(branches = data.frame(group = seq_len(n), x = rep(NA_real_, n), haplotypes = haplotypes,
                               label = label, group_label = label))
  }
  caption <- function(tm) tubemap_caption(tm, branches = TRUE, genes = FALSE)
  unwrapped <- function(tm) gsub("\n", " ", caption(tm))
  busy <- ends(c(9, 2, 8, 7, 3, 6, 5))
  expect_equal(unwrapped(busy), paste0(
    "Not labelled on the map: ", paste(busy$branches$label[c(1, 3, 4, 6, 7)], collapse = "; "), "; 2 more"
  ))
  expect_true(all(nchar(strsplit(caption(busy), "\n")[[1]]) <= 100))
  six <- ends(6:1 + 1)
  expect_equal(unwrapped(six),
               paste0("Not labelled on the map: ", paste(six$branches$label, collapse = "; ")))
})

test_that("a folded graph draws no reads, and says so", {
  g <- read_gfa(stepless, region = "chr1:1-7000", fold = 500)
  reads <- tubemap_example("example-6")$reads
  expect_warning(tm <- tubemap_layout(g, reads = list(data = reads)),
                 "The 5 reads are not drawn: they map to the graph's own nodes", fixed = TRUE)
  expect_equal(sum(tm$tracks$type == "read"), 0)
  expect_equal(tm$shapes, tubemap_layout(g)$shapes)
  g$reads <- reads
  expect_warning(tubemap_layout(g), "reads are not drawn")
  expect_no_warning(tubemap_layout(g, reads = list(data = NULL)))
})

test_that("two walks of one haplotype count as one haplotype", {
  cut <- jsonlite::toJSON(list(
    threshold = 500, cluster = FALSE, referenceRevisits = 0,
    nodes = list(name = c("1", "2", "3"), seq = list(NULL, NULL, NULL),
                 sequence_length = c(1000, 4000, 1000)),
    tracks = list(
      list(name = "REF#0#chr1", sequence = c("1", "2", "3"), index_of_first_base = 0),
      list(name = "HG1#1#contigA", sequence = c("1", "3")),
      list(name = "HG1#1#contigB", sequence = c("1", "3")),
      list(name = "HG2#1#chr1", sequence = c("1", "3"))
    ),
    absent = list()
  ), auto_unbox = TRUE, null = "null")
  out <- jsonlite::fromJSON(js_call("foldCut", as.character(cut)), simplifyVector = FALSE)
  expect_equal(out$fold$haplotypes, 3)
  expect_equal(out$branches$label[[1]], "deletion 4 kb, 2 haplotypes")
  expect_equal(unlist(out$tubes$haplotypes), c(1, 2))
  expect_equal(out$tracks[[2]]$count, 2)
})

test_that("tubes counts what each folded track stands for and what the fold hid in it", {
  g <- read_gfa(stepless, region = "chr1:1-7000", fold = 1500)
  expect_equal(g$tubes$name, vapply(g$tracks, `[[`, "", "name"))
  expect_equal(g$tubes$track, seq_along(g$tracks))
  expect_equal(g$tubes$haplotypes, vapply(g$tracks, `[[`, 0, "count"))
  snp <- g$tubes[g$tubes$name == "SNP#1#chr1", ]
  expect_equal(unlist(snp[c("skipped_bp_min", "skipped_bp_median", "skipped_bp_max")],
                      use.names = FALSE), c(1000, 1000, 1000))
  expect_equal(snp$inserted_bp_max, 0)
  expect_equal(snp$folded_away_bp_max, 1000)
  expect_equal(snp$label, "1 haplotype, 1 kb folded away in each")
  expect_equal(tubemap_layout(g)$tubes, g$tubes)
})

# what graph-fold returns for REF A B C and three walks that take B reversed
inverted <- function() {
  list(
    nodes = data.frame(name = c("A", "B", "C"), sequence_length = c(2000, 6000, 2000)),
    tracks = list(
      list(name = "REF", sequence = c("A", "B", "C"), count = 1, index_of_first_base = 0),
      list(name = "3 haplotypes: INV#1, ...", sequence = c("A", "-B", "C"), count = 3)
    ),
    fold = list(folded = TRUE, threshold = 1000, cluster = FALSE, haplotypes = 4),
    branches = branch_frame(
      list(kind = list("inversion"), form = list("inversion"), inserted_bp = list(0), deleted_bp = list(0),
           ref_start = list(2000), ref_end = list(8000), haplotypes = list(3),
           anchored = list(TRUE), open = list(FALSE), beyond = list(NULL),
           from = list("A"), to = list("C"),
           nodes = list(list("B")), tracks = list(list(2)), cluster_members = list(NULL),
           cluster_min_length = list(NULL), cluster_max_length = list(NULL),
           crossing = list(NULL), label = list("inversion 6 kb, 3 haplotypes"),
           group = list(1), group_label = list("inversion 6 kb, 3 haplotypes"))
    )
  )
}

test_that("the pass through an inversion runs against the reference, and the passes round it with it", {
  tm <- tubemap_layout(inverted())
  expect_equal(tm$branches$label, "inversion 6 kb, 3 haplotypes")
  box <- tm$outlines[tm$outlines$name == "B", ]
  expect_equal(c(tm$branches$xmin, tm$branches$xmax, tm$branches$y),
               c(range(box$x), min(box$y)))
  d <- tm$pieces
  expect_true(all(d$direction[d$track_id == 0] == 1))
  expect_true(all(d$reads[d$track_id == 0]))
  loop <- d[d$track_id == 1, ]
  in_block <- loop$ymin >= min(box$y) & loop$ymax <= max(box$y) &
    loop$xmin >= min(box$x) & loop$xmax <= max(box$x)
  expect_equal(loop$direction[in_block], -1)
  expect_true(loop$reads[in_block])
  expect_true(all(loop$direction[!in_block] == 1))
  under <- loop[!loop$reads, ]
  expect_equal(nrow(under), 2)
  expect_true(all(under$xmax > min(box$x) & under$xmin < max(box$x)))
  expect_true(all(under$ymin > max(box$y) | under$ymax < min(box$y)))
  expect_equal(sum(loop$reads), 3)
  expect_equal(nrow(geom_tubemap_passes(data = tm)[[1]]$data), sum(!d$reads))
  p <- autoplot(tm)
  expect_no_error(ggplot2::ggplot_gtable(ggplot2::ggplot_build(p)))
  expect_length(autoplot(tm, direction = FALSE)$layers, length(p$layers) - 1)
  expect_equal(ggplot2::get_guide_data(p, "tube_mark")$.label, "pale: no sequence here")
  expect_null(ggplot2::get_guide_data(p + ggplot2::guides(tube_mark = "none"), "tube_mark"))
  # this haplotype turns back, so its pale passes have arrowheads, dark ones
  heads <- ggplot2::layer_data(ggplot2::ggplot(tm) + geom_tubemap_direction(), 1)
  expect_setequal(unique(heads$fill), c("white", "#6b6b6b"))
  expect_equal(length(unique(heads$group[heads$fill != "white"])) >= 2, TRUE)
  # one that never turns back has none where it reads nothing
  plain <- tubemap_layout(read_gfa(stepless, region = "chr1:1-7000", fold = 500))
  expect_true(any(!plain$pieces$reads))
  expect_setequal(ggplot2::layer_data(ggplot2::ggplot(plain) + geom_tubemap_direction(), 1)$fill, "white")
  # the curves go over the veil, and every tube is still drawn
  drawn <- lapply(p$layers[c(1, 4)], function(l) l$data(ggplot2::fortify(tm)))
  expect_equal(sum(vapply(drawn, nrow, 0L)), sum(tm$shapes$part == "tubes"))
  expect_equal(unique(drawn[[1]]$shape), "rectangle")
  expect_equal(autoplot(tm, veil = 0.55)$layers[[2]]$aes_params$alpha, 0.55)
  # solid tubes have no pale one to explain
  expect_null(ggplot2::get_guide_data(autoplot(tm, veil = 0), "tube_mark"))
  # on a map ten times as wide the same tubes print too low for arrowheads
  wide <- tm
  wide$bounds$maxX <- wide$bounds$minX + 10 * diff(unlist(tm$bounds[c("minX", "maxX")]))
  low <- max(tm$pieces$ymax - tm$pieces$ymin) < smallest_headed(wide)
  expect_true(low)
  expect_equal(nrow(ggplot2::layer_data(ggplot2::ggplot(wide) + geom_tubemap_direction(), 1)), 0)
  # but zoomed in to the width of the first map they have the same arrowheads
  heads_of <- function(p) {
    layer <- which(vapply(p$layers, function(l) inherits(l$geom, "GeomPolygon") &&
                            identical(l$aes_params$alpha, 0.9), NA))
    ggplot2::layer_data(p, layer)
  }
  expect_equal(nrow(heads_of(autoplot(wide))), 0)
  view <- unlist(tm$bounds[c("minX", "maxX")], use.names = FALSE)
  expect_gt(nrow(heads_of(p)), 0)
  expect_equal(heads_of(autoplot(wide, xlim = view))[c("x", "y")], heads_of(p)[c("x", "y")])
  # rows of the caller's own draw too, with the key
  own <- ggplot2::ggplot(tm) + geom_tubemap_passes(data = tm$pieces[!tm$pieces$reads, ])
  expect_equal(nrow(ggplot2::layer_data(own, 1)), sum(!tm$pieces$reads))
})

test_that("a deletion's tube is one pale piece over the nodes it skips, and solid on those it reads", {
  tm <- tubemap_layout(read_gfa(stepless, region = "chr1:1-7000", fold = 500))
  id <- unique(tm$shapes$track_id[tm$shapes$name == "DEL#1#chr1"])
  d <- tm$pieces[tm$pieces$track_id == id, ]
  expect_named(d, c("panel", "track_id", "xmin", "xmax", "reads", "ymin", "ymax", "direction"))
  expect_true(all(d$xmax > d$xmin & d$ymax > d$ymin))
  pale <- d[!d$reads, ]
  expect_equal(nrow(pale), 1)
  deletion <- tm$branches[tm$branches$kind == "deletion" & tm$branches$deleted_bp == 4000, ]
  expect_lt(abs(mean(c(pale$xmin, pale$xmax)) - deletion$x), 20)
  solid <- d[d$reads, ]
  expect_true(all(solid$xmax <= pale$xmin | solid$xmin >= pale$xmax))
})

test_that("only a folded graph has tube pieces", {
  tm <- tubemap_layout(tubemap_example("example-6"))
  expect_null(tm$pieces)
  expect_equal(nrow(geom_tubemap_direction(data = tm)$data), 0)
  expect_equal(nrow(geom_tubemap_passes(data = tm)[[1]]$data), 0)
  expect_null(ggplot2::get_guide_data(autoplot(tm), "tube_mark"))
})

test_that("a folded graph's shapes name the variants each track takes", {
  tm <- tubemap_layout(read_gfa(stepless, region = "chr1:1-7000", fold = 500))
  alleles <- unique(tm$shapes[c("name", "allele")])
  expect_identical(alleles$allele[match(c("REF#0#chr1", "DEL#1#chr1", "INS#1#chr1", "SNP#1#chr1"), alleles$name)],
                   c("REF", "deletion 4 kb", "2 kb in place of 4 kb", "deletion 1 kb"))
})

test_that("a panel per sample splits a folded track into its haplotypes", {
  g <- read_gfa(stepless, region = "chr1:1-7000", fold = 500)
  g$tracks <- g$tracks[1:2]
  g$tracks[[2]] <- modifyList(g$tracks[[2]], list(name = "2 haplotypes", count = 2L,
                                                  haplotypes = c("DEL#1#chr1", "DUP#2#chr1")))
  g$branches <- g$branches[1, ]
  tm <- tubemap_layout(g, facet = "sample")
  shown <- unique(tm$shapes[tm$shapes$name != "REF#0#chr1", c("name", "allele", "panel")])
  expect_identical(shown$name, c("DEL#1#chr1", "DUP#2#chr1"))
  expect_identical(shown$allele, rep("deletion 4 kb", 2))
  expect_identical(shown$panel, 1:2)
})

test_that("every panel of a folded graph split by sample has its tube pieces", {
  tm <- tubemap_layout(read_gfa(stepless, region = "chr1:1-7000", fold = 500), facet = "sample")
  expect_setequal(unique(tm$pieces$panel), tm$panels$panel)
  expect_setequal(unique(tm$pieces$track_id), unique(tm$shapes$track_id))
  passes <- tm$pieces[!tm$pieces$reads, ]
  expect_setequal(unique(passes$track_id[passes$panel == 2]), 2)
})

test_that("a folded graph is refused bands, whose shares would count each track as one haplotype", {
  g <- read_gfa(stepless, region = "chr1:1-7000", fold = 500)
  expect_error(tubemap_layout(g, tubes = list(stat = "band")), "folded graph's tubes without `stat = \"band\"`")
})
