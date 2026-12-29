# Extracted from test-genes.R:46

# setup ------------------------------------------------------------------------
library(testthat)
test_env <- simulate_test_env(package = "ggtubemap", path = "..")
attach(test_env, warn.conflicts = FALSE)

# prequel ----------------------------------------------------------------------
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

# test -------------------------------------------------------------------------
tm <- folded(genes = genes)
expect_equal(tm$branches$genes, c(
    "skips IN · skips part of ACROSS",
    "replaces IN · skips part of ACROSS",
    "in an exon of IN"
  ))
