test_that("the README, the docs and the read_gfa() example name the format 8 genome-wide HPRC walk file", {
  skip_if_not(file.exists(test_path("../../README.md")), "not in a source checkout")
  files <- test_path("../..", c("README.md", "vignettes/articles/walk-files.Rmd", "vignettes/articles/plotting.Rmd", "R/data.R", "man/read_gfa.Rd", "tools/readme-figures.R"))
  text <- unlist(lapply(files, readLines, warn = FALSE))
  urls <- unique(unlist(regmatches(text, gregexpr("https://[^\"' )`]+\\.walks(\\.bed)?\\.gz", text))))
  urls <- grep("/hprc/", urls, value = TRUE)
  expect_identical(
    grep("-chr6-sequences", urls, value = TRUE, invert = TRUE),
    "https://jbrowse.org/demos/hprc/hprc-v2.1-mc-grch38-f8.GRCh38.walks.gz"
  )
  expect_identical(
    grep("-chr6-sequences", urls, value = TRUE),
    "https://jbrowse.org/demos/hprc/hprc-v2.1-mc-grch38-chr6-sequences-f8.GRCh38.walks.gz"
  )
})

test_that("the plotting article's spec example lays out", {
  page <- test_path("../../vignettes/articles/plotting.Rmd")
  skip_if_not(file.exists(page), "not in a source checkout")
  text <- paste(readLines(page, warn = FALSE), collapse = "\n")
  text <- substring(text, regexpr("## Writing a part in R", text, fixed = TRUE))
  example <- regmatches(text, regexpr("```r\n[\\s\\S]*?```", text, perl = TRUE))
  tm <- eval(parse(text = gsub("^```r\n|```$", "", example)))
  expect_s3_class(tm, "tubemap")
  expect_identical(tm$spec$facet$field, "sample_name")
})
