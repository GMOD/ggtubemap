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
