built_layers <- function(p) {
  unname(vapply(p$layers, function(l) class(l$geom)[1], ""))
}

test_that("autoplot draws tubes, then nodes, then text", {
  tm <- tubemap_layout(tubemap_example("brca1"))
  p <- autoplot(tm)
  expect_s3_class(p, "ggplot")
  geoms <- built_layers(p)
  expect_equal(geoms[1:3], c("GeomPolygon", "GeomPolygon", "GeomTubemapOutline"))
  expect_true("GeomTubemapText" %in% geoms)
  expect_true("GeomRect" %in% geoms || all(tm$mismatches$type != "deletion"))
  expect_no_error(ggplot_build(p))
})

test_that("compressed widths leave the sequence out", {
  tm <- tubemap_layout(tubemap_example("micb-kir3dl1"), nodes = list(encoding = list(width = list(scale = list(type = "log")))))
  expect_false("GeomTubemapText" %in% built_layers(autoplot(tm)))
})

test_that("a haplotypes mapping replaces the fill and its scale", {
  tm <- tubemap_layout(tubemap_example("micb-kir3dl1"), nodes = list(encoding = list(width = list(scale = list(type = "log")))))
  tm$shapes$phase <- sub("^[^#]+#([^#]+)#.*", "\\1", tm$shapes$name)
  p <- autoplot(tm, haplotypes = aes(fill = phase))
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
