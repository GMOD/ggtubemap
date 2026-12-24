# Genes on the haplotypes' own contigs, drawn along each haplotype's walk as
# the reference's are along the ruler

haplotype_of <- function(walk) sub("^([^#]*#[^#]*)#.*$", "\\1", walk)

# The contig of a PanSN walk name, or the whole of any other name
contig_alone <- function(walk) sub("^[^#]*#[^#]*#", "", walk)

# The haplotypes' walks that have coordinates, by name. A folded graph's tracks
# each stand for several, which its `walks` table names
placed_walks <- function(graph, tracks) {
  names <- if (is.null(graph$walks)) {
    placed <- Filter(function(t) !is.null(t$indexOfFirstBase) && !is.null(t$name), tracks[-1])
    vapply(placed, function(t) as.character(t$name), "")
  } else {
    graph$walks$walk
  }
  setdiff(unique(without_range(names)), reference_name(tracks))
}

reference_name <- function(tracks) without_range(as.character(tracks[[1]]$name %||% ""))

# The walk each contig of a gene file names, as the walk does or by the contig
# alone, or NA. A contig alone that several walks have, the reference's among
# them, would put a gene on a haplotype it may not be from
walks_named <- function(contigs, walks, reference) {
  known <- unique(contigs)
  alone <- contig_alone(walks)
  is_reference <- known %in% contig_alone(reference)
  found <- lapply(without_range(known), function(contig) {
    if (contig %in% walks) contig else walks[which(alone == contig)]
  })
  shared <- !without_range(known) %in% walks & lengths(found) > 0 &
    (lengths(found) > 1 | is_reference)
  if (any(shared)) {
    has <- c(if (is_reference[shared][1]) reference, found[shared][[1]])
    stop(sprintf(
      "`haplotype_genes` has genes on %s, which %d walks here have: name each contig as its walk does, such as \"%s\".",
      known[shared][1], length(has), has[length(has)]
    ), call. = FALSE)
  }
  vapply(found, function(f) if (length(f)) f else NA_character_, "")[match(contigs, known)]
}

warn_no_haplotype <- function(contigs, walks, reference) {
  on_reference <- without_range(contigs) %in% c(reference, contig_alone(reference))
  warning(
    if (any(on_reference)) {
      sprintf("`haplotype_genes` has genes on %s, the reference: give those as `genes`.",
              contigs[on_reference][1])
    } else {
      sprintf(
        "No gene in `haplotype_genes` is on a haplotype in the graph. The contigs it has are %s: name each as its walk does, such as \"%s\".",
        listed(unique(contigs)), walks[1]
      )
    },
    call. = FALSE
  )
}

node_lengths <- function(nodes) {
  if (!is.data.frame(nodes)) {
    nodes <- lapply(nodes, function(n) {
      n <- rename_fields(n, "sequence_length", "sequenceLength")
      list(name = as.character(n$name), length = n$sequenceLength %||% nchar(n$seq %||% ""))
    })
    return(stats::setNames(vapply(nodes, function(n) as.numeric(n$length), 0),
                           vapply(nodes, `[[`, "", "name")))
  }
  length <- nodes$sequence_length %||% nodes$sequenceLength %||% rep(NA_real_, nrow(nodes))
  spelled <- nchar(as.character(nodes$seq %||% rep("", nrow(nodes))))
  stats::setNames(ifelse(is.na(length), spelled, length), as.character(nodes$name))
}

# Where the bases of `walks` lie on the graph's nodes, a table for each walk in
# contig order: `length` bases from `start` on `node`, from the offset `from`
# to `to`
walk_stretches <- function(walks, graph, tracks, lengths) {
  table <- if (!is.null(graph$walks)) {
    graph$walks
  } else {
    drawn <- Filter(function(t) {
      !is.null(t$indexOfFirstBase) && without_range(as.character(t$name %||% "")) %in% walks
    }, tracks[-1])
    do.call(rbind, lapply(drawn, function(t) {
      steps <- as.character(t$sequence)
      reverse <- startsWith(steps, "-")
      node <- sub("^-", "", steps)
      length <- unname(lengths[node])
      data.frame(
        walk = as.character(t$name), node = node,
        start = t$indexOfFirstBase + c(0, cumsum(length)[-length(length)]), length = length,
        from = ifelse(reverse, length, 0), to = ifelse(reverse, 0, length), reverse = reverse,
        stringsAsFactors = FALSE
      )
    }))
  }
  walk <- without_range(table$walk)
  rows <- which(walk %in% walks)
  rows <- rows[order(table$start[rows])]
  split(table[rows, , drop = FALSE], factor(walk[rows], walks))
}

# A walk's stretches as a ruler: a row for each, with the pixels it is drawn
# over. `places` is where the layout put each node's first and last base
walk_ruler <- function(stretches, lengths, places) {
  s <- stretches
  at <- places[match(s$node, places$node), , drop = FALSE]
  bp <- unname(lengths[s$node])
  x <- function(offset) at$from + ifelse(bp > 0, offset / bp, 0) * (at$to - at$from)
  a <- x(s$from)
  b <- x(s$to)
  out <- data.frame(
    node = s$node, start = s$start, length = s$length,
    reverse = xor(s$reverse, at$to < at$from), left = pmin(a, b), right = pmax(a, b),
    stringsAsFactors = FALSE
  )
  out[!is.na(out$left) & out$length > 0, , drop = FALSE]
}

# The bp of a gene on each row of a ruler
bp_along <- function(gene, ruler) {
  pmax(0, pmin(gene$end, ruler$start + ruler$length) - pmax(gene$start, ruler$start))
}

# Those of `labels`, each once, with how many there are of one that repeats
counted_labels <- function(labels) {
  n <- table(factor(labels, unique(labels)))
  ifelse(n > 1, sprintf("%s (%d copies)", names(n), n), names(n))
}

# The genes of `haplotype_genes` on the walks here, each with the `ruler` of its
# walk
genes_on_haplotypes <- function(genes, graph, tracks, places) {
  rows <- gene_rows(genes, read_whole_gene_file, "haplotype_genes",
                    c("contig", "start", "end", "name"))
  contigs <- as.character(rows$contig)
  # a walk not drawn still has its contig, which another drawn can share
  hidden <- unique(without_range(graph$fold$hidden$walks %||% character()))
  walks <- union(placed_walks(graph, tracks), hidden)
  if (length(walks) == 0) {
    stop("`haplotype_genes` are placed by their contigs' coordinates, and no haplotype has an `index_of_first_base`.",
         call. = FALSE)
  }
  walk <- walks_named(contigs, walks, reference_name(tracks))
  if (nrow(rows) > 0 && all(is.na(walk))) {
    warn_no_haplotype(contigs, walks, reference_name(tracks))
  }
  not_drawn <- walk %in% hidden
  if (any(not_drawn)) {
    message("Genes not drawn, since `min_haplotypes` leaves out their haplotypes: ",
            listed(unique(haplotype_of(walk[not_drawn]))), ".")
    walk[not_drawn] <- NA
  }
  rows$contig <- walk
  table <- gene_table(rows[!is.na(walk), , drop = FALSE], "haplotype_genes")
  if (nrow(table) == 0) {
    return(NULL)
  }
  lengths <- node_lengths(graph$nodes)
  found <- unique(table$contig)
  stretches <- walk_stretches(found, graph, tracks, lengths)
  table <- do.call(rbind, lapply(found, function(name) {
    own <- merge_by_name(table[table$contig == name, , drop = FALSE])
    own <- own[order(own$start), , drop = FALSE]
    own$ruler <- I(rep(list(walk_ruler(stretches[[name]], lengths, places)), nrow(own)))
    own
  }))
  table$haplotype <- haplotype_of(table$contig)
  table$label <- paste0(table$name, " \u00b7 ", table$haplotype)
  bp <- lapply(seq_len(nrow(table)), function(i) bp_along(table[i, ], table$ruler[[i]]))
  here <- vapply(bp, sum, 0) > 0
  wide <- mapply(function(bp, ruler) any(bp > 0 & ruler$right > ruler$left), bp, table$ruler)
  if (any(here & !wide)) {
    message("In sequence `fold` merged away, so not drawn: ",
            listed(counted_labels(table$label[here & !wide])),
            ". A smaller `fold` keeps it.")
  }
  table[here & wide, , drop = FALSE]
}

# The share of each gene, a row each, on the inserted nodes of each branch, for
# the genes of haplotypes that have the branch. The nodes of an inversion or a
# repeat are the reference's, and hold what every haplotype has there
held_shares <- function(branches, genes, graph) {
  on_reference <- sub("^-", "", graph$tracks[[1]]$sequence)
  out <- vapply(seq_len(nrow(branches)), function(b) {
    inserted <- setdiff(branches$nodes[[b]], on_reference)
    carriers <- unlist(lapply(graph$tracks[branches$tracks[[b]]], `[[`, "haplotypes"))
    vapply(seq_len(nrow(genes)), function(i) {
      if (length(inserted) && genes$contig[i] %in% without_range(carriers)) {
        ruler <- genes$ruler[[i]]
        sum(bp_along(genes[i, ], ruler)[ruler$node %in% inserted]) /
          (genes$end[i] - genes$start[i])
      } else {
        0
      }
    }, 0)
  }, numeric(nrow(genes)))
  matrix(out, nrow = nrow(genes))
}

# What a branch holds of the haplotypes' genes, by the `share` of each in it, as
# "holds 87% of C4A and 13% of C4B in HG01978#2", or NA for none. Haplotypes that
# have the same genes there are named together
holds_text <- function(genes, share) {
  held <- which(share > 0)
  if (length(held) == 0) {
    return(NA_character_)
  }
  percent <- ifelse(share[held] < 1, pmin(99, pmax(1, round(100 * share[held]))), 100)
  of <- split(seq_along(held), factor(genes$haplotype[held], unique(genes$haplotype[held])))
  sets <- vapply(of, function(k) {
    paste(genes$name[held[k]], percent[k] < 100, collapse = "\n")
  }, "")
  alike <- split(names(of), factor(sets, unique(sets)))
  texts <- vapply(alike, function(haplotypes) {
    shares <- do.call(rbind, lapply(of[haplotypes], function(k) percent[k]))
    names <- genes$name[held[of[[haplotypes[1]]]]]
    parts <- vapply(seq_along(names), function(j) {
      range <- unique(range(shares[, j]))
      if (range[1] == 100) names[j] else sprintf("%s%% of %s", paste(range, collapse = "-"), names[j])
    }, "")
    parts <- counted_labels(parts)
    last <- length(parts)
    what <- if (last > 1 && last <= 4) {
      paste(paste(parts[-last], collapse = ", "), "and", parts[last])
    } else {
      listed(parts)
    }
    paste(what, "in", listed(haplotypes))
  }, "")
  shown <- texts[seq_len(min(3, length(texts)))]
  rest <- length(unlist(alike[-seq_along(shown)]))
  paste0("holds ", paste(shown, collapse = "; "),
         if (rest) sprintf("; other genes in %d more", rest))
}
