# The index beside a bgzipped gene file, a .tbi or the .csi a long chromosome
# needs, or NULL where it has none
gene_index <- function(path) {
  if (grepl("\\.b?gz$", bare_name(path), ignore.case = TRUE)) {
    found <- Find(function(suffix) exists_at(beside(path, suffix)), c(".tbi", ".csi"))
    if (!is.null(found)) beside(path, found)
  }
}

# A contig as a gene file may spell the one a path names: as it is, and with
# and without UCSC's chr, the mitochondrion as M or MT
contig_spellings <- function(contig) {
  bare <- sub("^chr", "", contig, ignore.case = TRUE)
  forms <- if (toupper(bare) %in% c("M", "MT")) c("M", "MT") else bare
  unique(c(contig, forms, paste0("chr", forms)))
}

gene_frame <- function(columns) {
  text <- function(x) as.character(unlist(x))
  number <- function(x) as.numeric(unlist(x))
  exons <- cbind(start = number(columns$exon_start), end = number(columns$exon_end))
  of_gene <- factor(number(columns$exon_gene), levels = seq_along(columns$name))
  data.frame(
    contig = text(columns$contig),
    name = text(columns$name),
    start = number(columns$start),
    end = number(columns$end),
    strand = text(columns$strand),
    exons = I(unname(lapply(split(seq_len(nrow(exons)), of_gene), function(rows) {
      exons[rows, , drop = FALSE]
    }))),
    stringsAsFactors = FALSE
  )
}

read_whole_gene_file <- function(path) {
  text <- paste(read_lines(path), collapse = "\n")
  gene_frame(jsonlite::fromJSON(js_call("genesFromText", text), simplifyVector = FALSE))
}

# The genes of a GFF3, GTF or BED file, 0-based and half-open with each
# gene's exons, as pantubemap's reader gives them. A bgzipped file with an
# index is read over the ruler's stretch of its contig alone, and any other
# file whole
read_gene_file <- function(path, ruler) {
  index <- gene_index(path)
  if (is.null(index)) {
    read_whole_gene_file(path)
  } else {
    contig <- sub("^.*#", "", without_range(ruler$track[1]))
    out <- jsonlite::fromJSON(js_call(
      "genesInRange",
      list(file = path, index = index, contigs = as.list(contig_spellings(contig)),
           start = min(ruler$start), end = max(ruler$start + ruler$length)),
      await = TRUE
    ), simplifyVector = FALSE)
    if (!out$found) {
      warning(
        sprintf("No gene in `genes` is on %s; its contigs are %s.", ruler$track[1],
                paste(unlist(out$indexed), collapse = ", ")),
        call. = FALSE
      )
    }
    gene_frame(out$genes)
  }
}

# The rows of `genes` or `haplotype_genes`, as `arg` says, as tubemap_layout()
# takes it: a file for `read`, or a data frame
gene_rows <- function(genes, read, arg = "genes", needs = c("name", "start", "end")) {
  if (is.character(genes) && length(genes) != 1) {
    stop(sprintf("`%s` takes one file, or a data frame", arg), call. = FALSE)
  }
  table <- if (is.character(genes)) read(genes) else as.data.frame(genes)
  absent <- setdiff(needs, names(table))
  if (length(absent)) {
    stop(sprintf("`%s` has no %s column", arg, paste(absent, collapse = ", ")),
         call. = FALSE)
  }
  table
}

# Those rows with a span, as one table. A gene with no name is named by its
# span, one with no exons is one exon, and a strand that is neither + nor - is
# "."
gene_table <- function(table, arg = "genes") {
  # through as.character(), or a factor gives its level numbers
  start <- suppressWarnings(as.numeric(as.character(table$start)))
  end <- suppressWarnings(as.numeric(as.character(table$end)))
  spans <- which(!is.na(start) & !is.na(end) & end > start)
  contig <- if (!is.null(table$contig)) as.character(table$contig)[spans]
  name <- as.character(table$name)[spans]
  unnamed <- is.na(name) | name %in% c("", ".")
  name[unnamed] <- sprintf("%s:%.0f-%.0f", contig %||% "", start[spans] + 1, end[spans])[unnamed]
  strand <- as.character(table$strand %||% rep(".", nrow(table)))[spans]
  strand[!strand %in% c("+", "-")] <- "."
  out <- data.frame(name = name, start = start[spans], end = end[spans],
                    strand = strand, stringsAsFactors = FALSE)
  out$contig <- contig
  out$exons <- I(lapply(seq_along(spans), function(k) {
    given <- if (!is.null(table$exons)) table$exons[[spans[k]]]
    if (NROW(given) == 0) {
      cbind(start = out$start[k], end = out$end[k])
    } else {
      given <- as.matrix(given)
      named <- all(c("start", "end") %in% colnames(given))
      if (!named && NCOL(given) < 2) {
        stop(sprintf("each of `%s`' `exons` takes a `start` and an `end` column", arg),
             call. = FALSE)
      }
      columns <- if (named) c("start", "end") else 1:2
      cbind(start = as.numeric(given[, columns[1]]), end = as.numeric(given[, columns[2]]))
    }
  }))
  out
}

# How far the spans before each reach, for spans in order of start; a span
# that starts past it neither overlaps nor touches them
reach_before <- function(end) c(-Inf, cummax(end)[-length(end)])

merge_spans <- function(spans) {
  spans <- spans[order(spans[, "start"]), , drop = FALSE]
  group <- cumsum(spans[, "start"] > reach_before(spans[, "end"]))
  cbind(start = as.numeric(tapply(spans[, "start"], group, min)),
        end = as.numeric(tapply(spans[, "end"], group, max)))
}

# One row for the rows of one name and strand that overlap or touch, such as
# a gene's transcripts: their whole span and every exon
merge_by_name <- function(table) {
  if (nrow(table) > 0) {
    table <- table[order(table$name, table$strand, table$start), , drop = FALSE]
    reach <- stats::ave(table$end, table$name, table$strand, FUN = reach_before)
    rows <- split(seq_len(nrow(table)), cumsum(table$start > reach))
    merged <- table[vapply(rows, `[`, 0L, 1), , drop = FALSE]
    merged$end <- vapply(rows, function(i) max(table$end[i]), 0)
    merged$exons <- I(lapply(rows, function(i) merge_spans(do.call(rbind, table$exons[i]))))
    table <- merged
  }
  table
}

# A path's name without the coordinate suffix of a subpath
without_range <- function(name) sub("(:[0-9]+-[0-9]+|\\[[0-9]+-[0-9]+\\])$", "", name)

# A contig as a gene file and a path name may each spell it: without a PanSN
# prefix, a `chr` or a coordinate suffix
bare_contig <- function(name) {
  bare <- sub("^chr", "", sub("^.*#", "", without_range(name)), ignore.case = TRUE)
  ifelse(toupper(bare) == "MT", "M", bare)
}

# The genes that lie on the ruler track, where it runs in the layout
genes_on_ruler <- function(genes, ruler) {
  if (nrow(ruler) == 0) {
    stop("`genes` are placed along the ruler track, and no track has an `index_of_first_base`.",
         call. = FALSE)
  }
  rows <- gene_rows(genes, function(path) read_gene_file(path, ruler))
  table <- gene_table(rows)
  contig <- table$contig %||% rep(NA_character_, nrow(table))
  on_contig <- is.na(contig) | bare_contig(contig) %in% bare_contig(ruler$track[1])
  if (nrow(table) > 0 && !any(on_contig)) {
    warning(
      sprintf("No gene in `genes` is on %s; its contigs are %s.", ruler$track[1],
              paste(utils::head(unique(table$contig), 5), collapse = ", ")),
      call. = FALSE
    )
  }
  shown <- on_contig & table$start < max(ruler$start + ruler$length) &
    table$end > min(ruler$start)
  table <- merge_by_name(table[shown, , drop = FALSE])
  table <- table[order(table$start), , drop = FALSE]
  table$ruler <- I(rep(list(ruler), nrow(table)))
  table$haplotype <- rep(NA_character_, nrow(table))
  table$label <- table$name
  table
}

# The reference's genes and the haplotypes' as one table
bind_genes <- function(...) {
  tables <- Filter(NROW, list(...))
  columns <- unique(unlist(lapply(tables, names)))
  do.call(rbind, lapply(tables, function(t) {
    t[setdiff(columns, names(t))] <- NA_character_
    t[columns]
  }))
}

# Where the ruler track draws the bases from `start` to `end`, a row for each
# node visit that holds some, in coordinate order, each node's bases spread
# evenly over its width: the visit's row of the ruler, and its `direction`, 1
# where it reads left to right and -1 right to left
ruler_extent <- function(ruler, start, end) {
  from <- pmax(start, ruler$start)
  to <- pmin(end, ruler$start + ruler$length)
  held <- to > from
  r <- ruler[held, , drop = FALSE]
  at <- function(position) {
    along <- (position - r$start) / r$length
    r$left + ifelse(r$reverse, 1 - along, along) * (r$right - r$left)
  }
  a <- at(from[held])
  b <- at(to[held])
  data.frame(xmin = pmin(a, b), xmax = pmax(a, b), visit = which(held),
             direction = ifelse(r$reverse %in% TRUE, -1, 1))
}

# A gene's passes: its pieces, one per node visit that holds some of it, cut
# where the reference stops carrying on across the drawing, as where it loops
# back to a node it drew earlier or turns to run the other way. Each piece
# has the x where the reference enters it (`from`) and leaves it (`to`)
gene_passes <- function(pieces) {
  pieces$from <- ifelse(pieces$direction > 0, pieces$xmin, pieces$xmax)
  pieces$to <- ifelse(pieces$direction > 0, pieces$xmax, pieces$xmin)
  after <- seq_len(nrow(pieces))[-1]
  before <- after - 1
  carries <- pieces$direction[after] == pieces$direction[before] &
    (pieces$from[after] - pieces$to[before]) * pieces$direction[before] >= 0
  split(pieces, cumsum(c(TRUE, !carries)))
}

# One pass drawn: its pieces, the pale gaps between them and the dotted
# stubs where the gene goes on past it, its arrowhead where it holds the
# gene's 3' end, and its label, with `part` and, where it holds no 3' end,
# the way the gene reads on screen
pass_of <- function(gene, pass, ruler, part, size) {
  first <- pass[1, ]
  last <- pass[nrow(pass), ]
  way <- first$direction
  start <- max(gene$start, ruler$start[first$visit])
  end <- min(gene$end, ruler$start[last$visit] + ruler$length[last$visit])
  stub <- size * 10 / 14
  sign <- switch(gene$strand, "+" = 1, "-" = -1, 0)
  tip <- if (sign > 0 && end == gene$end) {
    last$to
  } else if (sign < 0 && start == gene$start) {
    first$from
  }
  reads <- sign * way
  arrow <- if (!is.null(tip) || sign == 0) "" else if (reads > 0) " \u2192" else "\u2190 "
  name <- paste0(gene$label, part)
  stubs <- rbind(
    if (start > gene$start) c(first$from, first$from - way * stub),
    if (end < gene$end) c(last$to, last$to + way * stub)
  )
  gaps <- if (nrow(pass) > 1) cbind(pass$to[-nrow(pass)], pass$from[-1])
  line <- function(ends, kind) {
    if (NROW(ends)) {
      data.frame(xmin = pmin(ends[, 1], ends[, 2]), xmax = pmax(ends[, 1], ends[, 2]),
                 kind = kind)
    }
  }
  lines <- rbind(line(cbind(pass$xmin, pass$xmax), "node"), line(gaps, "gap"),
                 line(stubs, "stub"))
  list(
    label = if (reads < 0) paste0(arrow, name) else paste0(name, arrow),
    lines = lines[lines$xmax > lines$xmin, , drop = FALSE],
    three_prime_x = tip %||% NA_real_,
    direction = if (sign == 0) NA_real_ else reads,
    head = if (is.null(tip)) numeric() else c(tip, tip + reads * size * 0.56)
  )
}

# Where a pass's name goes: its middle, or once every `every` pixels along a
# pass longer than that, kept inside the map's own x range
name_positions <- function(xmin, xmax, every, half, bounds) {
  count <- max(1, floor((xmax - xmin) / every))
  at <- xmin + (xmax - xmin) / count * (seq_len(count) - 0.5)
  pmin(pmax(at, bounds$minX + half), pmax(bounds$maxX - half, bounds$minX + half))
}

clears <- function(row, spans) {
  all(vapply(seq_len(nrow(spans)), function(k) {
    all(spans[k, 2] < row[, 1] | spans[k, 1] > row[, 2])
  }, logical(1)))
}

# Each group of spans in the first row of `rows` it clears, else a new row
# below them: the rows with the groups added and each group's row, or NULL
# where a group would need a row past `max_rows`
pack_groups <- function(groups, rows, max_rows = Inf) {
  placed <- integer(length(groups))
  for (g in seq_along(groups)) {
    free <- Find(function(r) clears(rows[[r]], groups[[g]]), seq_along(rows))
    row <- free %||% (length(rows) + 1L)
    rows[[row]] <- rbind(if (row <= length(rows)) rows[[row]], groups[[g]])
    placed[g] <- row
  }
  if (all(placed <= max_rows)) list(rows = rows, placed = placed)
}

gene_verbs <- list(
  deletion = c(contains = "skips", overlaps = "skips part of"),
  inversion = c(contains = "inverts", overlaps = "breaks"),
  replacement = c(contains = "replaces", overlaps = "replaces part of"),
  other = c(contains = "spans", overlaps = "overlaps")
)

# How a branch meets each gene, the most it can do to one first
gene_hits <- c("contains", "overlaps", "exon", "intron")

# How one branch meets each gene, as a place in `gene_hits`, NA for a gene it
# does not touch. An insertion is a point between two bases, inside a gene only
# when it falls between two of the gene's own. The branch is 1-based and
# closed, and the genes 0-based and half-open, as BED is
branch_hits <- function(branch, genes) {
  start <- branch$ref_start - 1
  end <- branch$ref_end
  point <- start == end
  inside <- function(from, to) {
    if (point) from < start & start < to else from < end & start < to
  }
  hits <- rep(NA_character_, nrow(genes))
  for (i in which(inside(genes$start, genes$end))) {
    gene <- genes[i, ]
    exons <- gene$exons[[1]]
    hits[i] <- if (!point && start <= gene$start && gene$end <= end) {
      "contains"
    } else if (gene$start <= start && end <= gene$end) {
      if (any(inside(exons[, "start"], exons[, "end"]))) "exon" else "intron"
    } else {
      "overlaps"
    }
  }
  match(hits, gene_hits)
}

# What branches of one kind do to the genes under them, as "skips part of
# GSTM2, skips GSTM1", or NA where they touch none. A gene is named once, by the most any of
# them does to it. `whose` goes before the names, as "GRCh38's " on a map that
# also has a haplotype's genes
branch_genes <- function(branches, genes, whose = "") {
  branch <- branches[1, ]
  hits <- do.call(pmin, c(lapply(seq_len(nrow(branches)), function(i) {
    branch_hits(branches[i, , drop = FALSE], genes)
  }), na.rm = TRUE))
  verbs <- gene_verbs[[
    if (branch$kind %in% c("deletion", "inversion")) {
      branch$kind
    } else if (branch$inserted_bp > 0 && branch$deleted_bp > 0) {
      "replacement"
    } else {
      "other"
    }
  ]]
  verbs <- c(verbs, exon = "in an exon of", intron = "in an intron of")
  touched <- !is.na(hits)
  if (!any(touched)) {
    NA_character_
  } else {
    phrase <- verbs[gene_hits[hits[touched]]]
    names <- split(genes$name[touched], factor(phrase, unique(phrase)))
    paste(vapply(names(names), function(p) {
      paste(p, paste0(whose, listed(names[[p]])))
    }, ""), collapse = " \u00b7 ")
  }
}

listed <- function(names) {
  if (length(names) > 4) {
    sprintf("%s and %d more", paste(names[1:4], collapse = ", "), length(names) - 4)
  } else {
    paste(names, collapse = ", ")
  }
}

# Each branch's label and its group's, with what the branch or the group does
# to the reference's genes after it, and what it holds of the haplotypes' own.
# A cluster stands for alleles at several places, so one that spans reference
# names no genes there: a gene between two of its alleles would read as hit.
# Nor does a branch that neither inserts nor deletes, which has no size to hit
# one with
name_branch_genes <- function(branches, genes, own = NULL, graph = NULL) {
  if (!is.null(branches) && nrow(branches) > 0) {
    dispersed <- branches$cluster & branches$ref_end >= branches$ref_start
    sized <- branches$inserted_bp > 0 | branches$deleted_bp > 0 | branches$kind == "inversion"
    whose <- if (NROW(own)) paste0(sub("#.*", "", graph$tracks[[1]]$name), "'s ") else ""
    held <- if (NROW(own)) held_shares(branches, own, graph)
    texts <- function(rows) {
      holds <- if (NROW(own)) {
        holds_text(own, rowSums(held[, rows, drop = FALSE]))
      } else {
        NA_character_
      }
      hits <- rows[!dispersed[rows] & sized[rows]]
      does <- if (length(hits) && NROW(genes)) {
        branch_genes(branches[hits, , drop = FALSE], genes, whose)
      } else {
        NA_character_
      }
      c(does, holds)
    }
    with_genes <- function(label, texts) {
      said <- texts[!is.na(texts)]
      if (length(said)) paste0(label, ": ", paste(said, collapse = " \u00b7 ")) else label
    }
    of_group <- lapply(split(seq_len(nrow(branches)), branches$group), texts)
    of_branch <- lapply(seq_len(nrow(branches)), texts)
    branches$genes <- vapply(of_branch, `[`, "", 1)
    branches$haplotype_genes <- vapply(of_branch, `[`, "", 2)
    branches$label <- mapply(with_genes, branches$label, of_branch, USE.NAMES = FALSE)
    branches$group_label <- mapply(with_genes, branches$group_label,
                                   of_group[as.character(branches$group)], USE.NAMES = FALSE)
  }
  branches
}

# The gene lane: rows under the map. Each pass over a gene of the walk it is on,
# the reference's or a haplotype's, is drawn under the nodes it passes and
# named, and a gene takes the first rows where every pass and name clears every
# other gene's; passes of one gene that would meet take rows of their own. The
# reference's genes are first, and each haplotype's start a row of their own. A gene with no room in the first
# `max_rows` rows is not drawn, and is named in `unplaced_genes`. The bounds
# grow to hold the rows
place_genes <- function(tubemap, genes, max_rows = 12, name_every = 800) {
  if (!is.null(genes) && nrow(genes) > 0) {
    b <- tubemap$bounds
    # a folded map's labels grow with its width; any other map is drawn to
    # be read at its own 14 pixel text
    size <- tubemap$branch_size %||% 14
    gap <- size * 10 / 14
    pieces <- lapply(seq_len(nrow(genes)), function(i) {
      ruler_extent(genes$ruler[[i]], genes$start[i], genes$end[i])
    })
    drawn <- vapply(pieces, function(p) any(p$xmax > p$xmin), TRUE)
    genes <- genes[drawn, , drop = FALSE]
    pieces <- pieces[drawn]
    lanes <- lapply(seq_len(nrow(genes)), function(i) {
      gene <- genes[i, ]
      # a pass whose every base a fold merged away has no width to draw
      passes <- Filter(function(p) any(p$xmax > p$xmin), gene_passes(pieces[[i]]))
      n <- length(passes)
      lapply(seq_len(n), function(k) {
        part <- if (n > 1) sprintf(" (%d/%d)", k, n) else ""
        drawn_pass <- pass_of(gene, passes[[k]], gene$ruler[[1]], part, size)
        lines <- drawn_pass$lines
        half <- nchar(drawn_pass$label) * size * 0.55 / 2
        node <- lines[lines$kind == "node", ]
        names <- name_positions(min(node$xmin), max(node$xmax), name_every, half, b)
        ends <- c(lines$xmin, lines$xmax, drawn_pass$head, names - half, names + half)
        c(drawn_pass, list(pass = k, passes = n, pieces = passes[[k]], names = names,
                           span = c(min(ends) - gap, max(ends) + gap)))
      })
    })
    first_x <- vapply(lanes, function(l) min(vapply(l, function(p) p$span[1], 0)), 0)
    owner <- match(genes$haplotype, unique(genes$haplotype))
    rows <- vector("list", length(lanes))
    row_count <- 0
    for (own in split(seq_along(lanes), owner)) {
      taken <- list()
      for (i in own[order(first_x[own])]) {
        spans <- do.call(rbind, lapply(lanes[[i]], `[[`, "span"))
        groups <- pack_groups(lapply(seq_len(nrow(spans)), function(k) spans[k, , drop = FALSE]),
                              list())$placed
        fit <- pack_groups(lapply(sort(unique(groups)), function(g) {
          spans[groups == g, , drop = FALSE]
        }), taken, max_rows - row_count)
        if (!is.null(fit)) {
          taken <- fit$rows
          rows[[i]] <- row_count + fit$placed[groups]
        }
      }
      row_count <- row_count + length(taken)
    }
    placed <- !vapply(rows, is.null, TRUE)
    pitch <- size * 2.8
    label_y <- function(row) b$maxY + size * 1.2 + (row - 1) * pitch
    columns <- intersect(c("name", "contig", "start", "end", "strand", "haplotype"),
                         names(genes))
    passes <- do.call(rbind, lapply(which(placed), function(i) {
      do.call(rbind, lapply(seq_along(lanes[[i]]), function(k) {
        p <- lanes[[i]][[k]]
        node <- p$lines[p$lines$kind == "node", ]
        y <- label_y(rows[[i]][k])
        data.frame(gene = i, genes[i, columns], pass = p$pass, passes = p$passes,
                   xmin = min(node$xmin), xmax = max(node$xmax), y = y + size * 1.3,
                   label = p$label, label_y = y, three_prime = !is.na(p$three_prime_x),
                   three_prime_x = p$three_prime_x, direction = p$direction,
                   row.names = NULL)
      }))
    }))
    if (any(placed)) {
      passes$id <- seq_len(nrow(passes))
      drawn_passes <- unlist(lanes[placed], recursive = FALSE)
      tubemap$genes <- passes[setdiff(names(passes), "gene")]
      tubemap$gene_lines <- do.call(rbind, lapply(passes$id, function(k) {
        data.frame(id = k, name = passes$name[k], drawn_passes[[k]]$lines, y = passes$y[k],
                   haplotype = passes$haplotype[k])
      }))
      tubemap$gene_labels <- do.call(rbind, lapply(passes$id, function(k) {
        data.frame(passes[k, c("id", "name", "strand", "pass", "passes", "label", "label_y",
                               "haplotype")],
                   label_x = drawn_passes[[k]]$names, row.names = NULL)
      }))
      tubemap$exons <- do.call(rbind, lapply(passes$id, function(k) {
        e <- genes$exons[[passes$gene[k]]]
        ruler <- genes$ruler[[passes$gene[k]]]
        visits <- ruler[drawn_passes[[k]]$pieces$visit, , drop = FALSE]
        parts <- do.call(rbind, lapply(seq_len(nrow(e)), function(j) {
          ruler_extent(visits, max(e[j, "start"], passes$start[k]),
                       min(e[j, "end"], passes$end[k]))[c("xmin", "xmax")]
        }))
        parts <- parts[parts$xmax > parts$xmin, , drop = FALSE]
        if (NROW(parts)) {
          data.frame(id = k, name = passes$name[k], parts, y = passes$y[k],
                     haplotype = passes$haplotype[k])
        }
      }))
    }
    tubemap$unplaced_genes <- genes$label[!placed]
    tubemap$gene_size <- size
    tubemap$bounds$maxY <- b$maxY + row_count * pitch + size * 0.4
  }
  tubemap
}
