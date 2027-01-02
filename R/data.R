#' Example graphs
#'
#' Graphs from sequenceTubeMap's demos and test suite, with nodes, haplotype
#' tracks and reads as the viewer extracts them from vg.
#'
#' - `example-6`: a 3 kb region across 9 assemblies, with 5 reads
#' - `brca1`: one reference path through BRCA1 under 161 reads
#' - `hla-a`: 171 bp at the end of HLA-A exon 3 in GRCh38, CHM13 and
#'   HG00408#1, cut from the HPRC chr6 walk file, under 79 NA12878 reads that
#'   vg giraffe mapped to the graph of the whole gene.
#'   `tools/hla-a-example.R`, in the package's repository, builds it
#' - `hla-a-grch38`: the same reads mapped to GRCh38 alone, under its path
#' - `micb-kir3dl1`: 91 HPRC haplotypes, PanSN-named
#' - `hprc-chrM`: 43 HPRC mitochondrial haplotypes and 79 reads
#'
#' @param name Which graph.
#' @return A list of `nodes`, `tracks` and `reads` for [tubemap_layout()].
#' @export
#' @examples
#' g <- tubemap_example("micb-kir3dl1")
#' length(g$tracks)
tubemap_example <- function(name = c("example-6", "brca1", "hla-a", "hla-a-grch38", "micb-kir3dl1",
                                     "hprc-chrM")) {
  name <- match.arg(name)
  path <- system.file("extdata", paste0(name, ".json"), package = "ggtubemap")
  graph <- jsonlite::fromJSON(path, simplifyVector = FALSE)
  graph
}

#' Read a GFA file
#'
#' Reads the segments and the paths (`P` lines) and walks (`W` lines) of a GFA
#' 1.0 or 1.1 file, for [tubemap_layout()]. Links are not needed: the layout
#' follows the paths. A walk is named in PanSN form, `sample#haplotype#contig`.
#'
#' Each track's `index_of_first_base`, the coordinate the ruler starts from,
#' 0-based as in sequenceTubeMap's tracks and GFA's walks, is a walk's start,
#' or the start in a path named as a subpath (`name[start-end]` or
#' `name:start-end`), or else 0. The ruler and [tubemap_x()] count from 1.
#'
#' With `region`, `path` is a [gfa-to-tabix](https://github.com/GMOD/gfa-to-tabix)
#' `--walks` file, a `.walks.gz` with its `.walks.gz.idx` directory beside it,
#' local or a URL, such as the HPRC release 2.1 walk file the JBrowse HPRC demo
#' hosts. gfa-to-tabix 5.0 and later write these, in walk format 8. Range
#' requests fetch only the blocks the region needs, and the reference sample's
#' walk comes first.
#'
#' @param path A GFA file, optionally gzipped, local or a URL; or a
#'   gfa-to-tabix 5.0 `.walks.gz` file with `region`.
#' @param reference The name of the path to draw as the reference, which the
#'   layout puts first. By default the first path in the file.
#' @param region On a walk file, the locus to cut, such as
#'   `"chr6:160,653,940-160,654,130"`.
#' @param haplotypes On a walk file, the `sample#haplotype` walks to keep,
#'   every one when `NULL`. One with no step on the reference over `region`
#'   gets no track: a warning says where it leaves the reference and rejoins
#'   it, and the `context` that would draw it, and [autoplot.tubemap()] names
#'   it under the map.
#' @param unabridged On a walk file, which haplotypes to read in full. Where
#'   haplotypes carry long extra sequence, such as a repeat array, a region
#'   can be too large to read whole. `read_gfa()` reads as many haplotypes in
#'   full as it can, and of the rest of that sequence it reads only the
#'   length, which the map draws as hollow boxes.
#'   - `"auto"`, the default, reads as many haplotypes in full as fit the
#'     size a browser draws, the smallest first
#'   - a character vector reads the haplotypes it names for certain, each by
#'     sample (`"HG002"`), haplotype (`"HG002#1"`) or sequence
#'     (`"HG002#1#chr6"`), then as many of the others as fit, as `"auto"` does
#'   - `list(only = )` such a vector reads the haplotypes it names for
#'     certain and no others, as `list(only = "HG002#1")`
#'   - `TRUE` reads every one for certain, which can be slow
#'   - `FALSE` reads none; a lone `"all"` or `"none"` is `TRUE` or `FALSE`
#'
#'   A message lists the haplotypes `"auto"` or a character vector left
#'   length only. Nothing is said where every one was read, or with `FALSE`
#'   or `list(only = )`, which ask for that. A haplotype read for certain
#'   that is too large to read, or whose sequence could not be read, is an
#'   error, and so is a name that matches no haplotype of the cut. A stretch
#'   not read is one node of its length with no sequence, `TRUE` in the
#'   `abridged` column of `nodes`. With `fold` it has no node of its own: the
#'   fold goes by length, so its haplotype counts among those with a variant at
#'   its place, as it would if the sequence were read.
#' @param context On a walk file, bp of reference kept past each end of
#'   `region`. `NULL` keeps what the browser readers keep, gfa-tabix's
#'   `WALK_CONTEXT`.
#' @param fold On a walk file, the size in bp at which a variant is kept, such
#'   as `1000`; `NULL` draws the graph as it is. Every smaller bubble is
#'   merged into the reference, so the nodes are the stretches of reference
#'   between the breakpoints of the variants kept, and walks that then take
#'   the same steps become one track whose `count` counts them. A graph whose
#'   reference passes a node more than once, as a pggb graph's can, is not
#'   folded: a warning says so and the graph comes back as it is.
#' @param cluster With `fold`, draw every allele of one site that carries
#'   sequence of its own as one branch, at any length, whose label gives the
#'   range of lengths it stands for and how many alleles. Sequence a walk holds
#'   between two stretches of reference it reads out of order, a `junction`,
#'   joins where its lengths are less than `fold` apart or within a tenth of the
#'   longer. Each walk still leaves and rejoins the reference where it does.
#' @param min_haplotypes With `fold`, draw only the tracks of this many
#'   haplotypes or more, beside the reference's, and the variants those carry;
#'   `NULL`, the default, draws every one. It is for a window with more rare
#'   tracks than a figure can tell apart: `3` leaves out those of one haplotype
#'   or two. [autoplot.tubemap()]'s caption says how many haplotypes and
#'   variants are left out, and a variant's label still counts every haplotype
#'   that has it.
#' @return A list of `nodes` (a data frame of `name` and `seq`, or
#'   `sequence_length` where a segment's sequence is `*`) and `tracks`, and
#'   from a walk file `left_out`, a data frame of each `haplotype` that got no
#'   track and the `reason`, and `abridged`, a data frame of each `walk` with
#'   sequence not read: its `haplotype`, the `bp` not read and the `status`,
#'   `"loadable"` where naming the haplotype in `unabridged` is likely to
#'   read it, `"tooLarge"` where the region is too large for it,
#'   `"crowded"` where it was left to make room for those read in full, or
#'   `"failed"` where reading it failed. Its `haplotypes` attribute is how
#'   many haplotypes the cut holds beside the reference.
#'   There `nodes` has an `abridged` column too, `TRUE` for a stretch not read.
#'
#'   With `fold`, also `fold`, a list of whether the graph was `folded`, the
#'   `reason` when it was not, the `threshold`, `cluster`, `min_haplotypes` and
#'   the `haplotypes` counted, and `branches`, a data frame of the variants kept, in reference
#'   order. Where `min_haplotypes` leaves a track out, `hidden` in `fold` is a
#'   list of how many `tracks`, `haplotypes` and `branches` are not drawn, how
#'   many haplotypes beside the reference and branches there are in all,
#'   `of_haplotypes` and `of_branches`, and the names of the `walks` with
#'   nothing drawn. The columns of `branches` are:
#'   - `kind`, one of `insertion`, `deletion`, `inversion` and `other`; an
#'     `other` with both `inserted_bp` and `deleted_bp` is a replacement. A
#'     `deletion` is a stretch of the reference that the walk skips; the
#'     haplotype can have a copy of it elsewhere, so its label says "skips"
#'   - `form`, what it is: `detour`, `departure`, `walk-end`, `repeat`,
#'     `out-of-order`, `inversion`, `strand-switch`, `overhang` or `junction`,
#'     as graph-fold names them; `label` names an `other` by its form
#'   - `inserted_bp` and `deleted_bp`
#'   - `ref_start` and `ref_end`, the first and last base of the reference it
#'     takes the place of, 1-based; an insertion, between two bases, has the
#'     base before it as `ref_end` and the one after as `ref_start`
#'   - `haplotypes`, how many carry it, and `tracks`, which of the folded
#'     tracks do
#'   - `crossing`, how many haplotypes aside from the reference's have a walk
#'     across its site, as a VCF's `AN` counts them, where that is fewer than
#'     the fold took, and `NA` where every one does
#'   - `anchored`, `FALSE` for a branch with no node or step of its own to
#'     label, such as a walk that ends inside the window
#'   - `open`, for an inversion the cut runs through or a branch that
#'     continues past the window, and `beyond`, where on the reference such
#'     a branch's far end is: it leaves or rejoins the reference after that
#'     base
#'   - `nodes`, the nodes that are its box, and `from` and `to`, the nodes on
#'     either side of it
#'   - `cluster`, and for a cluster `cluster_members`, the alleles it joins,
#'     and `cluster_min_length` and `cluster_max_length`
#'   - `label`, its kind, size and carriers in words, such as
#'     `"skips 45.5 kb, 306 haplotypes"`, and
#'     `"skips 45.5 kb, 263 of 406 spanning haplotypes"` where fewer
#'     haplotypes than the fold took cross its site, so the carriers are
#'     counted among those that do
#'   - `group`, a number shared by branches of one `form` and `kind` with like
#'     sizes and breakpoints within 50 bp, as where one variant ends a few bases
#'     apart in different haplotypes, and `group_label`, the label of the group,
#'     such as `"skips 4 kb to 4.1 kb (3 nearby alleles), 12 haplotypes"`, or
#'     of a branch alone in its group the same as `label`.
#'     [geom_tubemap_branches()] prints one label for each group. Number the
#'     groups apart before the layout, as
#'     `g$branches$group <- seq_len(nrow(g$branches))`, for a label on each
#'     branch
#'   - `group_hidden`, how many of its group `min_haplotypes` leaves out, which
#'     `group_label` still counts
#'
#'   A folded track stands for every haplotype that takes its steps, and
#'   lists them in `haplotypes`; its `name` is their count. They share its
#'   route and orientation and nothing under the threshold, which `tubes`
#'   counts, a row per track: `haplotypes`, and the least, median and most bp
#'   by which a haplotype differs from the nodes drawn (`folded_away_bp_min`,
#'   `folded_away_bp_median`, `folded_away_bp_max`), with its two halves, the
#'   bp inserted and skipped, in the `inserted_bp_` and `skipped_bp_` columns,
#'   and a `label` that says so in words.
#'
#'   `walks` is where each haplotype's own bases lie on the folded nodes, which
#'   [tubemap_layout()]'s `haplotype_genes` are placed by: the `length` bases
#'   from `start`, 0-based, on the contig `walk` lie on `node` from the offset
#'   `from` to `to`, counting down where the walk reads the node in `reverse`.
#'   Bases merged into the reference have `from` equal to `to`, or the bases
#'   they stand in place of.
#' @export
#' @examples
#' \dontrun{
#' walks <- "https://jbrowse.org/demos/hprc/hprc-v2.1-mc-grch38-f8.GRCh38.walks.gz"
#' g <- read_gfa(walks, region = "chr6:160,653,940-160,654,130",
#'               haplotypes = c("HG00097#1", "HG00133#2"))
#'
#' # a 45.5 kb stretch that 306 haplotypes skip, with everything under 1 kb folded away
#' del <- read_gfa(walks, region = "chr1:72,298,000-72,349,000", fold = 1000,
#'                 cluster = TRUE)
#' del$branches
#' }
read_gfa <- function(path, reference = NULL, region = NULL, haplotypes = NULL,
                     unabridged = "auto", context = NULL, fold = NULL,
                     cluster = FALSE, min_haplotypes = NULL) {
  check_fold(fold, cluster, min_haplotypes, region, reference)
  check_unabridged(unabridged, region)
  if (!is.null(region)) {
    return(order_tracks(
      cut_walks(path, region, haplotypes, unabridged, context, fold, cluster,
                min_haplotypes),
      reference
    ))
  }
  if (is_walk_file(path)) {
    stop("A walk file holds a whole genome's graph; give the `region` to cut.",
         call. = FALSE)
  }
  lines <- read_lines(path)
  # links and the rest are not split, as a graph has more of them than segments
  records <- function(kind) {
    strsplit(lines[startsWith(lines, paste0(kind, "\t"))], "\t", fixed = TRUE)
  }

  segments <- records("S")
  seq <- vapply(segments, `[`, "", 3)
  unread <- which(seq == "*")
  sequence_length <- nchar(seq)
  sequence_length[unread] <- vapply(segments[unread], function(f) {
    tag <- grep("^LN:i:", f[-(1:3)], value = TRUE)
    if (length(tag) == 0) NA_real_ else as.numeric(sub("^LN:i:", "", tag[1]))
  }, 0)
  seq[unread] <- NA
  nodes <- data.frame(name = vapply(segments, `[`, "", 2), seq = seq,
                      sequence_length = sequence_length, stringsAsFactors = FALSE)
  unsized <- nodes$name[is.na(nodes$sequence_length)]
  if (length(unsized)) {
    stop(sprintf("Segment %s has neither a sequence nor an LN tag.", unsized[1]),
         call. = FALSE)
  }

  paths <- lapply(records("P"), function(f) {
    list(name = f[2], sequence = path_steps(f[3]), index_of_first_base = path_start(f[2]))
  })
  walks <- lapply(records("W"), function(f) {
    list(name = paste(f[2], f[3], f[4], sep = "#"), sequence = walk_steps(f[7]),
         index_of_first_base = if (f[5] == "*") NA_real_ else as.numeric(f[5]))
  })
  tracks <- c(paths, walks)
  if (length(tracks) == 0) {
    stop("The GFA has no P or W lines to draw.", call. = FALSE)
  }
  order_tracks(list(nodes = nodes, tracks = tracks), reference)
}

# The steps of a P line, `1+,2-`, and of a W line, `>1<2`, as a track's
# sequence, `1` and `-2`
path_steps <- function(text) {
  steps <- strsplit(text, ",", fixed = TRUE)[[1]]
  reverse <- endsWith(steps, "-")
  names <- substr(steps, 1, nchar(steps) - 1)
  names[reverse] <- paste0("-", names[reverse])
  names
}

walk_steps <- function(text) {
  marked <- gsub(">", "\t", gsub("<", "\t-", text, fixed = TRUE), fixed = TRUE)
  strsplit(marked, "\t", fixed = TRUE)[[1]][-1]
}

check_fold <- function(fold, cluster, min_haplotypes, region, reference) {
  if (!is.null(fold)) {
    if (!is.numeric(fold) || length(fold) != 1 || is.na(fold) || fold < 1) {
      stop("`fold` is the size in bp at which a variant is kept, such as 1000.",
           call. = FALSE)
    }
    if (is.null(region)) {
      stop("`fold` folds a `region` cut from a walk file; give both.", call. = FALSE)
    }
    if (!is.null(reference)) {
      stop("`fold` folds onto the walk file's reference, so it takes no `reference`.",
           call. = FALSE)
    }
  }
  if (!isTRUE(cluster) && !isFALSE(cluster)) {
    stop("`cluster` is TRUE or FALSE.", call. = FALSE)
  }
  if (cluster && is.null(fold)) {
    stop("`cluster` joins the branches `fold` keeps; give `fold` too.", call. = FALSE)
  }
  if (!is.null(min_haplotypes)) {
    if (!is.numeric(min_haplotypes) || length(min_haplotypes) != 1 || is.na(min_haplotypes) ||
        min_haplotypes < 1) {
      stop("`min_haplotypes` is the fewest haplotypes a track drawn has, such as 3.",
           call. = FALSE)
    }
    if (is.null(fold)) {
      stop("`min_haplotypes` picks among the tracks `fold` makes; give `fold` too.",
           call. = FALSE)
    }
  }
}

order_tracks <- function(graph, reference) {
  if (is.null(reference)) {
    return(graph)
  }
  tracks <- graph$tracks
  first <- which(vapply(tracks, `[[`, "", "name") == reference)
  if (length(first) == 0) {
    stop(sprintf("No path named '%s'.", reference), call. = FALSE)
  }
  graph$tracks <- c(tracks[first[1]], tracks[-first[1]])
  graph
}

# The start of a subpath, named `name[start-end]` as vg writes it or
# `name:start-end` as odgi does, and otherwise 0
path_start <- function(name) {
  m <- regmatches(name, regexec("(\\[|:)([0-9]+)(-[0-9]+)?\\]?$", name))[[1]]
  if (length(m) == 0) 0 else as.numeric(m[3])
}
