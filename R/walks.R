# A region of a walk file, cut in V8 by @gmod/gfa-tabix, which reads the
# file's directory by its name with .idx after it
cut_walks <- function(path, region, haplotypes, unabridged = "auto", context = NULL,
                      fold = NULL, cluster = FALSE, min_haplotypes = NULL) {
  check_walk_file(path)
  json <- js_call(
    "cutWalks",
    c(
      list(file = path, region = region, unabridged = unabridged_option(unabridged)),
      if (!is.null(context)) list(context = context),
      if (length(haplotypes)) list(haplotypes = as.list(haplotypes)),
      if (!is.null(fold)) list(fold = fold, cluster = cluster),
      if (!is.null(min_haplotypes)) list(minHaplotypes = min_haplotypes),
      parse_region(region)
    ),
    await = TRUE
  )
  out <- jsonlite::fromJSON(json, simplifyVector = FALSE)
  drawn <- if (is.null(out$drawn)) vapply(out$tracks, `[[`, "", "name") else unlist(out$drawn)
  absent <- left_out(haplotypes, drawn, as_frame(out$absent))
  warn_absent(absent, region)
  warn_unfolded(out$fold, region)
  if (fills(unabridged) && !is.null(out$abridged$message)) message(out$abridged$message)
  if (!is.null(out$fold$hidden)) {
    out$fold$hidden$walks <- as.character(unlist(out$fold$hidden$walks))
  }
  nodes <- out$nodes
  c(list(
    nodes = data.frame(
      name = unlist(nodes$name),
      seq = vapply(nodes$seq, function(s) if (is.null(s)) NA_character_ else s, ""),
      sequence_length = as.numeric(unlist(nodes$sequence_length)),
      abridged = if (is.null(nodes$abridged)) FALSE else as.logical(unlist(nodes$abridged)),
      stringsAsFactors = FALSE
    ),
    tracks = lapply(out$tracks, function(t) {
      t$sequence <- unlist(t$sequence)
      if (!is.null(t$haplotypes)) t$haplotypes <- unlist(t$haplotypes)
      t
    }),
    left_out = data.frame(
      haplotype = as.character(names(absent)),
      reason = as.character(ifelse(vapply(absent, nrow, 0L) > 0,
                                   "no step on the reference here",
                                   "no walk near here in the file")),
      stringsAsFactors = FALSE
    ),
    abridged = abridged_frame(out$abridged, out$tracks[[1]]$name)
  ), if (!is.null(out$fold)) {
    list(fold = out$fold, branches = branch_frame(out$branches),
         tubes = tube_frame(out$tubes), walks = walk_frame(out$walks))
  })
}

# A lone word in any case; among several names it is a name
is_word <- function(unabridged, word) {
  is.character(unabridged) && length(unabridged) == 1 && !is.na(unabridged) &&
    tolower(unabridged) == word
}

is_auto <- function(unabridged) is_word(unabridged, "auto")

names_haplotypes <- function(x) {
  is.character(x) && length(x) > 0 && !anyNA(x) && all(nzchar(x))
}

is_only <- function(unabridged) {
  is.list(unabridged) && identical(names(unabridged), "only") &&
    names_haplotypes(unabridged$only)
}

# Whether the haplotypes not named are read in full where they fit, so one
# left length only is worth a message
fills <- function(unabridged) {
  is.character(unabridged) && !is_word(unabridged, "all") && !is_word(unabridged, "none")
}

check_unabridged <- function(unabridged, region) {
  names <- names_haplotypes(unabridged)
  if (names && length(unabridged) == 1 && tolower(unabridged) %in% c("true", "false")) {
    stop(
      sprintf("`unabridged = \"%s\"` is a string: give `unabridged = %s`.",
              unabridged, toupper(unabridged)),
      call. = FALSE
    )
  }
  if (!isTRUE(unabridged) && !isFALSE(unabridged) && !names && !is_only(unabridged)) {
    stop(
      "`unabridged` is \"auto\", TRUE or \"all\", FALSE or \"none\", a character vector of the haplotypes to read in full, each a sample (\"HG002\"), a haplotype (\"HG002#1\") or one of its sequences (\"HG002#1#chr6\"), or `list(only = )` such a vector, to read no others.",
      call. = FALSE
    )
  }
  if (is.null(region) && !is_auto(unabridged)) {
    stop("`unabridged` reads haplotypes of a `region` cut from a walk file; give both.",
         call. = FALSE)
  }
}

# R's `unabridged` as gfa-tabix's option of that name, which takes names as
# an array, however many there are
unabridged_option <- function(unabridged) {
  if (is_auto(unabridged)) {
    "auto"
  } else if (isTRUE(unabridged) || is_word(unabridged, "all")) {
    "all"
  } else if (isFALSE(unabridged) || is_word(unabridged, "none")) {
    "none"
  } else if (is.character(unabridged)) {
    as.list(unabridged)
  } else {
    list(only = as.list(unabridged$only))
  }
}

# Each stretch of sequence the cut did not read, with how many haplotypes the
# cut holds beside it
# `reference` is the file's own, which the count of haplotypes leaves out
# whichever track a map draws first
abridged_frame <- function(abridged, reference) {
  structure(
    data.frame(
      walk = as.character(unlist(abridged$walk)),
      haplotype = as.character(unlist(abridged$haplotype)),
      bp = as.numeric(unlist(abridged$bp)),
      status = as.character(unlist(abridged$status)),
      stringsAsFactors = FALSE
    ),
    haplotypes = abridged$haplotypes,
    reference = sub("#.*", "", reference)
  )
}

# A window graph-fold hands back as it came is drawn unfolded, and says why
warn_unfolded <- function(fold, region) {
  if (!is.null(fold) && !fold$folded) {
    warning(
      sprintf("%s is drawn unfolded: %s.", region, fold$reason),
      call. = FALSE
    )
  }
}

# The branches graph-fold kept, one row each in reference order, with a
# label for each and one for the group of near branches it is in, which
# geom_tubemap_branches() prints
branch_frame <- function(branches) {
  lists <- c("nodes", "tracks")
  out <- as_frame(branches[setdiff(names(branches), lists)])
  if (nrow(out) == 0) {
    out <- data.frame(
      kind = character(), form = character(),
      inserted_bp = numeric(), deleted_bp = numeric(),
      ref_start = numeric(), ref_end = numeric(), haplotypes = numeric(),
      anchored = logical(), open = logical(), beyond = numeric(),
      from = character(), to = character(),
      cluster_members = numeric(), cluster_min_length = numeric(),
      cluster_max_length = numeric(), crossing = numeric(),
      label = character(), group = integer(), group_label = character(),
      group_hidden = numeric(),
      stringsAsFactors = FALSE
    )
  }
  out$from <- as.character(out$from)
  out$to <- as.character(out$to)
  out$beyond <- as.numeric(out$beyond)
  out$crossing <- as.numeric(out$crossing)
  out$cluster <- !is.na(out$cluster_members)
  out$nodes <- I(lapply(branches$nodes, function(n) as.character(unlist(n))))
  out$tracks <- I(lapply(branches$tracks, function(t) as.integer(unlist(t))))
  out
}

# What each folded track stands for and hides; no rows for a graph not folded
tube_frame <- function(tubes) {
  out <- as_frame(tubes)
  if (nrow(out) == 0) {
    out <- as.data.frame(c(
      list(name = character(), track = integer()),
      lapply(tubes[setdiff(names(tubes), c("name", "track", "label"))], function(x) numeric()),
      list(label = character())
    ), stringsAsFactors = FALSE)
  }
  out
}

# Where each haplotype's own bases lie on the folded nodes, which its folded
# track does not say; NULL for a graph not folded
walk_frame <- function(json) {
  if (!is.null(json)) {
    out <- as_frame(jsonlite::fromJSON(json))
    out$walk <- as.character(out$walk)
    out$node <- as.character(out$node)
    out
  }
}

of_haplotype <- function(names, haplotype) {
  names <- as.character(names)
  names == haplotype | startsWith(names, paste0(haplotype, "#"))
}

bp <- function(x) format(x, big.mark = ",", scientific = FALSE, trim = TRUE)

# What a walk does where it leaves the reference and rejoins it, from the
# cut's departures for it: the one leaving and rejoining nearest the region,
# and how many there are where a walk jumps across it more than once
departure_text <- function(d) {
  d <- unique(d[c("from", "to", "own_bp", "missing_bp", "switch")])
  if (nrow(d) == 0) {
    return("no walk near the region in the file")
  }
  d <- d[order(d$to - d$from), ]
  sprintf(
    "leaves the reference after %s and rejoins it at %s%s, with %s%s",
    bp(d$from[1]), bp(d$to[1] + 1), if (d$switch[1]) " on the other strand" else "",
    if (d$own_bp[1] == 0) {
      "no sequence of its own between"
    } else {
      paste0(bp(d$own_bp[1]), " bp of its own between",
             if (d$missing_bp[1] > 0) paste0(", ", bp(d$missing_bp[1]), " bp of it not in the graph"))
    },
    if (nrow(d) > 1) sprintf(", the shortest of its %d jumps across the region", nrow(d)) else ""
  )
}

# The haplotypes asked for, or with none asked every one the cut holds a
# departure of, that get no track, each with its departures across the region
left_out <- function(haplotypes, names, absent) {
  asked <- if (length(haplotypes)) {
    haplotypes
  } else {
    unique(sub("^([^#]*#[^#]*)#.*$", "\\1", absent$name))
  }
  missing <- asked[!vapply(asked, function(h) any(of_haplotype(names, h)), logical(1))]
  lapply(stats::setNames(missing, missing), function(h) {
    absent[of_haplotype(absent$name, h), , drop = FALSE]
  })
}

# A haplotype left out says what each does over the region instead, and the
# context that would reach where it leaves or rejoins
warn_absent <- function(rows, region) {
  if (length(rows)) {
    missing <- names(rows)
    text <- vapply(rows, departure_text, "")
    lines <- vapply(unique(text), function(t) {
      sprintf("- %s: %s", paste(missing[text == t], collapse = ", "), t)
    }, "")
    locus <- parse_region(region)
    reach <- unlist(lapply(rows, function(d) {
      if (nrow(d)) min(locus$start - d$from, d$to - locus$end)
    }))
    hint <- if (length(reach)) {
      sprintf("\n`context = %.0f` reaches where each leaves or rejoins the reference, to draw them.",
              ceiling(max(reach) / 1000) * 1000)
    } else {
      ""
    }
    warning(
      sprintf("No track for haplotypes with no step on the reference over %s:\n%s%s",
              region, paste(lines, collapse = "\n"), hint),
      call. = FALSE
    )
  }
}

is_walk_file <- function(path) grepl("\\.walks(\\.bed)?\\.gz$", bare_name(path))

check_walk_file <- function(path) {
  if (!is_walk_file(path)) {
    stop(
      sprintf("`region` cuts a gfa-to-tabix walk file, a .walks.gz; %s is not one", path),
      call. = FALSE
    )
  }
  if (grepl("\\.walks\\.bed\\.gz$", bare_name(path))) {
    stop(
      sprintf(
        "%s is an older walk file, which ggtubemap no longer reads: rebuild it with gfa-to-tabix 5.0 or later, which writes a .walks.gz and its .walks.gz.idx",
        path
      ),
      call. = FALSE
    )
  }
  directory <- beside(path, ".idx")
  if (!exists_at(directory)) {
    stop(sprintf("%s does not exist", directory), call. = FALSE)
  }
}
