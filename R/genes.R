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

# The genes of a GFF3, GTF or BED file, 0-based and half-open with each
# gene's exons, as pantubemap's reader gives them. A bgzipped file with an
# index is read over the ruler's stretch of its contig alone, and any other
# file whole
read_gene_file <- function(path, ruler) {
  index <- gene_index(path)
  if (is.null(index)) {
    text <- paste(read_lines(path), collapse = "\n")
    gene_frame(jsonlite::fromJSON(js_call("genesFromText", text), simplifyVector = FALSE))
  } else {
    contig <- sub("^.*#", "", sub("(:[0-9]+-[0-9]+|\\[[0-9]+-[0-9]+\\])$", "", ruler$track[1]))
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

# `genes` as tubemap_layout() takes it, a file or a data frame, as one table
# of the rows with a span. A gene with no name is named by its span, one with
# no exons is one exon, and a strand that is neither + nor - is "."
gene_table <- function(genes, ruler) {
  if (is.character(genes) && length(genes) != 1) {
    stop("`genes` takes one file, or a data frame", call. = FALSE)
  }
  table <- if (is.character(genes)) read_gene_file(genes, ruler) else as.data.frame(genes)
  absent <- setdiff(c("name", "start", "end"), names(table))
  if (length(absent)) {
    stop(sprintf("`genes` has no %s column", paste(absent, collapse = ", ")),
         call. = FALSE)
  }
  start <- suppressWarnings(as.numeric(table$start))
  end <- suppressWarnings(as.numeric(table$end))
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
        stop("each of `genes`' `exons` takes a `start` and an `end` column", call. = FALSE)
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

# A contig as a gene file and a path name may each spell it: without a PanSN
# prefix, a `chr` or a coordinate suffix
bare_contig <- function(name) {
  name <- sub("(:[0-9]+-[0-9]+|\\[[0-9]+-[0-9]+\\])$", "", name)
  bare <- sub("^chr", "", sub("^.*#", "", name), ignore.case = TRUE)
  ifelse(toupper(bare) == "MT", "M", bare)
}

# The genes that lie on the ruler track, where it runs in the layout
genes_on_ruler <- function(genes, ruler) {
  if (nrow(ruler) == 0) {
    stop("`genes` are placed along the ruler track, and no track has an `index_of_first_base`.",
         call. = FALSE)
  }
  table <- gene_table(genes, ruler)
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
  table[order(table$start), , drop = FALSE]
}

# Where the ruler track draws the bases from `start` to `end`, a row for each
# node visit that holds some, each node's bases spread evenly over its width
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
  data.frame(xmin = pmin(a, b), xmax = pmax(a, b))
}

gene_verbs <- list(
  deletion = c(contains = "deletes", overlaps = "cuts"),
  inversion = c(contains = "inverts", overlaps = "breaks"),
  replacement = c(contains = "replaces", overlaps = "cuts"),
  other = c(contains = "spans", overlaps = "overlaps")
)

# What one branch does to the genes under it, as "cuts GSTM2, deletes GSTM1",
# or NA where it touches none. An insertion is a point between two bases,
# inside a gene only when it falls between two of the gene's own. The branch
# is 1-based and closed, and the genes 0-based and half-open, as BED is
branch_genes <- function(branch, genes) {
  start <- branch$ref_start - 1
  end <- branch$ref_end
  point <- start == end
  inside <- function(from, to) {
    if (point) from < start & start < to else from < end & start < to
  }
  touched <- genes[inside(genes$start, genes$end), , drop = FALSE]
  verbs <- gene_verbs[[
    if (branch$kind %in% c("deletion", "inversion")) {
      branch$kind
    } else if (branch$inserted_bp > 0 && branch$deleted_bp > 0) {
      "replacement"
    } else {
      "other"
    }
  ]]
  phrase <- vapply(seq_len(nrow(touched)), function(i) {
    gene <- touched[i, ]
    exons <- gene$exons[[1]]
    if (!point && start <= gene$start && gene$end <= end) {
      verbs[["contains"]]
    } else if (gene$start <= start && end <= gene$end) {
      if (any(inside(exons[, "start"], exons[, "end"]))) "in an exon of" else "in an intron of"
    } else {
      verbs[["overlaps"]]
    }
  }, "")
  if (nrow(touched) == 0) {
    NA_character_
  } else {
    names <- split(touched$name, factor(phrase, unique(phrase)))
    paste(vapply(names(names), function(p) {
      n <- names[[p]]
      listed <- if (length(n) > 4) {
        sprintf("%s and %d more", paste(n[1:4], collapse = ", "), length(n) - 4)
      } else {
        paste(n, collapse = ", ")
      }
      paste(p, listed)
    }, ""), collapse = " \u00b7 ")
  }
}

# Each branch's label, with what it does to the genes after it. A cluster
# stands for alleles at several places, so one that spans reference names no
# genes: a gene between two of its alleles would read as hit. Nor does a
# branch that neither inserts nor deletes, which has no size to hit one with
name_branch_genes <- function(branches, genes) {
  if (!is.null(branches) && nrow(branches) > 0) {
    branches$genes <- vapply(seq_len(nrow(branches)), function(i) {
      b <- branches[i, , drop = FALSE]
      dispersed <- b$cluster && b$ref_end >= b$ref_start
      sized <- b$inserted_bp > 0 || b$deleted_bp > 0 || b$kind == "inversion"
      if (dispersed || !sized) NA_character_ else branch_genes(b, genes)
    }, "")
    named <- !is.na(branches$genes)
    branches$label[named] <- paste0(branches$label[named], ": ", branches$genes[named])
  }
  branches
}

# The gene lane: rows under the map, each gene in the first row where neither
# it nor its name, centred over it, meets another's. The bounds grow to hold
# the rows
place_genes <- function(tubemap, genes) {
  if (!is.null(genes) && nrow(genes) > 0) {
    r <- tubemap$ruler
    b <- tubemap$bounds
    # a folded map's labels grow with its width; any other map is drawn to
    # be read at its own 14 pixel text
    size <- tubemap$branch_size %||% 14
    spans <- lapply(seq_len(nrow(genes)), function(i) {
      ruler_extent(r, genes$start[i], genes$end[i])
    })
    drawn <- vapply(spans, nrow, 0L) > 0
    genes <- genes[drawn, , drop = FALSE]
    spans <- spans[drawn]
    genes$xmin <- vapply(spans, function(s) min(s$xmin), 0)
    genes$xmax <- vapply(spans, function(s) max(s$xmax), 0)
    # whether the map holds the gene's 3' end, where its arrowhead goes;
    # where it does not, the name carries the strand
    genes$three_prime <- ifelse(
      genes$strand == "+", genes$end <= max(r$start + r$length),
      genes$strand == "-" & genes$start >= min(r$start)
    )
    mark <- !genes$three_prime
    genes$label <- ifelse(
      mark & genes$strand == "+", paste(genes$name, "\u2192"),
      ifelse(mark & genes$strand == "-", paste("\u2190", genes$name), genes$name)
    )
    width <- nchar(genes$label) * size * 0.55
    genes$label_x <- pmin(pmax((genes$xmin + genes$xmax) / 2, b$minX + width / 2),
                          pmax(b$maxX - width / 2, b$minX + width / 2))
    left <- pmin(genes$xmin, genes$label_x - width / 2)
    right <- pmax(genes$xmax, genes$label_x + width / 2)
    row_end <- numeric()
    row <- integer(nrow(genes))
    for (i in order(left)) {
      free <- which(row_end + size < left[i])
      row[i] <- if (length(free)) free[1] else length(row_end) + 1L
      row_end[row[i]] <- right[i]
    }
    pitch <- size * 2.8
    genes$label_y <- b$maxY + size * 1.2 + (row - 1) * pitch
    genes$y <- genes$label_y + size * 1.3
    exons <- do.call(rbind, lapply(seq_len(nrow(genes)), function(i) {
      e <- genes$exons[[i]]
      parts <- do.call(rbind, lapply(seq_len(nrow(e)), function(k) {
        ruler_extent(r, e[k, "start"], e[k, "end"])
      }))
      if (NROW(parts)) cbind(name = genes$name[i], parts, y = genes$y[i])
    }))
    rownames(genes) <- NULL
    tubemap$genes <- genes[setdiff(names(genes), "exons")]
    tubemap$exons <- exons %||% data.frame(name = character(), xmin = numeric(),
                                           xmax = numeric(), y = numeric())
    tubemap$gene_size <- size
    tubemap$bounds$maxY <- b$maxY + length(row_end) * pitch + size * 0.4
  }
  tubemap
}
