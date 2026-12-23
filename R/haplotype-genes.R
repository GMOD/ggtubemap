# Genes on the haplotypes' own contigs, drawn along each haplotype's walk as
# the reference's are along the ruler

haplotype_of <- function(walk) sub("^([^#]*#[^#]*)#.*$", "\\1", walk)

without_range <- function(name) sub("(:[0-9]+-[0-9]+|\\[[0-9]+-[0-9]+\\])$", "", name)

# The contig of a PanSN walk name, or the whole of any other name
contig_alone <- function(walk) sub("^[^#]*#[^#]*#", "", walk)

# The names of the walks that have coordinates, `reference` first, NULL where
# none does. A folded graph's tracks each stand for several, which its `walks`
# table names
walk_names <- function(graph, tracks) {
  placed <- Filter(function(t) !is.null(t$indexOfFirstBase) && !is.null(t$name), tracks)
  names <- vapply(placed, function(t) as.character(t$name), "")
  if (length(names)) {
    reference <- names[1]
    others <- if (is.null(graph$walks)) names[-1] else graph$walks$walk
    list(reference = reference, others = setdiff(others, reference))
  }
}

# The walk each contig of a gene file names, as the walk does or by the contig
# alone, or NA. A contig alone that several walks have, the reference's among
# them, would put a gene on a haplotype it may not be from
walks_named <- function(contigs, walks) {
  known <- unique(contigs)
  full <- without_range(walks$others)
  alone <- contig_alone(full)
  reference <- without_range(walks$reference)
  found <- lapply(known, function(contig) {
    if (contig %in% full) {
      contig
    } else {
      unique(full[which(alone == contig)])
    }
  })
  shared <- lengths(found) > 0 & !known %in% full &
    (lengths(found) > 1 | known %in% contig_alone(reference))
  if (any(shared)) {
    contig <- known[shared][1]
    has <- c(if (contig %in% contig_alone(reference)) reference, found[shared][[1]])
    stop(sprintf(
      "`haplotype_genes` has genes on %s, which %d walks here have: name each contig as its walk does, such as \"%s\".",
      contig, length(has), has[length(has)]
    ), call. = FALSE)
  }
  vapply(found, function(f) if (length(f)) f else NA_character_, "")[match(contigs, known)]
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
  spelled <- nchar(nodes$seq %||% rep("", nrow(nodes)))
  stats::setNames(ifelse(is.na(length), spelled, length), as.character(nodes$name))
}

# Where a walk's own bases lie on the graph's nodes, in contig order: `length`
# bases from `start` on `node`, from the offset `from` to `to`
walk_stretches <- function(name, graph, tracks, lengths) {
  if (!is.null(graph$walks)) {
    out <- graph$walks[without_range(graph$walks$walk) == name, , drop = FALSE]
  } else {
    own <- Filter(function(t) {
      !is.null(t$indexOfFirstBase) && identical(without_range(as.character(t$name)), name)
    }, tracks)
    out <- do.call(rbind, lapply(own, function(t) {
      steps <- as.character(t$sequence)
      reverse <- startsWith(steps, "-")
      node <- sub("^-", "", steps)
      length <- unname(lengths[node])
      data.frame(
        node = node, start = t$indexOfFirstBase + c(0, cumsum(length)[-length(length)]),
        length = length, from = ifelse(reverse, length, 0), to = ifelse(reverse, 0, length),
        reverse = reverse, stringsAsFactors = FALSE
      )
    }))
  }
  out[order(out$start), , drop = FALSE]
}

# A walk as a ruler: a row for each stretch, with the pixels it is drawn over.
# `places` is where the layout put each node's first and last base
walk_ruler <- function(name, graph, tracks, lengths, places, on_reference) {
  s <- walk_stretches(name, graph, tracks, lengths)
  at <- places[match(s$node, places$node), , drop = FALSE]
  bp <- unname(lengths[s$node])
  x <- function(offset) at$from + ifelse(bp > 0, offset / bp, 0) * (at$to - at$from)
  a <- x(s$from)
  b <- x(s$to)
  out <- data.frame(
    track = rep(name, nrow(s)), node = s$node, start = s$start, length = s$length,
    reverse = xor(s$reverse, at$to < at$from), left = pmin(a, b), right = pmax(a, b),
    on_reference = s$node %in% on_reference, stringsAsFactors = FALSE
  )
  out[!is.na(out$left) & out$length > 0, , drop = FALSE]
}

# The bp of a gene on each row of a ruler
bp_along <- function(gene, ruler) {
  pmax(0, pmin(gene$end, ruler$start + ruler$length) - pmax(gene$start, ruler$start))
}

gene_label <- function(name, haplotype) paste0(name, " \u00b7 ", haplotype)

# Those of `labels`, each once, with how many there are of one that repeats
counted_labels <- function(labels) {
  n <- table(factor(labels, unique(labels)))
  ifelse(n > 1, sprintf("%s (%d copies)", names(n), n), names(n))
}

# The genes of `haplotype_genes` to draw, each with the `ruler` of its walk: at
# least half of what the map has of one is off the reference's nodes. The rest
# are copies the reference has a place for, and a message names them
genes_on_haplotypes <- function(genes, graph, tracks, places) {
  table <- gene_table(genes, read_whole_gene_file, "haplotype_genes",
                      c("contig", "start", "end", "name"))
  walks <- walk_names(graph, tracks)
  walk <- walks_named(table$contig, walks)
  if (nrow(table) > 0 && all(is.na(walk))) {
    warning(sprintf(
      "No gene in `haplotype_genes` is on a haplotype's contig in the graph; its contigs are %s. Name each as its walk does, such as \"%s\".",
      paste(utils::head(unique(table$contig), 5), collapse = ", "),
      utils::head(c(walks$others, "HG01978#2#CM089273.1"), 1)
    ), call. = FALSE)
  }
  table$contig <- walk
  table <- table[!is.na(walk), , drop = FALSE]
  if (nrow(table) == 0) {
    return(NULL)
  }
  lengths <- node_lengths(graph$nodes)
  reference <- Find(function(t) identical(as.character(t$name), walks$reference), tracks)
  on_reference <- unique(sub("^-", "", reference$sequence))
  of_walks <- lapply(split(table, factor(table$contig, unique(table$contig))), function(own) {
    ruler <- walk_ruler(own$contig[1], graph, tracks, lengths, places, on_reference)
    own <- merge_by_name(own)
    own$ruler <- I(rep(list(ruler), nrow(own)))
    own
  })
  table <- do.call(rbind, unname(of_walks))
  table$haplotype <- haplotype_of(table$contig)
  table$label <- gene_label(table$name, table$haplotype)
  share <- vapply(seq_len(nrow(table)), function(i) {
    ruler <- table$ruler[[i]]
    bp <- bp_along(table[i, ], ruler)
    sum(bp[!ruler$on_reference]) / sum(bp)
  }, 0)
  left <- !is.na(share) & share < 0.5
  if (any(left)) {
    message("Mostly on the reference's nodes, so left to `genes`: ",
            paste(counted_labels(table$label[left]), collapse = ", "))
  }
  table[!is.na(share) & !left, , drop = FALSE]
}

# What a branch's nodes hold of the haplotypes' genes, as "holds 87% of C4A in
# HG01978#2", or NA for none. It is said of the haplotypes whose genes were
# given, and the branch's label counts the others that carry it
branch_holds <- function(nodes, genes) {
  share <- vapply(seq_len(nrow(genes)), function(i) {
    ruler <- genes$ruler[[i]]
    sum(bp_along(genes[i, ], ruler)[ruler$node %in% nodes]) / (genes$end[i] - genes$start[i])
  }, 0)
  held <- share > 0
  if (!any(held)) {
    return(NA_character_)
  }
  percent <- pmin(99, pmax(1, round(100 * share[held])))
  what <- paste0(ifelse(share[held] < 1, sprintf("%d%% of ", as.integer(percent)), ""),
                 genes$name[held])
  of <- split(genes$haplotype[held], factor(what, unique(what)))
  paste("holds", listed(vapply(names(of), function(w) {
    paste(w, "in", listed(counted_labels(of[[w]])))
  }, "")))
}
