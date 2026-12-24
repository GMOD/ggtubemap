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
