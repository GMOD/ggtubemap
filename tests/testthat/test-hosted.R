# The walk files the README, the docs and the figure script read from
# jbrowse.org still serve the cuts they show. These need the network, so they
# run only where GGTUBEMAP_HOSTED is set, as the weekly Hosted files
# workflow sets it

skip_unless_hosted <- function() {
  skip_if_not(nzchar(Sys.getenv("GGTUBEMAP_HOSTED")), "GGTUBEMAP_HOSTED is not set")
  skip_if_not(file.exists(test_path("../../README.md")), "not in a source checkout")
}

# The human ones: the Arabidopsis file has tests of its own
hosted_walk_files <- function() {
  files <- test_path("../..", c("README.md", "vignettes/articles/walk-files.Rmd", "vignettes/articles/plotting.Rmd", "R/data.R", "tools/readme-figures.R"))
  text <- unlist(lapply(files, readLines, warn = FALSE))
  urls <- unique(unlist(regmatches(text, gregexpr("https://[^\"' )]+\\.walks(\\.bed)?\\.gz", text))))
  grep("/hprc/", urls, value = TRUE)
}

test_that("every hosted walk file the docs name cuts the README's tandem repeat", {
  skip_unless_hosted()
  urls <- hosted_walk_files()
  expect_gt(length(urls), 0)
  haplotypes <- c("CHM13#0", "HG00097#1", "HG00099#1", "HG00133#2", "HG00140#1")
  for (url in urls) {
    g <- expect_no_warning(
      read_gfa(url, region = "chr6:160,653,940-160,654,130", haplotypes = haplotypes)
    )
    names <- vapply(g$tracks, `[[`, "", "name")
    expect_equal(names[1], "GRCh38#0#chr6", label = url)
    expect_length(names, length(haplotypes) + 1)
    expect_s3_class(tubemap_layout(g, nodes = list(encoding = list(width = list(scale = list(type = "log"))))), "tubemap")
  }
})

test_that("the chr6 file built with --sequences gives every node its bases, and the genome-wide file's nodes", {
  skip_unless_hosted()
  urls <- hosted_walk_files()
  chr6 <- grep("-chr6-sequences", urls, value = TRUE)
  whole <- grep("-chr6-sequences", urls, value = TRUE, invert = TRUE)
  expect_length(chr6, 1)
  expect_gt(length(whole), 0)
  region <- "chr6:160,653,940-160,654,130"
  haplotypes <- c("CHM13#0", "HG00133#2")
  g <- read_gfa(chr6, region = region, haplotypes = haplotypes)
  expect_true(all(nchar(g$nodes$seq) == g$nodes$sequence_length))
  w <- read_gfa(whole[1], region = region, haplotypes = haplotypes)
  expect_identical(g$tracks, w$tracks)
  expect_identical(g$nodes$name, w$nodes$name)
})

test_that("haplotypes that skip the amylase window are described, and drawn with the context given", {
  skip_unless_hosted()
  url <- grep("-chr6-sequences", hosted_walk_files(), value = TRUE, invert = TRUE)[1]
  region <- "chr1:103,640,000-103,660,000"
  haplotypes <- c("HG00097#1", "HG00128#1")
  expect_warning(
    read_gfa(url, region = region, haplotypes = haplotypes),
    "HG00128#1: leaves the reference after 103,620,893 and rejoins it at 103,715,098, with no sequence of its own"
  )
  g <- expect_no_warning(read_gfa(url, region = region, haplotypes = haplotypes, context = 29000))
  expect_length(g$tracks, 3)
})

test_that("the walk-files article's few haplotypes show C4's copies and the chr16 inversion", {
  skip_unless_hosted()
  url <- grep("-chr6-sequences", hosted_walk_files(), value = TRUE, invert = TRUE)[1]
  c4 <- read_gfa(url, region = "chr6:31,970,000-32,050,000", fold = 1000,
                 haplotypes = c("HG01081#1", "HG00146#2", "HG00133#1"))
  expect_setequal(c4$branches$label, c("adds 32.7 kb, 1 haplotype", "skips 32.7 kb, 1 haplotype",
                                       "skips 6.4 kb, 1 haplotype"))
  inv <- read_gfa(url, region = "chr16:75,204,000-75,225,000", fold = 1000,
                  haplotypes = c("CHM13#0", "HG00097#1"))
  expect_equal(inv$branches$label, "inversion 16.6 kb, 1 haplotype")
})

# The two windows the walk-files article folds, with the counts its figures and text give
test_that("the walk-files article's deletion and inversion fold to the branches it shows", {
  skip_unless_hosted()
  url <- grep("-chr6-sequences", hosted_walk_files(), value = TRUE, invert = TRUE)[1]
  del <- expect_no_warning(
    read_gfa(url, region = "chr1:72,298,000-72,349,000", fold = 1000, cluster = TRUE)
  )
  expect_true(del$fold$folded)
  expect_equal(del$fold$haplotypes, 464)
  expect_true("skips 45.5 kb, 306 haplotypes" %in% del$branches$label)
  expect_true("adds 8.9 kb to 9.5 kb (cluster of 56 alleles), 129 haplotypes" %in%
                del$branches$label)
  expect_true("skips 8.7 kb, continues past the window, 46 haplotypes" %in% del$branches$label)
  expect_equal(nrow(del$nodes), 9)
  expect_length(del$tracks, 6)
  unclustered <- read_gfa(url, region = "chr1:72,298,000-72,349,000", fold = 1000)
  expect_equal(sum(unclustered$branches$kind == "insertion"), 56)
  expect_no_error(ggplot2::ggplot_build(autoplot(tubemap_layout(del))))

  inv <- expect_no_warning(read_gfa(url, region = "chr16:75,204,000-75,225,000", fold = 1000))
  expect_equal(inv$branches$label, "inversion 16.6 kb, 439 haplotypes")
  loop <- inv$tubes[inv$tubes$haplotypes == 439, ]
  expect_equal(loop$name, "439 haplotypes")
  expect_equal(loop$label,
               "439 haplotypes, 8 bp to 795 bp folded away in each")
  expect_equal(c(loop$folded_away_bp_min, loop$folded_away_bp_max), c(8, 795))
  tm <- tubemap_layout(inv)
  against <- tm$pieces[tm$pieces$direction %in% -1, ]
  expect_true(nrow(against) > 0 && all(against$reads))
  expect_equal(sum(!tm$pieces$reads & tm$pieces$track_id == inv$branches$tracks[[1]] - 1), 2)
  expect_lt(tm$bounds$maxX - tm$bounds$minX, 2000)
})

test_that("the gene file the Plotting article names still gives the labels the article quotes", {
  skip_unless_hosted()
  text <- readLines(test_path("../../vignettes/articles/plotting.Rmd"), warn = FALSE)
  genes <- unique(unlist(regmatches(text, gregexpr("https://[^\"' )]+genes\\.bed\\.gz", text))))
  expect_length(genes, 1)
  genome <- grep("-chr6-sequences", hosted_walk_files(), value = TRUE, invert = TRUE)[1]
  tm <- tubemap_layout(
    read_gfa(genome, region = "chr1:109,670,000-109,715,000", fold = 1000,
             haplotypes = c("CHM13#0", "HG002#1")),
    genes = genes
  )
  expect_equal(tm$genes$label, c("GSTM2", "GSTM1", "GSTM5 \u2192"))
  expect_true(any(tm$branches$genes == "skips part of GSTM2 \u00b7 skips GSTM1", na.rm = TRUE))
})

test_that("the walk-files article's KIV-2 cut leaves the haplotypes it counts length only, and reads every one by default", {
  skip_unless_hosted()
  genome <- grep("-chr6-sequences", hosted_walk_files(), value = TRUE, invert = TRUE)[1]
  region <- "chr6:160,636,000-160,647,758"
  four <- c("CHM13#0", "HG00133#1", "HG00133#2", "HG00140#2")
  few <- read_gfa(genome, region = region, unabridged = FALSE, haplotypes = four)
  tm <- tubemap_layout(few)
  expect_true(all(c("105 kb · length only", "100 kb · length only") %in% tm$nodes$label))
  expect_equal(tm$length_only$count, "3 of 4 haplotypes")
  expect_no_message(all <- read_gfa(genome, region = region, haplotypes = four))
  expect_equal(nrow(all$abridged), 0)
  expect_no_message(only <- read_gfa(
    genome, region = region, unabridged = list(only = "HG00133#1"), haplotypes = four
  ))
  expect_false("HG00133#1" %in% only$abridged$haplotype)
  expect_equal(tubemap_layout(only)$length_only$count, "2 of 4 haplotypes")
  expect_error(
    read_gfa(genome, region = region, unabridged = "HG0013#1", haplotypes = four),
    'No haplotype over chr6:160,636,000-160,647,758 matches "HG0013#1" in unabridged',
    fixed = TRUE
  )
})

test_that("a fold of the KIV-2 region counts every haplotype, read or not", {
  skip_unless_hosted()
  genome <- grep("-chr6-sequences", hosted_walk_files(), value = TRUE, invert = TRUE)[1]
  cut <- function(...) read_gfa(genome, region = "chr6:160,614,798-160,647,758", fold = 1000, cluster = TRUE, ...)
  none <- cut(unabridged = FALSE)
  expect_equal(length(unique(none$abridged$haplotype)), 291)
  expect_equal(attr(none$abridged, "haplotypes"), 463)
  read <- cut()
  expect_equal(nrow(read$abridged), 0)
  expect_equal(none$branches$label, read$branches$label)
  expect_equal(none$tubes$haplotypes, read$tubes$haplotypes)
})

test_that("the articles' other gene examples give the labels they quote: UCSC's GFF3 by its .csi, C4 from the BED file and CTRB from a data frame", {
  skip_unless_hosted()
  genome <- grep("-chr6-sequences", hosted_walk_files(), value = TRUE, invert = TRUE)[1]
  gstm <- read_gfa(genome, region = "chr1:109,670,000-109,715,000", fold = 1000,
                   haplotypes = c("CHM13#0", "HG002#1"))
  local_mocked_bindings(read_lines = function(...) stop("read whole"))
  gff <- tubemap_layout(gstm, genes = "https://jbrowse.org/ucsc/hg38/ncbiRefSeq.gff.gz")
  expect_equal(gff$genes$name, c("GSTM2", "GSTM1", "GSTM5"))
  expect_true(any(gff$branches$genes == "skips part of GSTM2 · skips GSTM1", na.rm = TRUE))
  c4 <- read_gfa(genome, region = "chr6:31,970,000-32,050,000", fold = 1000,
                 haplotypes = c("HG01081#1", "HG00146#2", "HG00133#1"))
  bed <- "https://jbrowse.org/demos/haplotubemap/grch38-refseq-genes.bed.gz"
  expect_setequal(tubemap_layout(c4, genes = bed)$branches$genes,
                  c("in an intron of C4A", "skips part of C4A, C4B", "in an intron of C4B"))
  inv <- read_gfa(genome, region = "chr16:75,204,000-75,225,000", fold = 1000,
                  haplotypes = c("CHM13#0", "HG00097#1"))
  ctrb <- data.frame(name = c("CTRB2", "CTRB1"), start = c(75204102, 75218987),
                     end = c(75207161, 75224924), strand = c("-", "+"))
  expect_equal(tubemap_layout(inv, genes = ctrb)$branches$genes, "breaks CTRB2, CTRB1")
})

test_that("the walk-files article's megabase window of Arabidopsis chr4 is one inversion", {
  skip_unless_hosted()
  knob <- read_gfa(
    "https://jbrowse.org/demos/arabidopsis_pangenome/arabidopsis-tair10-mc.TAIR10.walks.gz",
    region = "Chr4:1,300,000-3,000,000", fold = 50000,
    haplotypes = c("KBS-Mac-74#1", "Elh-2#1", "Nyl-7#1")
  )
  expect_equal(knob$branches$label, "inversion 1.2 Mb, 2 haplotypes")
  carriers <- unlist(lapply(knob$tracks[knob$branches$tracks[[1]]], `[[`, "haplotypes"))
  expect_setequal(sub("#.*", "", carriers), c("Elh-2", "Nyl-7"))
})

test_that("the walk-files article's RHD deletion takes out the whole gene", {
  skip_unless_hosted()
  genome <- grep("-chr6-sequences", hosted_walk_files(), value = TRUE, invert = TRUE)[1]
  rhd <- read_gfa(genome, region = "chr1:25,240,000-25,360,000", fold = 5000,
                  haplotypes = c("CHM13#0", "HG01258#2"))
  tm <- tubemap_layout(rhd, genes = "https://jbrowse.org/demos/haplotubemap/grch38-refseq-genes.bed.gz")
  expect_equal(tm$branches$label,
               "skips 70.3 kb, 1 haplotype: in an intron of RSRP1 \u00b7 skips RHD")
})

test_that("the third C4 of HG01978#2 is named as the Plotting article says", {
  skip_unless_hosted()
  g <- read_gfa("https://jbrowse.org/demos/hprc/hprc-v2.1-mc-grch38-f8.GRCh38.walks.gz",
                region = "chr6:31,972,047-32,055,647", haplotypes = "HG01978#2", fold = 1000)
  own <- system.file("extdata", "HG01978_2.C4.bed", package = "ggtubemap")
  c4a <- data.frame(name = "C4A", start = 31982056, end = 32002681)
  c4a$exons <- I(list(cbind(start = 31982056, end = 31982172)))
  tm <- tubemap_layout(g, genes = c4a, haplotype_genes = own)
  expect_equal(tm$branches$label, paste0(
    "adds 32.7 kb, 1 haplotype: in an intron of GRCh38's C4A \u00b7 ",
    "holds 87% of C4A and 13% of C4B in HG01978#2"
  ))
  expect_equal(tm$genes$name, c("C4A", "C4A", "C4B", "C4B"))
})
