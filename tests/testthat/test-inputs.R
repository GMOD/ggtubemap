two_nodes <- function() {
  list(
    nodes = data.frame(name = c("a", "b"), seq = c("ACGTA", "ACGTAC"), sequence_length = c(5, 6)),
    tracks = list(
      list(name = "ref", sequence = c("a", "b"), index_of_first_base = 0),
      list(name = "S#1#c", sequence = c("a", "b"), index_of_first_base = 0)
    )
  )
}

test_that("a graph with an abridged node and no `abridged` table lays out", {
  g <- two_nodes()
  g$nodes$abridged <- c(FALSE, TRUE)
  tm <- tubemap_layout(g, transform = character())
  expect_true(any(tm$nodes$abridged))
  expect_null(tm$length_only$count)
})

test_that("genes read factor columns by their labels", {
  g <- two_nodes()
  genes <- data.frame(name = "x", start = factor("4"), end = factor("9"))
  expect_equal(unlist(tubemap_layout(g, genes = genes)$genes[c("start", "end")]),
               c(start = 5, end = 9))
  g$nodes$seq <- factor(g$nodes$seq)
  own <- data.frame(contig = "c", name = "x", start = 1, end = 4)
  expect_equal(tubemap_layout(g, haplotype_genes = own)$genes$name, "x")
})

test_that("a NULL among a read filter's members is none, as NA is", {
  graph <- tubemap_example("example-6")
  reads <- function(members) {
    tm <- tubemap_layout(graph, reads = list(filter = list(field = "read_group", noneOf = members)))
    sum(tm$tracks$part == "reads")
  }
  expect_equal(reads(list("x", NULL)), reads(list("x", NA)))
  expect_equal(reads(list(NULL)), reads(NA))
  flags <- list(field = "is_reverse", oneOf = list(TRUE, NULL))
  expect_error(tubemap_layout(graph, reads = list(filter = flags)),
               "`reads$filter[[1]]$oneOf[[2]]` takes true or false", fixed = TRUE)
})

test_that("a facet with no field is an error", {
  expect_error(tubemap_layout(two_nodes(), facet = list()), "`facet` is a field")
})

test_that("a linear width states its bases a pixel, whichever ends it gives", {
  words <- function(...) {
    scale <- list(type = "linear", ...)
    tm <- tubemap_layout(two_nodes(), nodes = list(encoding = list(width = list(scale = scale))))
    capture.output(print(tm))
  }
  expect_match(words(), "(11.9033 bp a px)", fixed = TRUE)
  expect_match(words(domain = c(0, 200)), "(23.8067 bp a px)", fixed = TRUE)
  expect_match(words(range = c(0, 5)), "(20 bp a px)", fixed = TRUE)
})

test_that("the seam follows a tube layer's fixed fill and alpha", {
  tm <- tubemap_layout(two_nodes())
  drawn <- function(...) ggplot2::layer_data(ggplot2::ggplot(tm) + geom_tubemap_tubes(...))
  red <- drawn(fill = "red")
  expect_equal(unique(red$colour), "red")
  expect_true(all(is.na(drawn(alpha = 0.3)$colour)))
  mapped <- drawn(alpha = 1)
  expect_equal(mapped$colour, mapped$fill)
  expect_true(all(is.na(drawn(fill = NA)$colour)))
  expect_no_warning(gradient <- drawn(fill = grid::linearGradient(c("red", "blue"))))
  expect_true(all(is.na(gradient$colour)))
})
