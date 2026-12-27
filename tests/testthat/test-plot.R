built_layers <- function(p) {
  unname(vapply(p$layers, function(l) class(l$geom)[1], ""))
}

test_that("autoplot draws tubes, then nodes, then text", {
  tm <- tubemap_layout(tubemap_example("brca1"))
  p <- autoplot(tm)
  expect_s3_class(p, "ggplot")
  geoms <- built_layers(p)
  expect_equal(geoms[1:3], c("GeomTubemapTube", "GeomTubemapTube", "GeomTubemapOutline"))
  expect_true("GeomTubemapText" %in% geoms)
  expect_true("GeomRect" %in% geoms || all(tm$mismatches$type != "deletion"))
  expect_no_error(ggplot_build(p))
})

test_that("compressed widths leave the sequence out", {
  tm <- tubemap_layout(tubemap_example("micb-kir3dl1"), nodes = list(encoding = list(width = list(scale = list(type = "log")))))
  expect_length(autoplot(tm, sequence = TRUE, mismatches = FALSE)$layers,
                length(autoplot(tm)$layers) + 1)
})

test_that("a haplotypes mapping replaces the fill and its scale", {
  tm <- tubemap_layout(tubemap_example("micb-kir3dl1"), nodes = list(encoding = list(width = list(scale = list(type = "log")))))
  tm$shapes$phase <- sub("^[^#]+#([^#]+)#.*", "\\1", tm$shapes$name)
  p <- autoplot(tm, tubes = aes(fill = phase))
  fills <- unique(ggplot_build(p)$data[[1]]$fill)
  expect_length(fills, length(unique(tm$shapes$phase[tm$shapes$type == "haplotype"])))
})

test_that("a reads fill takes the scale and the haplotypes keep their colours", {
  tm <- tubemap_layout(tubemap_example("brca1"))
  data <- ggplot_build(autoplot(tm, reads = aes(fill = mapping_quality)))$data
  expect_equal(unique(data[[1]]$fill), "grey15")
  expect_gt(length(unique(data[[2]]$fill)), 1)
})

test_that("reads filled by follows share the tubes' scale without one added", {
  tm <- tubemap_layout(tubemap_example("hla-a"))
  built <- ggplot_build(autoplot(tm, reads = aes(fill = follows)))
  tubes <- tm$shapes[tm$shapes$part == "tubes", ]
  reads <- tm$shapes[tm$shapes$part == "reads", ]
  tube_fill <- tapply(built$data[[1]]$fill, as.character(tubes$haplotype), unique)
  read_fill <- tapply(built$data[[2]]$fill, ifelse(is.na(reads$follows), "none", as.character(reads$follows)), unique)
  expect_equal(read_fill[["CHM13#0#chr6"]], tube_fill[["CHM13#0#chr6"]])
  expect_equal(read_fill[["HG00408#1#CM085956.1"]], tube_fill[["HG00408#1#CM085956.1"]])
  expect_equal(read_fill[["none"]], "grey80")
  red <- ggplot_build(autoplot(tm, reads = aes(fill = follows)) +
                        scale_fill_tubemap(reference = "red")) |> suppressMessages()
  expect_equal(unique(red$data[[1]]$fill[tubes$haplotype == "GRCh38#0#chr6"]), "red")
})

test_that("autoplot refuses an argument it does not take", {
  tm <- tubemap_layout(tubemap_example("example-6"))
  expect_error(autoplot(tm, rulers = FALSE), "takes no `rulers`")
})

test_that("scale_fill_tubemap takes unnamed labels in order, and NULL for none", {
  levels <- c("GRCh38#0#chr6", "CHM13#0#chr6")
  scale <- scale_fill_tubemap(labels = c("reference", "telomere to telomere"))
  scale$train(factor(levels, levels))
  expect_equal(scale$get_labels(), c("reference", "telomere to telomere"))
  none <- scale_fill_tubemap(labels = NULL)
  none$train(factor(levels, levels))
  expect_null(none$get_labels())
})

test_that("scale_fill_tubemap relabels haplotypes named whole, by sample#haplotype or by sample", {
  scale <- scale_fill_tubemap(name = NULL, labels = c(GRCh38 = "reference", "HG002#1" = "one",
                                                     "HG002#2#chr6" = "two"))
  expect_null(scale$name)
  expect_equal(scale$labels(c("GRCh38#0#chr6", "HG002#1#chr6", "HG002#2#chr6", "HG00099#1#X", NA)),
               c("reference", "one", "two", "HG00099#1#X", "no one haplotype"))
})

test_that("scale_fill_tubemap takes its own labels and drop", {
  scale <- scale_fill_tubemap(labels = function(x) sub("#.*", "", x), drop = TRUE)
  expect_true(scale$drop)
  expect_equal(scale$labels("CHM13#0#chr6"), "CHM13")
})

test_that("forward reads draw in reds and reverse reads in blues, shaded by read", {
  tm <- tubemap_layout(tubemap_example("brca1"))
  reads <- ggplot_build(autoplot(tm))$data[[2]]
  rgb <- col2rgb(unclass(reads$fill))
  track <- tm$shapes$track_id[tm$shapes$type == "read"]
  expect_length(track, nrow(reads))
  reverse <- tm$tracks$is_reverse[match(track, tm$tracks$id)] %in% TRUE
  expect_true(any(reverse) && !all(reverse))
  expect_true(all(rgb["red", !reverse] > rgb["blue", !reverse]))
  expect_true(all(rgb["blue", reverse] > rgb["red", reverse]))
  expect_gt(length(unique(reads$fill[!reverse])), 1)
  expect_gt(length(unique(reads$fill[reverse])), 1)
})

test_that("haplotype bands draw as their own layer, oranges forward and purples reverse", {
  graph <- jsonlite::fromJSON(test_path("golden", "example-2.input.json"),
                              simplifyVector = FALSE)
  tm <- tubemap_layout(graph, tubes = list(stat = "band"))
  bands <- ggplot_build(autoplot(tm))$data[[2]]
  shapes <- tm$shapes[tm$shapes$part == "tubes" & !is.na(tm$shapes$share), ]
  expect_equal(nrow(bands), nrow(shapes))
  rgb <- col2rgb(unclass(bands$fill))
  reverse <- shapes$strand %in% "-"
  expect_true(any(reverse) && !all(reverse))
  expect_true(all(rgb["red", !reverse] > rgb["blue", !reverse]))
  expect_true(all(rgb["blue", reverse] > rgb["green", reverse]))
  expect_equal(length(built_layers(autoplot(tubemap_layout(graph)))),
               length(built_layers(autoplot(tm))) - 1)
})

test_that("opaque tubes get a seam stroke in their fill, translucent ones none", {
  tm <- tubemap_layout(tubemap_example("brca1"))
  reads <- tm$shapes$track_type == "read"
  tm$shapes$mapping_quality[reads] <- ifelse(tm$shapes$track_id[reads] %% 2 == 0, 10, 60)
  data <- ggplot_build(autoplot(tm))$data
  haplotypes <- data[[1]]
  expect_equal(haplotypes$colour, haplotypes$fill)
  reads <- data[[2]]
  translucent <- reads$alpha < 1
  expect_true(any(translucent) && !all(translucent))
  expect_true(all(is.na(reads$colour[translucent])))
  expect_equal(reads$colour[!translucent], unclass(reads$fill[!translucent]))
})

test_that("the ruler ticks round positions on the bases that print them", {
  tm <- tubemap_layout(tubemap_example("brca1"))
  axis <- function(...) {
    x <- ggplot_build(autoplot(tm, ...))$layout$panel_params[[1]]$x
    keep <- !is.na(x$breaks)
    list(breaks = x$breaks[keep], labels = trimws(x$get_labels()[keep]),
         position = x$position)
  }
  full <- axis()
  expect_equal(full$position, "top")
  expect_equal(full$labels[1:3], c("20", "40", "60"))
  expect_equal(full$breaks[1:3], tm$bases$x[c(20, 40, 60)])
  expect_true(all(diff(full$breaks) >= 80))

  zoomed <- axis(xlim = c(250, 900))
  expect_true(all(zoomed$breaks >= 250 & zoomed$breaks <= 900))
  expect_equal(zoomed$labels, full$labels[match(zoomed$breaks, full$breaks)])
})

test_that("compressed nodes each get a ruler tick where they have room", {
  tm <- tubemap_layout(tubemap_example("hprc-chrM"), nodes = list(encoding = list(width = list(scale = list(type = "log")))))
  x <- ggplot_build(autoplot(tm))$layout$panel_params[[1]]$x
  breaks <- x$breaks[!is.na(x$breaks)]
  expect_gt(length(breaks), 20)
  expect_true(all(diff(breaks) >= 80))
  expect_true(all(trimws(x$get_labels()[!is.na(x$breaks)]) %in%
                    format(c(tm$ruler$start, seq(200, 400, 100)), trim = TRUE)))
})

test_that("a map drawn to a linear scale has ticks at round positions", {
  linear <- function(bp_a_px) {
    list(encoding = list(width = list(scale = list(type = "linear", domain = c(0, bp_a_px), range = c(0, 1)))))
  }
  ticks <- function(tm, ...) {
    x <- ggplot_build(autoplot(tm, ...))$layout$panel_params[[1]]$x
    as.numeric(gsub("[ ,]", "", x$get_labels()[!is.na(x$breaks)]))
  }
  graph <- list(
    nodes = data.frame(name = c("a", "b", "c"), sequence_length = c(1234567, 40000, 3000000)),
    tracks = list(list(name = "ref", sequence = c("a", "b", "c"), index_of_first_base = 28998646))
  )
  tm <- tubemap_layout(graph, transform = NULL, nodes = linear(3000))
  expect_equal(ticks(tm), seq(29e6, 33e6, 5e5))
  # zoomed in, the ticks are as many for the part in view
  view <- tubemap_x(tm, c(31e6, 31.5e6))
  expect_true(all(ticks(tm, xlim = view) %in% seq(31e6, 31.5e6, 1e5)))
  expect_gt(length(ticks(tm, xlim = view)), 2)
})

test_that("a ruler's round interval is 1, 2 or 5 times a power of ten", {
  ruler <- data.frame(left = 0, right = 100, length = 1000)
  expect_equal(vapply(c(1, 1.5, 3, 7, 10, 40), function(px) round_interval(ruler, px), 0),
               c(10, 20, 50, 100, 100, 500))
  # nodes drawn no pixels wide leave one tick for all of them
  expect_equal(round_interval(data.frame(left = 5, right = 5, length = 700), 80), 1000)
})

test_that("a layout without coordinates draws no ruler", {
  tm <- tubemap_layout(tubemap_example("example-6"))
  expect_equal(nrow(tm$ruler), 0)
  expect_null(autoplot(tm)$scales$get_scales("x"))
  expect_error(tubemap_x(tm, 10), "no ruler track")
})

test_that("text and outlines scale with the panel's physical size", {
  grDevices::pdf(NULL)
  on.exit(grDevices::dev.off())
  grid::pushViewport(grid::viewport(width = unit(2, "inches")))
  # 144 layout px across 2 inches: one px is one point
  expect_equal(points_per_px(144), 1)
  grid::popViewport()
  grid::pushViewport(grid::viewport(width = unit(4, "inches")))
  expect_equal(points_per_px(144), 2)
})

test_that("text below the minimum size is dropped", {
  grDevices::pdf(NULL)
  on.exit(grDevices::dev.off())
  grid::pushViewport(grid::viewport(width = unit(1, "inches")))
  data <- data.frame(x = 0.5, y = 0.5, label = "A", colour = "black", size = 14,
                     alpha = NA, family = "mono", fontface = 1, hjust = 0.5,
                     vjust = 0)
  small <- gTree(data = data, px_range = 10000, min_size = 1.5, cl = "tubemap_text")
  expect_length(makeContent(small)$children, 0)
  large <- gTree(data = data, px_range = 100, min_size = 1.5, cl = "tubemap_text")
  text <- makeContent(large)$children[[1]]
  expect_equal(text$gp$fontsize, 14 * 72 / 100)
})

test_that("tubemap_size prints the layout at the asked pixels per inch", {
  tm <- tubemap_layout(tubemap_example("brca1"), nodes = list(encoding = list(width = list(scale = list(type = "log")))))
  b <- tm$bounds
  expect_equal(tubemap_size(tm, px_per_in = 100, pad = 0, ruler = FALSE),
               c(width = (b$maxX - b$minX) / 100, height = (b$maxY - b$minY) / 100))
  expect_equal(diff(c(tubemap_size(tm, ruler = FALSE)[["height"]],
                      tubemap_size(tm)[["height"]])), 0.2)
  expect_equal(tubemap_size(tm, px_per_in = 100, xlim = c(0, 300),
                            ruler = FALSE)[["width"]], 3)
})

test_that("autoplot zooms without replacing its scale or coord", {
  tm <- tubemap_layout(tubemap_example("brca1"))
  p <- expect_silent(autoplot(tm, xlim = c(250, 900)))
  expect_equal(p$coordinates$limits$x, c(250, 900))
})

test_that("the layers draw from ggplot(<tubemap>) or a tube map given as data", {
  tm <- tubemap_layout(tubemap_example("example-6"))
  from_plot <- layer_data(ggplot(tm) + geom_tubemap_nodes(), 1)
  from_data <- layer_data(ggplot() + geom_tubemap_nodes(data = tm), 1)
  expect_equal(from_plot, from_data)
  expect_equal(nrow(from_plot), sum(!tm$outlines$abridged))
  shapes <- layer_data(ggplot(tm) + geom_polygon(aes(x, y, group = group, fill = haplotype)), 1)
  expect_equal(nrow(shapes), nrow(tm$shapes))
  expect_error(ggplot_build(ggplot() + geom_tubemap_tubes()), "ggplot\\(<tubemap>\\)")
  expect_identical(ggtubemap::autoplot, ggplot2::autoplot)
})

test_that("a gene's colour is the lines' and heads', and the names' where none is mapped", {
  tm <- tubemap_layout(read_gfa(test_path("testdata", "stepless.REF.walks.gz"),
                                region = "chr1:1-7000", fold = 500),
                       genes = data.frame(name = c("A", "B"), start = c(500, 4000),
                                          end = c(3500, 6000), strand = c("+", "-")))
  built <- function(...) ggplot_build(ggplot(tm) + geom_tubemap_genes(...))$data
  plain <- built()
  expect_equal(unique(plain[[1]]$colour), "#444444")
  expect_equal(unique(plain[[4]]$colour), "#444444")
  mapped <- built(aes(colour = strand), colour = "navy", exon_fill = "pink")
  expect_equal(unique(mapped[[1]]$colour), "navy")
  expect_equal(unique(mapped[[2]]$fill), "pink")
  expect_equal(unique(mapped[[3]]$fill), "navy")
  expect_length(unique(mapped[[4]]$colour), 2)
})

test_that("mismatches, panel labels and passes take a mapping and fixed aesthetics", {
  hla <- tubemap_layout(tubemap_example("hla-a-grch38"))
  text <- ggplot_build(ggplot(hla) + geom_tubemap_mismatches(colour = "red"))$data[[2]]
  expect_gt(nrow(text), 0)
  expect_equal(unique(text$colour), "red")
  by_strand <- ggplot_build(ggplot(hla) + geom_tubemap_mismatches(aes(colour = strand)))$data[[2]]
  expect_gt(length(unique(by_strand$colour)), 1)
  faceted <- tubemap_layout(tubemap_example("hprc-chrM"), facet = "sample_name",
                            nodes = list(encoding = list(width = list(scale = list(type = "log")))))
  labels <- ggplot_build(ggplot(faceted) + geom_tubemap_panel_labels(colour = "blue"))$data[[2]]
  expect_equal(nrow(labels), sum(!is.na(faceted$panels$label)))
  expect_equal(unique(labels$colour), "blue")
  inverted <- tubemap_layout(read_gfa(test_path("testdata", "stepless.REF.walks.gz"),
                                      region = "chr1:1-7000", fold = 500))
  veil <- ggplot_build(ggplot(inverted) + geom_tubemap_passes(aes(fill = I("black")), alpha = 0.2))$data[[1]]
  expect_gt(nrow(veil), 0)
  expect_equal(unique(veil$fill), "black")
  expect_equal(unique(veil$alpha), 0.2)
})

test_that("the nodes layer keys a stretch not read, alone as in autoplot, never dashed, and its key gives way to the user's", {
  abridged <- suppressMessages(tubemap_layout(read_gfa(
    test_path("testdata", "ecoli_pggb_abridged.K12.walks.gz"),
    region = "chr:1004500-1004961", unabridged = FALSE
  )))
  expect_false(any(vapply(geom_tubemap_nodes(), function(l) inherits(l, "Scale"), NA)))
  p <- autoplot(abridged)
  scale <- p$scales$get_scales("linetype")
  expect_equal(scale$palette.cache %||% scale$palette(1), c(abridged = "solid"))
  expect_match(ggplot_build(p)$plot$scales$get_scales("linetype")$get_labels(), "^length only: sequence not read\nin \\d+ of \\d+ haplotypes besides \\w+$")
  expect_null(autoplot(tubemap_layout(tubemap_example("example-6")))$scales$get_scales("linetype"))
  linetypes_in <- function(p) unique(unlist(lapply(ggplot_build(p)$data, function(d) d$linetype)))
  for (plot in list(p, ggplot(abridged) + geom_tubemap_nodes(), ggplot() + geom_tubemap_nodes(data = abridged),
                    ggplot(abridged) + list(geom_tubemap_nodes()))) {
    expect_true("solid" %in% linetypes_in(plot))
    expect_false(any(c("22", "dashed") %in% linetypes_in(plot)))
  }
  stated <- ggplot(abridged) + scale_linetype_manual(values = "dotted") + geom_tubemap_nodes()
  expect_true("dotted" %in% linetypes_in(stated))
  expect_no_warning(ggplot_build(ggplot(tubemap_layout(tubemap_example("example-6"))) + geom_tubemap_nodes()))
  expect_null((ggplot(tubemap_layout(tubemap_example("example-6"))) + geom_tubemap_nodes())$scales$get_scales("linetype"))
})

test_that("tubes stack in the order of their rows, so a reordered tube is raised", {
  tm <- tubemap_layout(tubemap_example("example-6"))
  drawn_last <- function(tm) {
    grob <- layer_grob(autoplot(tm, tubes = aes(fill = haplotype %in% focus)) +
                         scale_fill_manual(values = c("grey80", "red")), 1)[[1]]
    fills <- grob$gp$fill
    grDevices::col2rgb(fills[length(fills)])
  }
  focus <- levels(tm$shapes$haplotype)[2]
  expect_equal(drawn_last(tm), grDevices::col2rgb("grey80"))
  tm$shapes <- tm$shapes[order(tm$shapes$haplotype %in% focus), ]
  expect_equal(drawn_last(tm), grDevices::col2rgb("red"))
})

test_that("the default palette sets each haplotype's hue far round from the one before", {
  for (n in 5:14) {
    ring <- grDevices::hcl.colors(n, "Dark 3")
    at <- match(scale_fill_tubemap()$palette(n + 1)[-1], ring)
    expect_setequal(at, seq_len(n))
    steps <- abs(diff(at))
    expect_gte(360 * min(pmin(steps, n - steps)) / n, 100)
  }
  expect_equal(scale_fill_tubemap()$palette(3), c("grey15", grDevices::hcl.colors(2, "Dark 3")))
})
