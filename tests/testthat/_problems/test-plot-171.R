# Extracted from test-plot.R:171

# setup ------------------------------------------------------------------------
library(testthat)
test_env <- simulate_test_env(package = "ggtubemap", path = "..")
attach(test_env, warn.conflicts = FALSE)

# prequel ----------------------------------------------------------------------
built_layers <- function(p) {
  unname(vapply(p$layers, function(l) class(l$geom)[1], ""))
}

# test -------------------------------------------------------------------------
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
expect_equal(ticks(tm), seq(29e6, 33e6, 1e6))
view <- tubemap_x(tm, c(31e6, 31.5e6))
expect_true(all(ticks(tm, xlim = view) %in% seq(31e6, 31.5e6, 1e5)))
expect_gt(length(ticks(tm, xlim = view)), 2)
