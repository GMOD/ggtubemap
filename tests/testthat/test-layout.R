golden <- function(name) {
  jsonlite::fromJSON(test_path("golden", paste0(name, ".json")), simplifyVector = FALSE)
}

placed_nodes <- function(g) {
  nodes <- Filter(function(n) !is.null(n$x), g$nodes)
  data.frame(
    name = vapply(nodes, `[[`, "", "name"),
    x = vapply(nodes, `[[`, 0, "x"),
    y = vapply(nodes, `[[`, 0, "y"),
    pixel_width = vapply(nodes, `[[`, 0, "pixelWidth")
  )
}

expect_nodes_match <- function(tm, g) {
  want <- placed_nodes(g)
  got <- tm$nodes[match(want$name, tm$nodes$name), ]
  expect_equal(got$x, want$x, tolerance = 1e-9)
  expect_equal(got$y, want$y, tolerance = 1e-9)
  expect_equal(got$pixel_width, want$pixel_width)
}

# The corner of every rectangle the layout drew, as golden and tubemap each
# record it, the tubemap's being one past the inclusive end core reports
rectangle_corners <- function(rects) {
  sort(paste(round(rects$x, 6), round(rects$y, 6)))
}

test_that("V8 reproduces core's golden layout of example-6", {
  g <- golden("example-6.default")
  tm <- tubemap_layout(tubemap_example("example-6"))
  expect_equal(unlist(tm$bounds), unlist(g$bounds), tolerance = 1e-9)
  expect_nodes_match(tm, g)

  rects <- tm$shapes[tm$shapes$shape == "rectangle", ]
  starts <- rects[!duplicated(rects$group), ]
  want <- data.frame(
    x = vapply(g$rectangles, `[[`, 0, "xStart"),
    y = vapply(g$rectangles, `[[`, 0, "yStart")
  )
  expect_equal(rectangle_corners(starts), rectangle_corners(want))
})

test_that("compressed widths and reads match core's golden brca1", {
  g <- golden("brca1.compressed")
  tm <- tubemap_layout(tubemap_example("brca1"), nodes = list(encoding = list(width = list(scale = list(type = "log")))))
  expect_equal(unlist(tm$bounds), unlist(g$bounds), tolerance = 1e-9)
  expect_nodes_match(tm, g)
})

test_that("an inversion draws one turn per golden turn", {
  g <- golden("example-2.default")
  tm <- tubemap_layout(jsonlite::fromJSON(test_path("golden", "example-2.input.json"),
                                          simplifyVector = FALSE))
  expect_nodes_match(tm, g)
  turns <- tm$shapes[tm$shapes$shape == "turn", ]
  expect_equal(length(unique(turns$group)), length(g$turns))
})

test_that("facets stack where core's golden puts them, each labelled", {
  g <- golden("example-6.facet-sample")
  graph <- tubemap_example("example-6")
  # as core's golden test splits them
  graph$reads <- Map(function(r, i) {
    r$sample_name <- if (i < 3) "S1" else "S2"
    r
  }, graph$reads, seq_along(graph$reads) - 1)
  tm <- tubemap_layout(graph, facet = "sample_name")
  expect_equal(unlist(tm$bounds), unlist(g$bounds), tolerance = 1e-9)
  expect_equal(tm$panels$offset_y, vapply(g$panels, `[[`, 0, "offsetY"))
  expect_equal(tm$panels$label, c("Sample S1 · 3 reads", "Sample S2 · 2 reads"))
})

test_that("a path through one node stays a path", {
  graph <- list(
    nodes = data.frame(name = c("1", "2"), seq = c("ACGT", "TT")),
    tracks = list(
      list(name = "ref", sequence = c("1", "2")),
      list(name = "short", sequence = "1")
    )
  )
  tm <- tubemap_layout(graph)
  expect_setequal(as.character(tm$shapes$name), c("ref", "short"))
  expect_equal(levels(tm$shapes$haplotype), c("ref", "short"))
})

test_that("reads without ids number on past the haplotypes", {
  graph <- tubemap_example("example-6")
  strip_id <- function(t) {
    t$id <- NULL
    t
  }
  graph$tracks <- lapply(graph$tracks, strip_id)
  graph$reads <- lapply(graph$reads, strip_id)
  tm <- tubemap_layout(graph)
  expect_equal(sum(tm$tracks$type == "haplotype"), length(graph$tracks))
  expect_equal(sum(tm$tracks$type == "read"), length(graph$reads))
  haplotypes <- tm$shapes[tm$shapes$type == "haplotype", ]
  expect_false(anyNA(haplotypes$haplotype))
})

test_that("tracks may come as a data frame with a list column", {
  graph <- list(
    nodes = data.frame(name = c("1", "2", "3"), seq = c("ACGT", "A", "G")),
    tracks = data.frame(name = c("ref", "alt"))
  )
  graph$tracks$sequence <- list(c("1", "2"), c("1", "3"))
  tm <- tubemap_layout(graph)
  expect_equal(sum(tm$tracks$type == "haplotype"), 2)
})

test_that("bases sit one per base across each node", {
  tm <- tubemap_layout(tubemap_example("example-6"))
  node <- tm$nodes[which.max(tm$nodes$sequence_length), ]
  bases <- tm$bases[tm$bases$node == node$name, ]
  expect_equal(paste(bases$base, collapse = ""), node$seq)
  expect_true(all(diff(bases$x) > 0))
  expect_true(min(bases$x) > node$left && max(bases$x) < node$right)
})

test_that("a node merged from runs with and without sequence prints no bases", {
  graph <- list(
    nodes = data.frame(name = c("a", "b"), seq = c("AC", NA), sequence_length = c(NA, 3)),
    tracks = list(list(name = "ref", sequence = c("a", "b")))
  )
  tm <- tubemap_layout(graph)
  expect_equal(tm$nodes$sequence_length, 5)
  expect_equal(nrow(tm$bases), 0)
})

test_that("mismatches keep their read's columns when there are none", {
  tm <- tubemap_layout(tubemap_example("example-6"), reads = list(show = FALSE))
  expect_equal(nrow(tm$mismatches), 0)
  expect_true(all(c("name", "strand", "mapping_quality") %in% names(tm$mismatches)))
})

test_that("read mismatches carry their read", {
  tm <- tubemap_layout(tubemap_example("brca1"))
  mm <- tm$mismatches
  expect_gt(nrow(mm), 0)
  expect_true(all(mm$read_id %in% tm$tracks$id[tm$tracks$type == "read"]))
  expect_true(all(mm$x_end >= mm$x))
})

test_that("a read follows the one haplotype that holds all its nodes", {
  graph <- list(
    nodes = data.frame(name = as.character(1:4), seq = c("AAAA", "C", "G", "TTTT")),
    tracks = list(list(name = "a", sequence = c("1", "2", "4")),
                  list(name = "b", sequence = c("1", "3", "4")))
  )
  reads <- list(list(sequence = c("1", "2"), name = "on a"),
                list(sequence = c("-4", "-3"), name = "on b"),
                list(sequence = "1", name = "on both"))
  tm <- tubemap_layout(graph, reads = list(data = reads))
  on_reads <- tm$shapes[tm$shapes$part == "reads", ]
  expect_equal(on_reads$name, vapply(reads, `[[`, "", "name")[on_reads$read])
  follows <- tapply(as.character(on_reads$follows), on_reads$name, unique)
  expect_equal(follows[["on a"]], "a")
  expect_equal(follows[["on b"]], "b")
  expect_true(is.na(follows[["on both"]]))
  expect_equal(levels(tm$shapes$follows), c("a", "b"))
  expect_true(all(is.na(tm$shapes$read[tm$shapes$part == "tubes"])))
})

test_that("a read follows a haplotype only along its edges, either way round", {
  graph <- list(
    nodes = data.frame(name = as.character(1:4), seq = c("AAAA", "C", "G", "TTTT")),
    tracks = list(list(name = "a", sequence = c("1", "2", "3")),
                  list(name = "b", sequence = c("1", "4")))
  )
  reads <- list(list(sequence = c("1", "3"), name = "skips 2"),
                list(sequence = c("-3", "-2"), name = "a backwards"))
  follows <- read_follows(normalize_tracks(graph$tracks, "haplotype"), c("a", "b"),
                          normalize_tracks(reads, "read"))
  expect_equal(follows, c(NA, "a"))
})

test_that("hprc-chrM's reads follow only their own sample's haplotype", {
  graph <- tubemap_example("hprc-chrM")
  haplotype_names <- vapply(graph$tracks, `[[`, "", "name")
  graph$tracks <- graph$tracks[haplotype_names == "GRCh38#0#chrM" |
                                 grepl("^(HG00438|HG00735|HG02886)#", haplotype_names)]
  tm <- tubemap_layout(graph, facet = "sample_name")
  on_reads <- tm$shapes[tm$shapes$part == "reads" & !is.na(tm$shapes$follows), ]
  expect_equal(length(unique(on_reads$read)), 51)
  expect_true(all(startsWith(as.character(on_reads$follows), paste0(on_reads$sample_name, "#"))))
})

test_that("hla-a's reads carry far fewer mismatches on the graph than on GRCh38", {
  graph <- tubemap_layout(tubemap_example("hla-a"))
  grch38 <- tubemap_layout(tubemap_example("hla-a-grch38"))
  expect_equal(length(tubemap_example("hla-a-grch38")$reads), 79)
  expect_equal(nrow(graph$mismatches), 6)
  expect_equal(nrow(grch38$mismatches), 361)
  expect_equal(length(unique(grch38$mismatches$read)), 60)
})

test_that("follows names a haplotype when the tubes are banded", {
  tm <- tubemap_layout(tubemap_example("hla-a"), tubes = list(stat = "band"))
  followed <- unique(as.character(tm$shapes$follows[tm$shapes$part == "reads"]))
  expect_setequal(followed, c("CHM13#0#chr6", "HG00408#1#CM085956.1", NA))
})

test_that("hla-a's reads follow CHM13 or HG00408#1, never GRCh38", {
  tm <- tubemap_layout(tubemap_example("hla-a"))
  on_reads <- tm$shapes[tm$shapes$part == "reads", ]
  follows <- tapply(as.character(on_reads$follows), on_reads$read, unique)
  expect_equal(c(table(follows)), c("CHM13#0#chr6" = 26, "HG00408#1#CM085956.1" = 27))
  expect_equal(sum(is.na(follows)), 26)
  expect_true(all(tm$mismatches$name == tm$tracks$name[match(tm$mismatches$read_id, tm$tracks$id)]))
  expect_true(all(!is.na(tm$mismatches$read)))
})

test_that("nothing to draw is an error", {
  graph <- list(nodes = data.frame(name = "1", seq = "A"), tracks = list())
  expect_error(tubemap_layout(graph), "No visible track")
})

expect_golden_layout <- function(tm, g) {
  expect_equal(unlist(tm$bounds), unlist(g$bounds), tolerance = 1e-9)
  expect_nodes_match(tm, g)
  expect_setequal(tm$tracks$width, vapply(g$tracks, `[[`, 0, "width"))
}

test_that("haplotype bands match core's golden, and are tubes with a share", {
  graph <- jsonlite::fromJSON(test_path("golden", "example-2.input.json"),
                              simplifyVector = FALSE)
  tm <- tubemap_layout(graph, tubes = list(stat = "band"))
  g <- golden("example-2.coarsened")
  expect_golden_layout(tm, g)
  bands <- tm$tracks[!is.na(tm$tracks$share), ]
  expect_equal(nrow(bands), length(g$bands))
  expect_true(all(bands$part == "tubes"))
  expect_true(all(bands$type == "haplotype"))
  expect_true(all(is.na(tm$shapes$haplotype[!is.na(tm$shapes$share)])))
  expect_equal(levels(tm$shapes$haplotype), graph$tracks[[1]]$name)
  expect_true(all(bands$share > 0 & bands$share <= 1))
  expect_true(any(bands$strand == "-"))
  expect_length(geom_tubemap_bands(data = tm)$data$group, sum(tm$shapes$part == "tubes" & !is.na(tm$shapes$share)))
  expect_false(any(!is.na(geom_tubemap_reads(data = tm)$data$share)))
})

test_that("unstranded bands match core's golden and carry no strand", {
  graph <- jsonlite::fromJSON(test_path("golden", "example-2.input.json"),
                              simplifyVector = FALSE)
  tm <- tubemap_layout(graph, transform = c("merge", "unstrand"),
                       tubes = list(stat = "band"))
  expect_golden_layout(tm, golden("example-2.coarsened-ignore-strand"))
  expect_true(all(is.na(tm$tracks$strand[!is.na(tm$tracks$share)])))
})

test_that("read bands match core's golden and stay reads", {
  tm <- tubemap_layout(tubemap_example("brca1"), reads = list(stat = "band"))
  g <- golden("brca1.coarsened")
  expect_golden_layout(tm, g)
  reads <- tm$tracks[tm$tracks$type == "read", ]
  expect_true(all(reads$part == "reads"))
  expect_true(all(is.na(reads$share)))
  expect_equal(nrow(reads), length(g$bands))
})

test_that("a read filter matches core's golden", {
  tm <- tubemap_layout(tubemap_example("brca1"),
                       reads = list(filter = list(field = "mapping_quality", gte = 500)))
  g <- golden("brca1.mapq-500")
  expect_golden_layout(tm, g)
  expect_true(all(tm$tracks$mapping_quality[tm$tracks$type == "read"] >= 500))
  expect_equal(sum(tm$tracks$type == "read"),
               sum(vapply(g$tracks, `[[`, "", "type") == "read"))
})

test_that("a tube's width is a value, or its count on a log or linear scale", {
  graph <- list(
    nodes = data.frame(name = c("1", "2", "3", "4"), seq = c("ACGT", "A", "G", "TTGCA")),
    tracks = list(
      list(name = "ref", sequence = c("1", "2", "4"), count = 1),
      list(name = "alt", sequence = c("1", "3", "4"), count = 6)
    )
  )
  widths <- function(...) {
    tracks <- tubemap_layout(graph, ...)$tracks
    tracks$width[match(c("ref", "alt"), tracks$name)]
  }
  expect_equal(widths(), c(round((log(1) + 1) * 4), round((log(6) + 1) * 4)))
  expect_equal(widths(tubes = list(encoding = list(strokeWidth = list(value = 6)))), c(6, 6))
  expect_equal(
    widths(tubes = list(encoding = list(strokeWidth = list(
      field = "count", scale = list(type = "linear", domain = c(0, 1), range = c(0, 4))
    )))),
    c(4, 24)
  )
  expect_equal(
    widths(tubes = list(encoding = list(strokeWidth = list(
      scale = list(type = "linear", domain = c(0, 1), range = c(0, 4))
    )))),
    c(4, 24)
  )
  graph$tracks <- lapply(graph$tracks, function(t) {
    t$count <- NULL
    t
  })
  expect_equal(
    widths(tubes = list(encoding = list(strokeWidth = list(scale = list(invalid = 9))))),
    c(9, 9)
  )
})

test_that("a key or step the grammar lacks fails rather than being dropped", {
  example <- tubemap_example("example-6")
  expect_error(tubemap_layout(example, tubes = list(stats = "band")), 
               "`tubes$stats` is no key here: `tubes` takes stat, encoding", fixed = TRUE)
  expect_error(tubemap_layout(example, tubes = list(stat = "bands")), "`tubes$stat` takes one of", fixed = TRUE)
  expect_error(tubemap_layout(example, tubes = "band"), "`tubes` takes a named list", fixed = TRUE)
  expect_error(tubemap_layout(example, nodes = list(encoding = list(widht = list(value = 84)))),
               "`nodes$encoding$widht` is no key here: `nodes$encoding` takes width", fixed = TRUE)
  expect_error(tubemap_layout(example, nodes = list(encoding = list(width = list(values = 84)))),
               "`nodes$encoding$width$values` is no key here", fixed = TRUE)
  expect_error(tubemap_layout(example, nodes = list(encoding = list(width = list(scale = list(domain = c(0, 100)))))),
               "scale$domain` is no key here: a log or identity scale takes type", fixed = TRUE)
  expect_error(tubemap_layout(example, tubes = list(encoding = list(strokeWidth = list(scale = list(range = c(0, 4)))))),
               "scale$range` is no key here: a log scale takes type, invalid", fixed = TRUE)
  expect_error(tubemap_layout(example, tubes = list(encoding = list(stroke_width = list(value = 6)))),
               "`tubes$encoding$stroke_width` is no key here", fixed = TRUE)
  expect_error(tubemap_layout(example, reads = list(filter = list(field = "mapq", gte = 20))),
               "`reads$filter[[1]]$field` takes one of", fixed = TRUE)
  expect_error(tubemap_layout(example, reads = list(filter = list(field = "mapping_quality", above = 20))),
               "`reads$filter[[1]]$above` is no key here", fixed = TRUE)
  expect_error(tubemap_layout(example, reads = list(colour = "red")),
               "`reads$colour` is no key here: `reads` takes data, show, stat, filter", fixed = TRUE)
  expect_error(tubemap_layout(example, transform = list(list(types = "unstrand"))),
               "`transform[[1]]$types` is no key here: `transform[[1]]` takes type", fixed = TRUE)
  expect_error(tubemap_layout(example, reads = example$reads[1:3]), "reads = list(data = )", fixed = TRUE)
  expect_error(tubemap_layout(example, transform = "fold"), "read_gfa(fold = )", fixed = TRUE)
  expect_error(tubemap_layout(example, transform = "ignore_strand"), "`transform[[1]]$type` takes one of", fixed = TRUE)
  expect_error(tubemap_layout(example, transform = c("unstrand", "merge")), "`transform[[2]]` runs once, in the order merge, unstrand", fixed = TRUE)
  expect_error(tubemap_layout(example, transform = c("merge", "merge")), "`transform[[2]]` runs once", fixed = TRUE)
  expect_error(tubemap_layout(example, facet = "haplotype_sample"))
})

test_that("unset, the transform merges nothing; the R default states merge", {
  example <- tubemap_example("example-6")
  merged <- tubemap_layout(example)
  unmerged <- tubemap_layout(example, transform = NULL)
  expect_equal(merged$spec$transform, list(list(type = "merge")))
  expect_gt(length(unique(unmerged$nodes$name)), length(unique(merged$nodes$name)))
})

test_that("printing counts haplotype bands as bands, not reads", {
  graph <- jsonlite::fromJSON(test_path("golden", "example-2.input.json"),
                              simplifyVector = FALSE)
  out <- capture.output(print(tubemap_layout(graph, tubes = list(stat = "band"),
                                             reads = list(show = FALSE))))
  expect_match(out, " 1 haplotypes, 0 reads, [0-9]+ bands ")
})

test_that("a track's count of identical haplotypes is its count, in and out", {
  brca1 <- tubemap_example("brca1")
  expect_false(any(vapply(brca1$tracks, function(t) "freq" %in% names(t), NA)))
  expect_true(any(vapply(brca1$tracks, function(t) "count" %in% names(t), NA)))
  tm <- tubemap_layout(brca1)
  expect_true("count" %in% names(tm$tracks))
  expect_true("count" %in% names(tm$shapes))
  expect_false("freq" %in% c(names(tm$tracks), names(tm$shapes)))
})

test_that("a track still given as frequency or freq is refused, naming count", {
  for (stale in c("frequency", "freq")) {
    graph <- tubemap_example("brca1")
    graph$tracks[[1]][[stale]] <- 1
    expect_error(tubemap_layout(graph), sprintf("`count`, not `%s`", stale), fixed = TRUE)
  }
})

test_that("R states a base per character by default, and an unset width is the grammar's log", {
  example <- tubemap_example("example-6")
  identity <- tubemap_layout(example)
  expect_equal(identity$spec$nodes$encoding$width$scale$type, "identity")
  expect_true(ggtubemap:::by_base(identity$spec))
  unset <- tubemap_layout(example, nodes = NULL)
  logged <- tubemap_layout(example, nodes = list(encoding = list(width = list(scale = list(type = "log")))))
  expect_equal(unset$nodes$pixel_width, logged$nodes$pixel_width)
  expect_false(ggtubemap:::by_base(unset$spec))
})

test_that("a member the spec leaves NULL is dropped at every level, as at the top", {
  example <- tubemap_example("example-6")
  tm <- tubemap_layout(example, tubes = list(stat = NULL))
  expect_equal(tm$spec$tubes, structure(list(), names = character()))
  expect_equal(
    nrow(tubemap_layout(example, tubes = list(stat = NULL, encoding = list(strokeWidth = list(value = 6))))$tracks),
    nrow(tubemap_layout(example, tubes = list(encoding = list(strokeWidth = list(value = 6))))$tracks)
  )
})

test_that("a size below 0, or a domain the scale does not take, is refused by its path in R", {
  example <- tubemap_example("example-6")
  expect_error(tubemap_layout(example, nodes = list(encoding = list(width = list(value = -1)))),
               "`nodes$encoding$width$value` takes a number of 0 or more", fixed = TRUE)
  expect_error(tubemap_layout(example, tubes = list(encoding = list(strokeWidth = list(value = -6)))),
               "`tubes$encoding$strokeWidth$value` takes a number of 0 or more", fixed = TRUE)
  expect_error(
    tubemap_layout(example, tubes = list(encoding = list(strokeWidth = list(
      field = "count", scale = list(type = "log", invalid = -1)
    )))),
    "`tubes$encoding$strokeWidth$scale$invalid` takes a number of 0 or more", fixed = TRUE
  )
  expect_error(
    tubemap_layout(example, nodes = list(encoding = list(width = list(
      scale = list(type = "log", domain = c(0, 100), range = c(0, 8))
    )))),
    "`nodes$encoding$width$scale$domain` is no key here", fixed = TRUE
  )
})

test_that("a linear node width with no ends is 100 bases a character", {
  example <- tubemap_example("example-6")
  bare <- tubemap_layout(example, nodes = list(encoding = list(width = list(scale = list(type = "linear")))))
  stated <- tubemap_layout(example, nodes = list(encoding = list(width = list(
    scale = list(type = "linear", domain = c(0, 100), range = c(0, 8.401))
  ))))
  expect_equal(bare$nodes, stated$nodes)
})

test_that("a width that names its field is linear with no scale type, in R as in the layout", {
  example <- tubemap_example("example-6")
  laid_out <- function(width) {
    tubemap_layout(example, nodes = list(encoding = list(width = width)))$nodes
  }
  ends <- list(domain = c(0, 10), range = c(0, 8))
  expect_equal(laid_out(list(field = "length")), laid_out(list(scale = list(type = "linear"))))
  expect_equal(laid_out(list(field = "length", scale = ends)),
               laid_out(list(scale = c(type = "linear", ends))))
  expect_error(tubemap_layout(example, tubes = list(encoding = list(strokeWidth = list(
    field = "count", scale = list(invalid = 9)
  )))), "scale$invalid` is no key here: a linear scale takes type, domain, range", fixed = TRUE)
  # the message's own text is not a path, and keeps its dots
  expect_error(tubemap_layout(example, tubes = list(encoding = list(strokeWidth = list(
    field = "frequency"
  )))), "count since 6.0", fixed = TRUE)
})

test_that("a read filter takes bounds, a strand and a read group", {
  graph <- tubemap_example("brca1")
  graph$reads <- Map(function(read, i) {
    read$read_group <- c("a", "b")[i %% 2 + 1]
    read
  }, graph$reads, seq_along(graph$reads))
  reads_of <- function(filter) {
    tm <- tubemap_layout(graph, reads = list(filter = filter))
    tm$tracks[tm$tracks$type == "read", ]
  }
  all_reads <- reads_of(NULL)
  upper <- reads_of(list(field = "mapping_quality", lte = 100))
  expect_true(all(upper$mapping_quality <= 100))
  expect_lt(nrow(upper), nrow(all_reads))
  window <- reads_of(list(list(field = "mapping_quality", gt = 100), list(field = "mapping_quality", lt = 500)))
  expect_true(all(window$mapping_quality > 100 & window$mapping_quality < 500))
  forward <- reads_of(list(field = "is_reverse", equal = FALSE))
  reverse <- reads_of(list(field = "is_reverse", equal = TRUE))
  expect_gt(nrow(reverse), 0)
  expect_true(all(reverse$strand == "-"))
  expect_equal(nrow(forward) + nrow(reverse), nrow(all_reads))
  group <- reads_of(list(field = "read_group", oneOf = "a"))
  expect_gt(nrow(group), 0)
  expect_true(all(group$read_group == "a"))
  expect_equal(nrow(reads_of(list(field = "read_group", oneOf = c("a", "b")))), nrow(all_reads))
  expect_equal(nrow(reads_of(list(field = "read_group", noneOf = "a"))), nrow(all_reads) - nrow(group))
  expect_equal(nrow(reads_of(list(field = "score", gte = 0))), nrow(all_reads))
})

test_that("a read filter the layout refuses is refused by its path in R", {
  example <- tubemap_example("example-6")
  refused <- function(filter, message) {
    expect_error(tubemap_layout(example, reads = list(filter = filter)), message, fixed = TRUE)
  }
  refused(list(field = "mapping_quality"), "`reads$filter[[1]]` takes one or more of gte, gt, lte, lt")
  refused(list(field = "mapping_quality", equal = 5), "`reads$filter[[1]]$equal` is no key here: a predicate on a number")
  refused(list(field = "mapping_quality", gte = "20"), "`reads$filter[[1]]$gte` takes a number")
  refused(list(field = "mapping_quality", gte = NA), "`reads$filter[[1]]$gte` takes a number")
  refused(list(list(field = "score", gte = 1), list(field = "score", gte = "1")), "`reads$filter[[2]]$gte` takes a number")
  refused(list(field = "read_group", gte = 5), "`reads$filter[[1]]` takes one of equal, oneOf, noneOf")
  refused(list(field = "read_group", equal = "a", oneOf = "b"), "`reads$filter[[1]]` takes one of equal, oneOf, noneOf")
  refused(list(field = "is_reverse", equal = "yes"), "`reads$filter[[1]]$equal` takes true or false")
  refused(list(field = "name", oneOf = 3), "`reads$filter[[1]]$oneOf[[1]]` takes a string, not 3")
  refused(list(gte = 3), "`reads$filter[[1]]$field` is required")
  refused("name", "`reads$filter[[1]]` takes a named list")
  for (key in c("oneOf", "noneOf")) {
    refused(stats::setNames(list("read_group", NULL), c("field", key)),
            "`reads$filter[[1]]` takes one of equal, oneOf, noneOf")
  }
})

# ref a-r-b and alt a-p-H-q-b, with H 45,000 bp known by its length alone
with_hollow_stretch <- function() {
  list(
    abridged = structure(
      data.frame(walk = "alt", haplotype = "alt", bp = 45000, status = "loadable"),
      haplotypes = 1
    ),
    nodes = data.frame(
      name = c("a", "r", "b", "p", "H", "q"),
      sequence_length = c(10, 8, 12, 5, 45000, 7),
      abridged = c(FALSE, FALSE, FALSE, FALSE, TRUE, FALSE)
    ),
    tracks = list(
      list(name = "ref", sequence = c("a", "r", "b"), index_of_first_base = 0),
      list(name = "alt", sequence = c("a", "p", "H", "q", "b"), index_of_first_base = 0)
    )
  )
}

test_that("a length-only node keeps its length and label under merge", {
  for (width in list(list(scale = list(type = "identity")), list(value = 84))) {
    nodes <- tubemap_layout(with_hollow_stretch(), nodes = list(encoding = list(width = width)))$nodes
    hollow <- nodes[nodes$abridged, ]
    expect_equal(hollow$name, "H")
    expect_equal(hollow$sequence_length, 45000)
    expect_match(hollow$label, "45")
    expect_setequal(nodes$name, c("a", "r", "b", "p", "H", "q"))
  }
})

test_that("the ruler counts a length-only node's own length under a width that is not log", {
  graph <- with_hollow_stretch()
  graph$tracks <- rev(graph$tracks)
  tm <- tubemap_layout(graph)
  expect_equal(tm$ruler$start, c(1, 11, 16, 45016, 45023))
  expect_equal(tm$ruler$length, c(10, 5, 45000, 7, 12))
})
