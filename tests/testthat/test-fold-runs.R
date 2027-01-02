# read_gfa() folds a window from its walks' runs, and from a cut of every step
# where the runs cannot answer. Each has to give what the other does

fixture <- function(name) test_path("testdata", name)

# The JSON cutWalks answers with, and the one the window's cut folds to
from_runs <- function(file, region, fold, cluster = FALSE, ...) {
  request <- c(list(file = file, region = region, unabridged = "auto", ...), parse_region(region))
  js_call("cutWalks", c(request, list(fold = fold, cluster = cluster)), await = TRUE)
}
from_cut <- function(file, region, fold, cluster = FALSE, ...) {
  request <- c(list(file = file, region = region, unabridged = "auto", ...), parse_region(region))
  cut <- js_call("cutWalks", c(request, list(toFold = TRUE)), await = TRUE)
  options <- sprintf('{"threshold":%s,"cluster":%s,"referenceRevisits":0,', fold, tolower(cluster))
  js_call("foldCut", sub("{", options, cut, fixed = TRUE))
}
read <- function(json) {
  out <- jsonlite::fromJSON(json, simplifyVector = FALSE)
  out$walks <- if (!is.null(out$walks)) jsonlite::fromJSON(out$walks)
  out
}

test_that("a window folds from runs as its cut folds, walks' bases and all", {
  for (fold in c(1, 50, 500, 1500, 3000)) {
    for (cluster in c(FALSE, TRUE)) {
      for (region in c("chr1:1-7000", "chr1:1500-4500")) {
        expect_equal(read(from_runs(fixture("stepless.REF.walks.gz"), region, fold, cluster)),
                     read(from_cut(fixture("stepless.REF.walks.gz"), region, fold, cluster)),
                     label = sprintf("%s at %s, cluster %s", region, fold, cluster))
      }
    }
  }
})

test_that("a window with sequence not read is cut, so its length-only nodes keep their names", {
  region <- "c:1-30"
  runs <- read(from_runs(fixture("ownends.R.walks.gz"), region, 5, limits = list(unabridgedStepBudget = 0)))
  cut <- read(from_cut(fixture("ownends.R.walks.gz"), region, 5, limits = list(unabridgedStepBudget = 0)))
  expect_equal(runs, cut)
  expect_true(any(unlist(runs$nodes$abridged)))
})

test_that("a haplotype that jumps the window is told of from runs as from a cut", {
  region <- "chr1:2100-2900"
  runs <- read(from_runs(fixture("stepless.REF.walks.gz"), region, 500, context = 0))
  cut <- read(from_cut(fixture("stepless.REF.walks.gz"), region, 500, context = 0))
  expect_equal(runs$absent, cut$absent)
  expect_gt(length(cut$absent$name), 0)
})

# DEL skips nodes 2 to 5, chr1:1001-5000, and INS has 2 kb of its own there, so
# these windows end inside what each does
edges <- c("chr1:1-3500", "chr1:2500-7000", "chr1:3200-3800", "chr1:900-1100")

test_that("a window whose edge cuts a variant folds from runs as its cut folds", {
  for (region in edges) {
    for (context in c(0, 100, 1000)) {
      for (cluster in c(FALSE, TRUE)) {
        args <- list(fixture("stepless.REF.walks.gz"), region, 500, cluster, context = context)
        expect_equal(read(do.call(from_runs, args)), read(do.call(from_cut, args)),
                     label = sprintf("%s, context %s, cluster %s", region, context, cluster))
      }
    }
  }
})

test_that("a deletion across the edge of the window has its size", {
  g <- read_gfa(fixture("stepless.REF.walks.gz"), region = "chr1:3200-7000", fold = 500, context = 0)
  skips <- g$branches[g$branches$kind == "deletion", ]
  expect_true(all(skips$open))
  expect_setequal(skips$label, c("skips 1 kb, continues past the window, 1 haplotype",
                                 "skips 4 kb, continues past the window, 1 haplotype"))
})

test_that("a haplotype that jumps the window can be named in unabridged", {
  g <- expect_no_error(suppressWarnings(
    read_gfa(fixture("stepless.REF.walks.gz"), region = "chr1:3200-3800", fold = 500, context = 0,
             unabridged = "DEL#1")
  ))
  expect_true("DEL#1" %in% g$left_out$haplotype)
})
