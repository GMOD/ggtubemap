walk_file <- test_path("testdata", "ecoli_pggb.K12.walks.gz")

test_that("read_gfa cuts a region out of a walk file, reference first", {
  g <- read_gfa(walk_file, region = "chr:1004500-1004961")
  names <- vapply(g$tracks, `[[`, "", "name")
  expect_equal(names[1], "K12#1#chr")
  expect_setequal(sub("#.*", "", names), c("K12", "CFT073", "IAI39", "NCTC86", "Sakai"))
  steps <- sub("^-", "", unlist(lapply(g$tracks, `[[`, "sequence")))
  expect_true(all(steps %in% g$nodes$name))
  expect_s3_class(tubemap_layout(g), "tubemap")
})

test_that("haplotypes keeps the reference and the walks asked for", {
  g <- read_gfa(walk_file, region = "chr:1004500-1004961", haplotypes = "IAI39#1")
  expect_equal(vapply(g$tracks, `[[`, "", "name"), c("K12#1#chr", "IAI39#1#chr"))
})

test_that("a walk the file abridged cuts in full, as from a file that did not", {
  abridged <- test_path("testdata", "ecoli_pggb_abridged.K12.walks.gz")
  expect_match(readLines(gzfile(abridged)), "\tabridged\t", all = FALSE)
  tracks <- function(file) {
    g <- read_gfa(file, region = "chr:1004501-1004961")
    g$tracks[order(vapply(g$tracks, `[[`, "", "name"))]
  }
  expect_equal(tracks(abridged), tracks(walk_file))
})

test_that("a bare sequence name finds the PanSN one", {
  expect_error(read_gfa(walk_file, region = "chrX:1-10"), "no sequence chrX")
})

test_that("a byte range reads the same from a file and from a URL", {
  skip_on_os("windows")
  url <- paste0("file://", normalizePath(walk_file))
  expect_identical(fetch_range(url, 10, 20), fetch_range(walk_file, 10, 20))
  expect_identical(fetch_range(walk_file, 0, -1), readBin(walk_file, "raw", file.size(walk_file)))
})

test_that("a region is a 1-based locus, one base or a span, and a 0-based or reversed one is refused", {
  expect_equal(parse_region("chr:7")[c("start", "end")], list(start = 6, end = 7))
  expect_error(read_gfa(walk_file, region = "chr:0-10"), "1 <= start <= end")
  expect_error(read_gfa(walk_file, region = "chr:200-100"), "1 <= start <= end")
})

test_that("a walk file with no index beside it names the index it needs", {
  copy <- file.path(tempdir(), "lone.walks.gz")
  file.copy(walk_file, copy, overwrite = TRUE)
  expect_error(read_gfa(copy, region = "chr:1004500-1004961"), "lone.walks.gz.idx does not exist")
})

test_that("an older .walks.bed.gz is refused with the rebuild it needs", {
  expect_error(
    read_gfa("old.GRCh38.walks.bed.gz", region = "chr6:1-10"),
    "rebuild it with gfa-to-tabix 5.0 or later"
  )
})

test_that("a haplotype the cut cannot find is named in a warning", {
  expect_warning(
    g <- read_gfa(walk_file, region = "chr:1004500-1004961",
                  haplotypes = c("IAI39#1", "NOPE#1")),
    "- NOPE#1: no walk near the region in the file"
  )
  expect_equal(vapply(g$tracks, `[[`, "", "name"), c("K12#1#chr", "IAI39#1#chr"))
})

test_that("a left-out haplotype is described by its departures, and the context to draw it", {
  absent <- data.frame(
    name = c("A#1#c", "B#2#c", "C#1#c", "C#1#c"),
    from = c(1000, 4000, 4000, 4000),
    to = c(9000, 6000, 6000, 6000),
    own_bp = c(500, 0, 0, 0),
    missing_bp = c(200, 0, 0, 0),
    switch = FALSE
  )
  expect_warning(
    warn_absent(left_out(c("A#1", "B#2", "C#1"), "REF#0#c", absent), "c:5,001-5,100"),
    paste0(
      "- A#1: leaves the reference after 1,000 and rejoins it at 9,001, with 500 bp of its own between, 200 bp of it not in the graph\n",
      "- B#2, C#1: leaves the reference after 4,000 and rejoins it at 6,001, with no sequence of its own between\n",
      "`context = 4000`"
    ),
    fixed = TRUE
  )
  expect_no_warning(warn_absent(left_out("A#1", "A#1#c", absent), "c:5,001-5,100"))
})

# pggb's HG005#1 has 26 departures across chrY:16,160,000-16,163,000 and no
# step on the reference over it
test_that("a haplotype that jumps across the region many times is told by its shortest jump", {
  absent <- data.frame(
    name = "D#1#c",
    from = c(4990, 4000, 4995),
    to = c(9000, 60000, 266000),
    own_bp = 0,
    missing_bp = 0,
    switch = TRUE
  )
  expect_equal(
    departure_text(absent),
    "leaves the reference after 4,990 and rejoins it at 9,001 on the other strand, with no sequence of its own between, the shortest of its 3 jumps across the region"
  )
})

stepless <- test_path("testdata", "stepless.REF.walks.gz")

# REF walks seven 1 kb nodes, DEL >1>6>7, INS >1>8>6>7 through a 2 kb node of
# its own, and SNP >1>2>3>5>6>7, so none steps on chr1:3000-4000. The default
# context reaches SNP's steps on nodes 3 and 5, so these cuts keep none
test_that("a haplotype with no step on the reference over the region is named in a warning and under the map", {
  expect_warning(
    g <- read_gfa(stepless, region = "chr1:3201-3800", context = 0),
    paste0(
      "- DEL#1: leaves the reference after 1,000 and rejoins it at 5,001, with no sequence of its own between\n",
      "- INS#1: leaves the reference after 1,000 and rejoins it at 5,001, with 2,000 bp of its own between\n",
      "- SNP#1: leaves the reference after 3,000 and rejoins it at 4,001, with no sequence of its own between\n"
    ),
    fixed = TRUE
  )
  expect_equal(vapply(g$tracks, `[[`, "", "name"), "REF#0#chr1")
  expect_equal(g$left_out$haplotype, c("DEL#1", "INS#1", "SNP#1"))
  p <- autoplot(tubemap_layout(g))
  expect_equal(p$labels$caption, "Not drawn: DEL#1, INS#1, SNP#1 (no step on the reference here)")
  expect_no_error(ggplot2::ggplot_gtable(ggplot2::ggplot_build(p)))
})

test_that("the cut keeps the browser readers' context by default, which reaches SNP's steps", {
  expect_warning(
    g <- read_gfa(stepless, region = "chr1:3201-3800"),
    "`context = 2000` reaches where each leaves or rejoins",
    fixed = TRUE
  )
  expect_equal(vapply(g$tracks, `[[`, "", "name"), c("REF#0#chr1", "SNP#1#chr1"))
  expect_equal(g$tracks[[2]]$sequence, c("3", "5"))
  expect_equal(g$left_out$haplotype, c("DEL#1", "INS#1"))
})

test_that("the caption tells a haplotype the file lacks from one with no step here", {
  expect_warning(
    g <- read_gfa(stepless, region = "chr1:3201-3800", haplotypes = c("DEL#1", "NOPE#1"),
                  context = 0)
  )
  expect_equal(
    autoplot(tubemap_layout(g))$labels$caption,
    "Not drawn: DEL#1 (no step on the reference here); NOPE#1 (no walk near here in the file)"
  )
  drawn <- read_gfa(stepless, region = "chr1:1-1000")
  expect_equal(nrow(drawn$left_out), 0)
  expect_null(autoplot(tubemap_layout(drawn))$labels$caption)
})

test_that("a walk file needs a region, and a region needs a walk file", {
  expect_error(read_gfa(walk_file), "give the `region` to cut")
  gfa <- tempfile(fileext = ".gfa")
  writeLines(c("S\t1\tACGT", "P\tp\t1+\t*"), gfa)
  expect_error(read_gfa(gfa, region = "p:1-4"), "is not one")
})

test_that("a graph with no bases draws at normal node widths", {
  g <- read_gfa(walk_file, region = "chr:1004500-1004961")
  expect_true(all(is.na(g$nodes$seq)))
  tm <- tubemap_layout(g)
  expect_equal(nrow(tm$bases), 0)
  expect_no_error(ggplot2::ggplot_build(autoplot(tm)))
})

own_ends <- test_path("testdata", "ownends.R.walks.gz")
cut_own_ends <- function(...) read_gfa(own_ends, region = "c:1-30", context = 0, ...)

test_that("unabridged reads every abridged walk in full by default, and with TRUE", {
  expect_no_message(auto <- cut_own_ends())
  expect_no_message(all <- cut_own_ends(unabridged = TRUE))
  expect_equal(auto, all)
  expect_equal(nrow(auto$abridged), 0)
  expect_false(any(auto$nodes$abridged))
})

test_that("unabridged = FALSE leaves each abridged walk length only and says nothing, as that is what was asked for", {
  expect_no_message(g <- cut_own_ends(unabridged = FALSE))
  expect_setequal(g$abridged$walk, c("S#1#c", "X#1#c", "Y#1#c", "Z#1#c"))
  expect_equal(g$abridged$bp[order(g$abridged$walk)], c(70010, 30, 40, 10))
  expect_equal(g$abridged$haplotype, sub("#c$", "", g$abridged$walk))
  expect_equal(names(g$abridged), c("walk", "haplotype", "bp", "status"))
  expect_equal(unique(g$abridged$status), "loadable")
  expect_equal(attr(g$abridged, "haplotypes"), 8)
  stretches <- g$nodes[g$nodes$abridged, ]
  expect_equal(sum(stretches$sequence_length), sum(g$abridged$bp))
  expect_true("X#1#c:12-42" %in% unlist(lapply(g$tracks, `[[`, "sequence")))
})

# The cut unabridged = FALSE makes, handed back for any cut asked for: what a
# reader that could not read every haplotype in full returns
local_length_only_cut <- function(env = parent.frame()) {
  real <- js_call
  json <- NULL
  with_mocked_bindings(cut_own_ends(unabridged = FALSE), js_call = function(...) json <<- real(...))
  local_mocked_bindings(
    js_call = function(fun, ...) if (fun == "cutWalks") json else real(fun, ...),
    .env = env
  )
}

test_that("a message in the reader's words lists the haplotypes the reader left length only under auto and under names", {
  local_length_only_cut()
  expected <- c(
    "4 of 8 haplotypes are drawn as length only over c:1-30: the sequence there was not read, to keep the cut small.",
    "- Y#1: 40 bp", "- X#1: 30 bp", "- S#1: 70 kb", "- Z#1: 10 bp",
    "unabridged = c(\"Y#1\") reads the ones you name; unabridged = TRUE reads every one and can be slow."
  )
  expect_equal(capture.output(auto <- cut_own_ends(), type = "message"), expected)
  expect_equal(capture.output(named <- cut_own_ends(unabridged = "P#1"), type = "message"), expected)
  expect_no_message(cut_own_ends(unabridged = FALSE))
})

# V#1 leaves the reference after node 2 for 10 bp of its own, 8 bp the graph
# does not hold and 10 bp more, and rejoins at node 3: two fragments joined by
# a departure. A tube map draws fragments, so the two stretches have no track
# to lie on, as V#1's own nodes have none when it is read in full
test_that("a hollow stretch a walk has only between two of its fragments is neither drawn nor counted", {
  g <- cut_own_ends(unabridged = FALSE)
  on_tracks <- sub("^-", "", unlist(lapply(g$tracks, `[[`, "sequence")))
  expect_setequal(g$nodes$name, on_tracks)
  expect_false(any(startsWith(g$nodes$name, "V#1")))
  expect_false("V#1#c" %in% g$abridged$walk)
  full <- cut_own_ends(unabridged = TRUE)
  expect_equal(
    Filter(function(t) startsWith(t$name, "V#1"), g$tracks),
    Filter(function(t) startsWith(t$name, "V#1"), full$tracks)
  )
  tm <- tubemap_layout(g)
  expect_equal(tm$length_only$count, "4 of 8 haplotypes")
  # the file's own reference is the one not counted, whichever track is on top
  other <- read_gfa(own_ends, region = "c:1-30", context = 0, unabridged = FALSE, reference = "S#1#c")
  expect_equal(tubemap_layout(other)$length_only$beside, "R")
  expect_setequal(sub("#c:.*$", "", tm$nodes$name[tm$nodes$abridged]), g$abridged$haplotype)
})

test_that("no message, legend or data says yet or names the file's storage", {
  local_length_only_cut()
  said <- paste(capture.output(g <- cut_own_ends(), type = "message"), collapse = "\n")
  tm <- tubemap_layout(g)
  key <- ggplot2::ggplot_build(autoplot(tm))$plot$scales$get_scales("linetype")$get_labels()
  for (text in stats::na.omit(c(said, key, tm$nodes$label))) {
    expect_no_match(text, "\\b(yet|abridged|expand|steps|not loaded|nodes not shown|skipped|tile|budget)\\b",
                    perl = TRUE)
  }
})

# The cut held to so many steps of haplotypes read in full, which a figure's
# cut has no limit on: what a region too large to read whole returns
local_step_limit <- function(steps, env = parent.frame()) {
  real <- js_call
  local_mocked_bindings(
    js_call = function(fun, args, ...) {
      real(fun, if (fun == "cutWalks") c(args, list(limits = list(unabridgedStepBudget = steps))) else args, ...)
    },
    .env = env
  )
}

test_that("a haplotype read for certain that does not fit is the reader's error, and under auto it is listed as too large", {
  local_step_limit(6)
  expect_error(
    cut_own_ends(unabridged = TRUE),
    "Not every haplotype can be read in full here: 4 of 8 stay length only. Show fewer haplotypes.",
    fixed = TRUE
  )
  expect_error(
    cut_own_ends(unabridged = c("X#1", "Y#1")),
    "Y#1 is too large to read in full here, so it stays length only. Show fewer haplotypes.",
    fixed = TRUE
  )
  expect_error(
    cut_own_ends(unabridged = list(only = "Y#1")),
    "Y#1 is too large to read in full here, so it stays length only.",
    fixed = TRUE
  )
  expect_message(auto <- cut_own_ends(), "3 of 8 haplotypes are drawn as length only over c:1-30", fixed = TRUE)
  expect_equal(auto$abridged$status[match(c("Y#1#c", "S#1#c", "Z#1#c"), auto$abridged$walk)],
               c("tooLarge", "loadable", "loadable"))
  expect_message(named <- cut_own_ends(unabridged = "S#1"), "- Y#1: 40 bp\n- X#1: 30 bp\n- Z#1: 10 bp", fixed = TRUE)
  expect_false("S#1#c" %in% named$abridged$walk)
  expect_equal(named$abridged$status[match(c("Y#1#c", "X#1#c", "Z#1#c"), named$abridged$walk)],
               c("tooLarge", "crowded", "crowded"))
})

test_that("a haplotype left length only to make room for those read in full is status crowded, and the reader's error of its own where it was asked for", {
  local_step_limit(10)
  expect_message(named <- cut_own_ends(unabridged = "S#1"), "3 of 8 haplotypes are drawn as length only over c:1-30", fixed = TRUE)
  expect_equal(unique(named$abridged$status), "crowded")
  expect_equal(tubemap_layout(named)$length_only,
               list(key = "length only: sequence not read", count = "3 of 8 haplotypes",
                    beside = "R"))
  expect_no_message(only <- cut_own_ends(unabridged = list(only = "Y#1")))
  expect_equal(unique(only$abridged$status), "crowded")
  expect_error(
    cut_own_ends(unabridged = c("X#1", "Y#1")),
    "Y#1 stays length only to make room for the haplotypes read in full. Read fewer haplotypes in full.",
    fixed = TRUE
  )
  expect_error(
    cut_own_ends(unabridged = TRUE),
    "Not every haplotype can be read in full here: 4 of 8 stay length only. Read fewer haplotypes in full.",
    fixed = TRUE
  )
})

test_that("haplotypes asked for that are too large and those left to make room get a sentence each", {
  local_step_limit(6)
  expect_error(
    cut_own_ends(unabridged = c("X#1", "Y#1", "S#1", "Z#1")),
    "Y#1 is too large to read in full here, so it stays length only. Show fewer haplotypes. S#1 and Z#1 stay length only to make room for the haplotypes read in full. Read fewer haplotypes in full.",
    fixed = TRUE
  )
})

test_that("a name in unabridged that matches no haplotype of the cut is an error that names it", {
  expect_error(
    cut_own_ends(unabridged = c("S#1", "Zed", "s#1")),
    'No haplotype over c:1-30 matches "Zed" or "s#1" in unabridged: name each by sample ("P"), haplotype ("P#1") or sequence ("P#1#c")',
    fixed = TRUE
  )
  expect_error(cut_own_ends(unabridged = list(only = "S#2")), 'matches "S#2" in unabridged', fixed = TRUE)
  expect_error(cut_own_ends(unabridged = "S#1", haplotypes = "X#1"), 'matches "S#1" in unabridged', fixed = TRUE)
})

# Every byte range a cut that reads no haplotype in full does not ask for
# fails, as a network that drops while the rest of each haplotype is read
local_unreadable_rest <- function(env = parent.frame()) {
  real <- fetch_range
  read <- character()
  key <- function(start, end) paste(start, end)
  with_mocked_bindings(
    cut_own_ends(unabridged = FALSE),
    fetch_range = function(path, start, end) {
      read <<- c(read, key(start, end))
      real(path, start, end)
    }
  )
  local_mocked_bindings(
    fetch_range = function(path, start, end) {
      if (key(start, end) %in% read) real(path, start, end) else stop("network down")
    },
    .env = env
  )
}

test_that("a haplotype whose sequence could not be read is status failed, said so under auto and an error where it was asked for", {
  local_unreadable_rest()
  said <- capture.output(auto <- cut_own_ends(), type = "message")
  expect_equal(unique(auto$abridged$status), "failed")
  expect_equal(said[1], "4 of 8 haplotypes are drawn as length only over c:1-30: the sequence there was not read, to keep the cut small.")
  expect_equal(said[7:10], sprintf("%s's sequence could not be read (network down).", c("Y#1", "X#1", "S#1", "Z#1")))
  expect_true(any(auto$nodes$abridged))
  expect_error(
    cut_own_ends(unabridged = "S#1"),
    "S#1's sequence could not be read (network down), so it stays length only.",
    fixed = TRUE
  )
  expect_error(
    cut_own_ends(unabridged = TRUE),
    "The sequence of Y#1 and 4 others could not be read (network down), so they stay length only.",
    fixed = TRUE
  )
  expect_no_message(cut_own_ends(unabridged = FALSE))
})

test_that("list(only = ) reads the haplotypes it names and no others, and says nothing of the rest", {
  expect_no_message(g <- cut_own_ends(unabridged = list(only = c("S#1", "X"))))
  expect_setequal(g$abridged$walk, c("Y#1#c", "Z#1#c"))
  expect_false(any(startsWith(g$nodes$name[g$nodes$abridged], "S#1")))
  expect_equal(tubemap_layout(g)$length_only$count, "2 of 8 haplotypes")
  for (bad in list(list(only = character()), list(only = NA_character_), list(only = 1), list("S#1"),
                   list(only = "S#1", others = "X#1"), list())) {
    expect_error(cut_own_ends(unabridged = bad), "or `list(only = )` such a vector, to read no others", fixed = TRUE)
  }
})

test_that("a lone \"all\" or \"none\" in any case is TRUE or FALSE, and among several names is a name", {
  expect_no_message(none <- cut_own_ends(unabridged = "None"))
  expect_equal(none, cut_own_ends(unabridged = FALSE))
  expect_equal(cut_own_ends(unabridged = "ALL"), cut_own_ends(unabridged = TRUE))
  local_step_limit(6)
  expect_error(cut_own_ends(unabridged = "all"), "Not every haplotype can be read in full here", fixed = TRUE)
  expect_error(cut_own_ends(unabridged = c("S#1", "none")), 'matches "none" in unabridged', fixed = TRUE)
  expect_error(read_gfa("graph.gfa", unabridged = "none"), "`unabridged` reads haplotypes of a `region`")
})

test_that("unabridged reaches the reader as its own values, never as a logical", {
  expect_equal(unabridged_option("Auto"), "auto")
  expect_equal(unabridged_option(TRUE), "all")
  expect_equal(unabridged_option(FALSE), "none")
  expect_equal(unabridged_option("HG002"), list("HG002"))
  expect_equal(unabridged_option(c("HG002", "auto")), list("HG002", "auto"))
  expect_equal(unabridged_option("All"), "all")
  expect_equal(unabridged_option("NONE"), "none")
  expect_equal(unabridged_option(c("all", "none")), list("all", "none"))
  expect_equal(unabridged_option(list(only = "HG002")), list(only = list("HG002")))
})

test_that("unabridged takes the haplotypes to read in full by sample, haplotype or sequence, and reads the rest as auto does", {
  expect_no_message(named <- cut_own_ends(unabridged = c("S#1", "X#1#c", "V")))
  expect_equal(nrow(named$abridged), 0)
  expect_equal(named, cut_own_ends())
  expect_equal(cut_own_ends(unabridged = "AUTO"), cut_own_ends())
})

test_that("unabridged is refused when it names nothing to read, is \"true\" or \"false\", or there is no region", {
  for (bad in list(NA, NULL, 1, character(), NA_character_, "", c(TRUE, FALSE))) {
    expect_error(cut_own_ends(unabridged = bad), '`unabridged` is "auto", TRUE or "all", FALSE or "none", a character vector of the haplotypes to read in full', fixed = TRUE)
  }
  expect_error(cut_own_ends(unabridged = "true"), '`unabridged = "true"` is a string: give `unabridged = TRUE`', fixed = TRUE)
  expect_error(cut_own_ends(unabridged = "False"), '`unabridged = "False"` is a string: give `unabridged = FALSE`', fixed = TRUE)
  expect_error(read_gfa("graph.gfa", unabridged = TRUE), "`unabridged` reads haplotypes of a `region`")
})

test_that("a stretch not read is one hollow box, solid-rimmed and pale grey, that says its length where it is wide enough, under a key that counts the haplotypes", {
  g <- cut_own_ends(unabridged = FALSE)
  tm <- tubemap_layout(g)
  hollow <- tm$nodes[tm$nodes$abridged, ]
  expect_setequal(hollow$name, c("S#1#c:12-70022", "X#1#c:12-42", "Y#1#c:6-46", "Z#1#c:24-34"))
  expect_setequal(unique(tm$outlines$name[tm$outlines$abridged]), hollow$name)
  expect_equal(hollow$label[match(c("S#1#c:12-70022", "X#1#c:12-42", "Z#1#c:24-34"), hollow$name)],
               c("70 kb \u00b7 length only", "30 bp", "10 bp"))
  expect_equal(hollow$sequence_length[hollow$name == "S#1#c:12-70022"], 70010)
  expect_lt(max(hollow$pixel_width), 200)
  p <- ggplot2::autoplot(tm)
  built <- ggplot2::ggplot_build(p)
  scale <- built$plot$scales$get_scales("linetype")
  expect_equal(scale$get_labels(), "length only: sequence not read\nin 4 of 8 haplotypes besides R",
               ignore_attr = TRUE)
  expect_equal(scale$get_limits(), "abridged")
  marks <- Filter(function(d) "abridged" %in% d$linetype || "solid" %in% d$linetype, built$data)
  boxes <- marks[[1]]
  expect_equal(unique(boxes$linetype), "solid")
  expect_equal(unique(boxes$fill), "#f0f0f0")
  expect_equal(unique(boxes$colour), "#8a8a8a")
  read <- tubemap_layout(cut_own_ends())
  expect_false(any(read$outlines$abridged))
  expect_null(read$length_only)
  expect_null(ggplot2::autoplot(read)$scales$get_scales("linetype"))
})

test_that("a folded map counts a haplotype whose sequence was not read as one whose was, with no hollow box", {
  for (cluster in c(FALSE, TRUE)) {
    g <- cut_own_ends(unabridged = FALSE, fold = 15, cluster = cluster)
    read <- cut_own_ends(unabridged = TRUE, fold = 15, cluster = cluster)
    expect_true(g$fold$folded)
    expect_gt(nrow(g$abridged), 0)
    expect_false(any(g$nodes$abridged))
    # a node is named by the first walk's own, and a stretch not read has a name of its own
    unnamed <- function(branches) branches[setdiff(names(branches), c("nodes", "from", "to"))]
    expect_equal(unnamed(g$branches), unnamed(read$branches))
    expect_equal(g$tubes, read$tubes)
  }
  tm <- tubemap_layout(g)
  expect_null(tm$length_only)
  expect_match(ggplot2::autoplot(tm)$labels$caption, "Sequence not read is drawn by its length", fixed = TRUE)
  expect_no_match(ggplot2::autoplot(tubemap_layout(read))$labels$caption, "not read")
  common <- cut_own_ends(unabridged = FALSE, fold = 15, min_haplotypes = 3)
  expect_true(all(common$abridged$walk %in% common$fold$hidden$walks))
  expect_no_match(ggplot2::autoplot(tubemap_layout(common))$labels$caption, "not read")
})

test_that("a message of a folded graph says that sequence not read is folded by its length", {
  local_step_limit(0)
  expect_message(cut_own_ends(fold = 15), "haplotypes are folded by length alone over c:1-30", fixed = TRUE)
  expect_message(cut_own_ends(), "haplotypes are drawn as length only over c:1-30", fixed = TRUE)
})
