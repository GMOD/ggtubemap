the <- new.env(parent = emptyenv())

.onLoad <- function(libname, pkgname) {
  the$pid <- Sys.getpid()
}

js_context <- function() {
  if (is.null(the$ctx)) {
    if (engine_forked(the$pid)) {
      stop(
        "V8 hangs starting in a forked worker, such as parallel::mclapply()'s: ",
        "lay out in a socket cluster, such as parallel::makeCluster()'s",
        call. = FALSE
      )
    }
    ctx <- V8::v8()
    ctx$source(system.file("js", "tubemap-core.js", package = "ggtubemap"))
    the$ctx <- ctx
  }
  the$ctx
}

# A JavaScript error reaches R as "Error: <message>"; R adds its own prefix
js_call <- function(fun, ...) {
  tryCatch(
    js_context()$call(fun, ...),
    error = function(e) stop(sub("^Error: ", "", conditionMessage(e)), call. = FALSE)
  )
}

# camelCase is what the layout reads; snake_case is what R users write
rename_fields <- function(x, from, to) {
  hit <- match(names(x), from)
  names(x)[!is.na(hit)] <- to[hit[!is.na(hit)]]
  x
}

# a missing field is left out, as the layout reads a null one as given
as_rows <- function(x) {
  rows <- if (is.data.frame(x)) {
    lapply(seq_len(nrow(x)), function(i) lapply(x, `[[`, i))
  } else {
    x
  }
  lapply(rows, function(row) {
    row[!vapply(row, function(v) is.null(v) || (length(v) == 1 && is.na(v)), logical(1))]
  })
}

# A data frame goes out as JSON already, one object per row without its NA
# fields, which jsonlite writes far faster than a list of rows
normalize_nodes <- function(nodes) {
  if (is.data.frame(nodes)) {
    nodes <- rename_fields(nodes, c("sequence_length", "abridged"),
                           c("sequenceLength", "lengthOnly"))
    nodes$name <- as.character(nodes$name)
    jsonlite::toJSON(nodes, dataframe = "rows", digits = NA)
  } else {
    lapply(nodes, function(n) {
      n <- rename_fields(n, "sequence_length", "sequenceLength")
      n$name <- as.character(n$name)
      n
    })
  }
}

normalize_tracks <- function(tracks, type) {
  lapply(as_rows(tracks), function(t) {
    check_count_name(t)
    t <- rename_fields(
      t,
      c("source_track_id", "sequence_new", "first_node_offset",
        "final_node_cover_length", "index_of_first_base"),
      c("sourceTrackID", "sequenceNew", "firstNodeOffset",
        "finalNodeCoverLength", "indexOfFirstBase")
    )
    # I() keeps a one-node path a JSON array under auto_unbox
    t$sequence <- I(as.character(unlist(t$sequence)))
    if (is.null(t$sourceTrackID)) t$sourceTrackID <- if (type == "read") 1L else 0L
    if (type == "read") t$type <- "read"
    t
  })
}

check_count_name <- function(track) {
  stale <- intersect(c("frequency", "freq"), names(track))
  if (length(stale)) {
    stop(sprintf("A track's count of identical haplotypes is `count`, not `%s`: rename the column.",
                 stale[1]),
         call. = FALSE)
  }
}

# Shapes find their track by id, so a track or read without one takes the next
# id past every id given
fill_ids <- function(tracks) {
  ids <- lapply(tracks, `[[`, "id")
  missing <- vapply(ids, is.null, logical(1))
  first <- max(-1L, unlist(ids)) + 1L
  tracks[missing] <- Map(function(t, id) {
    t$id <- id
    t
  }, tracks[missing], first + seq_len(sum(missing)) - 1L)
  tracks
}

# an empty list goes out as {}, not []
as_object <- function(x) if (length(x) == 0) structure(list(), names = character()) else x

compact <- function(x) {
  if (is.list(x) && !is.data.frame(x)) {
    kept <- lapply(x[!vapply(x, is.null, logical(1))], compact)
    if (length(kept) == 0 && !is.null(names(x))) as_object(kept) else kept
  } else {
    x
  }
}

#' Lay out a pangenome graph as a tube map
#'
#' Runs the sequenceTubeMap layout from `@jbrowse/tubemap-core` and returns
#' every shape it draws as polygons in layout pixels, ready for the
#' `geom_tubemap_*()` layers. How it lays out is a spec in the graph grammar
#' bandage-core, ggbandage and the tube map viewers share: each argument
#' below is one part of it, spelled as in `@jbrowse/tubemap-core`'s
#' `TubeMapSpec`.
#'
#' @param graph A list with `nodes` and `tracks`, as [read_gfa()] or
#'   [tubemap_example()] return. `nodes` is a data frame or list with `name`
#'   and `seq` (or `sequence_length`); `tracks` is a list, or a data frame with
#'   a list column, each with a `name` and a `sequence` of node names, `-name`
#'   for a reverse visit. The first track is the reference.
#' @param transform The steps run on the graph before layout, each once and
#'   in this order:
#'   `"merge"` joins each chain of nodes with no branch between, and
#'   `"unstrand"` drops strand, so a read or band of either strand draws as
#'   forward and the two strands of an edge band together. A character vector
#'   or a list of steps, as `list(list(type = "merge"))`. A folded graph
#'   merges nothing by default, since its branches name its nodes; the fold
#'   itself is [read_gfa()]'s `fold`.
#' @param nodes The nodes part: `list(encoding = list(width = ))`, ggplot2's
#'   `width` aesthetic, a node's length along the map. `list(scale = list(type
#'   = "identity"))`, the default here, draws a base per character, the only
#'   width at which bases print; `list(scale = list(type = "log"))`, the
#'   grammar's default where no width is stated, the log of its length;
#'   `list(scale = list(type = "linear", domain = c(0, 100), range = c(0, 1)))`
#'   100 bases to the layout pixel; `list(value = 84)` every node 84 pixels. A
#'   width naming its `field`, `"length"`, is linear with no `type`. A folded graph
#'   is drawn by default at the linear scale that spans its reference across
#'   about 1,100 pixels, so a variant's size reads off the map. A linear scale
#'   with no `domain` or `range` draws 100 bases a character.
#' @param tubes The haplotypes part: `stat = "band"` draws one band per edge in
#'   place of the haplotypes beside the reference, each shaded by its `share`
#'   of them, on any graph but a folded one, whose tracks each stand for
#'   `count` haplotypes; `encoding = list(strokeWidth = )` sets a tube's width in layout
#'   pixels, as `list(value = 6)`, or by `count`, a track's `count`,
#'   its count of identical haplotypes: `list(field = "count")`, or
#'   `list(scale = list(type = "linear"))`, draws n haplotypes n tubes wide,
#'   and the default `"log"` scale, `list(scale = list(type = "log"))`, grows
#'   slowly, drawing a tube with none at its `invalid` width, 15.
#' @param reads The reads part: `data`, reads in sequenceTubeMap's extracted
#'   form, by default the graph's; `show = FALSE` draws none; `stat = "band"`
#'   one band per edge; and `filter`, the predicates a read must meet, as
#'   `list(list(field = "mapping_quality", gte = 20))`: `gte`, `gt`, `lte` and
#'   `lt` bound `mapping_quality` or `score`, a read with none counting as 0,
#'   and `equal`, `oneOf` or `noneOf` tests `read_group`, `sample_name` and
#'   `name`, `NA` for a read with none, and `is_reverse`. A graph [read_gfa()]
#'   folded draws no reads, with a warning: reads map to the graph's own
#'   nodes, which the fold merged.
#' @param facet One panel per value of a field, stacked: `"sample_name"` or
#'   `"read_group"` splits the reads, and `"sample"` the haplotypes, by the
#'   sample in their PanSN names; on a folded graph, `"sample"` draws a
#'   separate track for each haplotype. A string, or `list(field = )`.
#' @param genes Genes to draw in a lane under the map, placed along the ruler
#'   track by its coordinates: the path or URL of a GFF3, GTF or BED file,
#'   plain or gzipped, or a data frame with `name`, `start` and `end`, 0-based
#'   and half-open as BED's are, and optionally `contig`, `strand` and
#'   `exons`, a list column of two-column matrices of `start` and `end`. A
#'   bgzipped file with a tabix `.tbi` or `.csi` index beside it is read over
#'   the map's stretch of the reference alone, and any other file whole. The
#'   format is told from the file's rows. A GFF3 or GTF gene is a top-level
#'   feature with the `exon` rows of its transcripts, named by its `Name`,
#'   `gene_name`, `gene` or `gene_id`. A BED12 row's blocks are its exons. A
#'   gene with no exons is one exon, and rows of one name and strand that
#'   overlap or touch, a gene's transcripts, are one gene. The contig may be
#'   spelled with or without `chr`, the mitochondrion as `M` or `MT`, and a
#'   gene with none is taken to be on the ruler's. On a folded graph
#'   each branch's label also says what it does to the genes, as "deletes
#'   GSTM1".
#' @param curve_steps Straight pieces per Bézier when curves are flattened.
#' @param haplotype_genes Genes on the haplotypes' own contigs, for sequence
#'   the reference lacks, such as a further copy of a gene: a file or a data
#'   frame as `genes` takes, with a `contig` for every gene, and a file is read
#'   whole. A contig is named as in the walk, `"HG01978#2#CM089273.1"`, or
#'   alone, `"CM089273.1"`; one alone that several walks have is an error.
#'   Positions are on the contig, also where the walk is of part of it. Every
#'   gene the map reaches is drawn in the lane along its haplotype's walk, on
#'   the reference's nodes and off them, in rows for each haplotype under the
#'   reference's, and labelled as "C4A · HG01978#2". A message names a gene
#'   that lies in sequence `fold` merged away, which is not drawn. On a folded
#'   graph the label of a branch says how much of each gene its inserted nodes
#'   hold and in which haplotype, as "holds 87% of C4A and 13% of C4B in
#'   HG01978#2", and names the reference's genes as "GRCh38's C4A". The label
#'   counts every haplotype with the branch, and says what it holds for those
#'   with genes in `haplotype_genes` alone.
#' @return A `tubemap` object: a list of data frames (`shapes`, `tracks`,
#'   `nodes`, `outlines`, `bases`, `mismatches`, `panels`, `ruler`), the
#'   `bounds` and the `spec` laid out. A track's `part` is `"tubes"` or
#'   `"reads"`, the part it draws, so a band of haplotypes is a tube; a band's
#'   `share` is the fraction of the banded haplotypes taking it. A read's
#'   shapes and mismatches carry `read`, its place among the reads given, so a
#'   value per read joins as `values[shapes$read]`; its shapes also carry
#'   `follows`, the one haplotype laid out whose path takes every node of the
#'   read and every edge between them, in either direction, or `NA` when
#'   several or none do. `follows` does not look at the read's mismatches. A
#'   band of reads has neither. For a folded
#'   graph, the shapes' `allele` lists the variants on each track's path, as
#'   the branch labels name them, or `"as GRCh38"` for none; `branches` is the graph's
#'   `branches` with where each is drawn
#'   (`xmin`, `xmax`, `x` and `y`, `NA` for one with no box or tube of its
#'   own) and where its label goes (`label_x`, `label_y`), the same for every
#'   branch of a `group`, and the `bounds` hold the labels; `tubes` is the
#'   graph's `tubes`; and `pieces` has a row for each straight piece of a tube in each `panel`, cut where it enters and leaves the
#'   nodes its walk steps on: whether it `reads` a node or passes outside one,
#'   and its `direction`, 1 left to right and -1 right to left. `ruler` holds
#'   each node visit of the ruler track, the first track with an
#'   `index_of_first_base`, in coordinate order, with the 1-based `start` of
#'   each; it is empty when no track has one. With `genes` or
#'   `haplotype_genes`, `genes` has a row for each pass over a gene of the walk
#'   it is on, the reference's or a haplotype's, a run of nodes it reads in
#'   one sweep across the map: the gene's `name`, `start` and `end`, 1-based
#'   and closed, on its `contig`, and `strand`; its `haplotype`, `NA` for the
#'   reference's genes, which the other gene tables have too; which `pass` it
#'   is of how many `passes`, in the order the walk reads them; where it is drawn (`xmin`, `xmax`, `y`),
#'   its `label` and the `label_y` of its row; whether it holds the gene's 3'
#'   end (`three_prime`) and at what x (`three_prime_x`); the way the gene
#'   reads in it (`direction`, 1 left to right and -1 right to left, `NA`
#'   with no strand); and an `id` the other gene tables carry. `gene_labels`
#'   has a row for each name drawn, at `label_x`, once every 800 layout
#'   pixels along a long pass; `gene_lines` a row for each straight stretch
#'   of a pass's line, of `kind` `"node"`, `"gap"` between two nodes, or
#'   `"stub"` where the gene goes on past the pass; and `exons`
#'   a row for each piece of an exon. The lane has 12 rows at most, and
#'   `unplaced_genes` names the genes it had no room for, which
#'   [autoplot.tubemap()] counts under the map. A folded graph's `branches`
#'   gain `genes`, what each does to the reference's genes, and
#'   `haplotype_genes`, what each holds of the haplotypes', `NA` for none; and
#'   the `bounds` hold the lane.
#'   `left_out` is the graph's `left_out`, the haplotypes [read_gfa()]
#'   drew no track for, which [autoplot.tubemap()] names under the map.
#'   `nodes` and `outlines` have `abridged`, `TRUE` for a stretch of a
#'   haplotype whose sequence [read_gfa()] did not read, which is drawn as a
#'   hollow box: its `sequence_length` is the stretch's, its width that of
#'   the words it carries, in `label`, not to scale. `length_only` holds the
#'   text of the key for such boxes and its count of haplotypes, and is
#'   `NULL` where the map has none.
#' @export
#' @examples
#' tm <- tubemap_layout(tubemap_example("example-6"))
#' tm
#'
#' # one band per edge, as thick as the reads taking it, at least 20 MAPQ
#' tubemap_layout(
#'   tubemap_example("brca1"),
#'   nodes = list(encoding = list(width = list(scale = list(type = "log")))),
#'   reads = list(stat = "band", filter = list(list(field = "mapping_quality", gte = 20)))
#' )
tubemap_layout <- function(graph, transform = "merge",
                           nodes = list(encoding = list(width = list(scale = list(type = "identity")))),
                           tubes = NULL, reads = NULL, facet = NULL,
                           genes = NULL, curve_steps = 16, haplotype_genes = NULL) {
  folded <- isTRUE(graph$fold$folded)
  if (folded && missing(transform)) transform <- character()
  check_nodes(nodes)
  check_tubes(tubes)
  check_reads(reads)
  if (folded && identical(tubes[["stat"]], "band")) {
    stop("A folded track stands for `count` haplotypes, and a band would count it as one: ",
         "draw a folded graph's tubes without `stat = \"band\"`.",
         call. = FALSE)
  }
  read_data <- if ("data" %in% names(reads)) reads[["data"]] else graph$reads
  if (folded && length(read_data)) {
    warning(
      sprintf("The %d reads are not drawn: they map to the graph's own nodes, which `fold` merged.",
              NROW(read_data)),
      call. = FALSE
    )
    read_data <- NULL
  }
  if (folded && !is.null(haplotype_genes) && is.null(graph$walks)) {
    stop("The folded graph has no `walks` to place `haplotype_genes` by: read it again with `read_gfa()`.",
         call. = FALSE)
  }
  if (folded && missing(nodes)) {
    nodes <- list(encoding = list(width = folded_width(graph)))
  }
  if (folded && identical(facet_part(facet)$field, "sample")) {
    graph <- split_haplotypes(graph)
  }
  spec <- compact(list(
    transform = transform_steps(transform),
    nodes = nodes,
    tubes = tubes,
    reads = read_part(reads),
    facet = facet_part(facet)
  ))
  tracks <- normalize_tracks(graph$tracks, "haplotype")
  read_data <- if (is.null(read_data)) list() else normalize_tracks(read_data, "read")
  all <- fill_ids(c(tracks, read_data))
  request <- list(
    nodes = normalize_nodes(graph$nodes),
    tracks = all[seq_along(tracks)],
    reads = all[length(tracks) + seq_along(read_data)],
    spec = as_object(spec),
    steps = curve_steps,
    places = !is.null(haplotype_genes)
  )
  # assigned, so that none is left out: the bridge would read a null as a count
  request$abridged <- haplotypes_abridged(graph$abridged)
  json <- jsonlite::toJSON(request, auto_unbox = TRUE, null = "null",
                           na = "null", digits = NA, json_verbatim = TRUE)
  out <- jsonlite::fromJSON(js_call("tubemapLayout", as.character(json)))
  if (is.null(out)) {
    stop("No visible track is left to lay out.", call. = FALSE)
  }
  tubemap <- with_reads(new_tubemap(out, spec, graph$left_out), tracks, request$reads)
  if (!is.null(tubemap$length_only)) {
    tubemap$length_only$beside <- attr(graph$abridged, "reference")
  }
  if (folded) {
    tubemap$fold <- graph$fold
    tubemap$shapes$allele <- track_alleles(graph)[tubemap$shapes$track_id + 1L]
  }
  on_ruler <- if (!is.null(genes)) genes_on_ruler(genes, tubemap$ruler)
  on_haplotypes <- if (!is.null(haplotype_genes)) {
    genes_on_haplotypes(haplotype_genes, graph, tracks, as_frame(out$places))
  }
  if (!is.null(on_ruler) || !is.null(on_haplotypes)) {
    graph$branches <- name_branch_genes(graph$branches, on_ruler, on_haplotypes, graph)
  }
  one_based(place_genes(if (folded) place_branches(tubemap, graph) else tubemap,
                        bind_genes(on_ruler, on_haplotypes)))
}

# The layout counts the ruler from 0, as BED and `index_of_first_base` do; a
# person reads positions from 1, as a `region` gives them
one_based <- function(tubemap) {
  if (nrow(tubemap$ruler)) tubemap$ruler$start <- tubemap$ruler$start + 1
  if (NROW(tubemap$genes)) tubemap$genes$start <- tubemap$genes$start + 1
  tubemap
}

# The walks with a stretch not read among the cut's haplotypes, as gfa-tabix
# lists them, for the key's count
haplotypes_abridged <- function(abridged) {
  total <- attr(abridged, "haplotypes")
  if (!is.null(total)) {
    list(
      walks = as_rows(stats::setNames(abridged, sub("^walk$", "name", names(abridged)))),
      haplotypes = total
    )
  }
}

with_reads <- function(tubemap, tracks, reads) {
  ids <- vapply(reads, function(r) as.numeric(r$id), numeric(1))
  read <- match(tubemap$shapes$track_id, ids)
  haplotype_names <- vapply(tracks, function(t) as.character(t$name %||% ""), "")
  tubemap$shapes$read <- read
  tubemap$shapes$follows <- factor(
    read_follows(tracks, haplotype_names, reads)[read],
    levels = union(levels(tubemap$shapes$haplotype), haplotype_names)
  )
  tubemap$mismatches$read <- match(tubemap$mismatches$read_id, ids)
  tubemap
}

read_follows <- function(tracks, haplotype_names, reads) {
  nodes_of <- function(steps) unique(sub("^-", "", steps))
  flip <- function(steps) ifelse(startsWith(steps, "-"), sub("^-", "", steps), paste0("-", steps))
  edges_of <- function(steps) paste(steps[-length(steps)], steps[-1])
  steps <- lapply(tracks, function(t) as.character(t$sequence))
  track_edges <- lapply(steps, function(s) c(edges_of(s), edges_of(rev(flip(s)))))
  track_nodes <- lapply(steps, nodes_of)
  holders <- split(rep(seq_along(tracks), lengths(track_nodes)), unlist(track_nodes))
  vapply(reads, function(r) {
    read_steps <- as.character(r$sequence)
    held <- Reduce(intersect, holders[nodes_of(read_steps)], seq_along(tracks))
    walked <- Filter(function(i) all(edges_of(read_steps) %in% track_edges[[i]]), held)
    fits <- unique(haplotype_names[unlist(walked)])
    if (length(fits) == 1) fits else NA_character_
  }, "")
}

split_haplotypes <- function(graph) {
  members <- lapply(graph$tracks, function(t) t$haplotypes %||% t$name)
  copies <- rep(seq_along(graph$tracks), lengths(members))
  graph$tracks <- Map(function(i, name) {
    t <- graph$tracks[[i]]
    t$name <- name
    t$count <- 1L
    t$haplotypes <- name
    t
  }, copies, unlist(members))
  new_index <- split(seq_along(copies), copies)
  if (!is.null(graph$branches)) {
    graph$branches$tracks <- I(lapply(graph$branches$tracks, function(i) {
      unname(unlist(new_index[as.character(i)]))
    }))
  }
  if (!is.null(graph$tubes)) {
    graph$tubes <- graph$tubes[copies, , drop = FALSE]
    graph$tubes$name <- vapply(graph$tracks, `[[`, "", "name")
    graph$tubes$track <- seq_along(copies)
    graph$tubes$haplotypes <- 1L
    rownames(graph$tubes) <- NULL
  }
  graph
}

track_alleles <- function(graph) {
  reference <- sub("#.*", "", graph$tracks[[1]]$name)
  names <- sub(", [0-9,]+( of [0-9,]+( spanning)?)? haplotypes?$", "", graph$branches$label)
  vapply(seq_along(graph$tracks), function(i) {
    taken <- vapply(graph$branches$tracks, function(t) i %in% t, logical(1))
    if (i == 1) reference
    else if (any(taken)) paste(names[taken], collapse = " + ")
    else paste("as", reference)
  }, "")
}

# The grammar has these keys and no others, so a misspelt one fails rather
# than being dropped by the layout unread. Read with [[ ]], since $ would take
# a misspelling that begins a key for the key.
check_keys <- function(x, path, keys) {
  if (!is.list(x) || is.data.frame(x) || (length(x) && is.null(names(x)))) {
    stop(sprintf("`%s` is a named list of %s.", path,
                 paste0("`", keys, "`", collapse = ", ")),
         call. = FALSE)
  }
  unknown <- setdiff(names(x), keys)
  if (length(unknown)) {
    stop(sprintf("`%s` has no %s; it takes %s.", path,
                 paste0("`", unknown, "`", collapse = ", "),
                 paste0("`", keys, "`", collapse = ", ")),
         call. = FALSE)
  }
}

check_value <- function(x, path, values) {
  if (!is.null(x) && !(length(x) == 1 && x %in% values)) {
    stop(sprintf("`%s` is one of %s.", path, paste0("`", values, "`", collapse = ", ")),
         call. = FALSE)
  }
}

check_number <- function(x, path) {
  if (!is.null(x) && !(is.numeric(x) && length(x) == 1 && is.finite(x))) {
    stop(sprintf("`%s` is a number.", path), call. = FALSE)
  }
}

check_size <- function(x, path) {
  if (!is.null(x) && !(is.numeric(x) && length(x) == 1 && is.finite(x) && x >= 0)) {
    stop(sprintf("`%s` is a number of 0 or more.", path), call. = FALSE)
  }
}

# A width stating its field is linear unless its scale says otherwise; one
# stating neither field nor value is the default, a log scale, with the scale
# it states laid over it
check_scale_ends <- function(width, path) {
  scale <- width[["scale"]]
  ends <- intersect(c("domain", "range"), names(scale))
  if (length(ends) && is.null(scale[["type"]]) && is.null(width[["field"]])) {
    stop(sprintf("`%s$scale` states `%s`, which a linear scale takes: give it `type = \"linear\"`.",
                 path, ends[1]),
         call. = FALSE)
  }
}

is_linear <- function(width) {
  type <- width[["scale"]][["type"]]
  if (is.null(type)) !is.null(width[["field"]]) else identical(type, "linear")
}

# A linear scale runs through zero, so each end is c(0, n)
check_linear <- function(scale, path) {
  for (end in intersect(c("domain", "range"), names(scale))) {
    pair <- scale[[end]]
    if (!(is.numeric(pair) && length(pair) == 2 && pair[1] == 0 && pair[2] > 0)) {
      stop(sprintf("`%s$%s` is c(0, n), n above 0.", path, end), call. = FALSE)
    }
  }
}

check_nodes <- function(nodes) {
  if (is.null(nodes)) {
    return()
  }
  check_keys(nodes, "nodes", "encoding")
  encoding <- nodes[["encoding"]]
  if (is.null(encoding)) {
    return()
  }
  check_keys(encoding, "nodes$encoding", "width")
  width <- encoding[["width"]]
  path <- "nodes$encoding$width"
  if (is.null(width)) {
    return()
  }
  if ("value" %in% names(width)) {
    check_keys(width, path, "value")
    check_size(width[["value"]], paste0(path, "$value"))
  } else {
    check_keys(width, path, c("field", "scale"))
    check_value(width[["field"]], paste0(path, "$field"), "length")
    scale <- width[["scale"]]
    if (!is.null(scale)) {
      check_keys(scale, paste0(path, "$scale"), c("type", "domain", "range"))
      check_value(scale[["type"]], paste0(path, "$scale$type"), c("identity", "linear", "log"))
      check_scale_ends(width, path)
      if (is_linear(width)) {
        check_linear(scale, paste0(path, "$scale"))
      } else {
        check_keys(scale, paste0(path, "$scale"), "type")
      }
    }
  }
}

check_tubes <- function(tubes) {
  if (is.null(tubes)) {
    return()
  }
  check_keys(tubes, "tubes", c("stat", "encoding"))
  check_value(tubes[["stat"]], "tubes$stat", c("identity", "band"))
  encoding <- tubes[["encoding"]]
  if (is.null(encoding)) {
    return()
  }
  check_keys(encoding, "tubes$encoding", "strokeWidth")
  width <- encoding[["strokeWidth"]]
  path <- "tubes$encoding$strokeWidth"
  if (is.null(width)) {
    return()
  }
  if ("value" %in% names(width)) {
    check_keys(width, path, "value")
    check_size(width[["value"]], paste0(path, "$value"))
    return()
  }
  check_keys(width, path, c("field", "scale"))
  check_value(width[["field"]], paste0(path, "$field"), "count")
  scale <- width[["scale"]]
  if (!is.null(scale)) {
    check_keys(scale, paste0(path, "$scale"), c("type", "invalid", "domain", "range"))
    check_value(scale[["type"]], paste0(path, "$scale$type"), c("log", "linear"))
    check_scale_ends(width, path)
    if (is_linear(width)) {
      check_keys(scale, paste0(path, "$scale"), c("type", "domain", "range"))
      check_linear(scale, paste0(path, "$scale"))
    } else {
      check_keys(scale, paste0(path, "$scale"), c("type", "invalid"))
      check_size(scale[["invalid"]], paste0(path, "$scale$invalid"))
    }
  }
}

check_reads <- function(reads) {
  if (is.null(reads)) {
    return()
  }
  if (!is.list(reads) || is.data.frame(reads) || is.null(names(reads))) {
    stop("`reads` is the reads part; give the reads themselves as `reads = list(data = )`.",
         call. = FALSE)
  }
  check_keys(reads, "reads", c("data", "show", "stat", "filter"))
  show <- reads[["show"]]
  if (!is.null(show) && !(is.logical(show) && length(show) == 1 && !is.na(show))) {
    stop("`reads$show` is TRUE or FALSE.", call. = FALSE)
  }
  check_value(reads[["stat"]], "reads$stat", c("identity", "band"))
  for (predicate in read_filter(reads[["filter"]])) check_predicate(predicate)
}

read_bounds <- c("gte", "gt", "lte", "lt")
read_memberships <- c("equal", "oneOf", "noneOf")
read_fields <- list(
  number = c("mapping_quality", "score"),
  text = c("read_group", "sample_name", "name"),
  flag = "is_reverse"
)

check_predicate <- function(predicate) {
  check_keys(predicate, "reads$filter", c("field", read_bounds, read_memberships))
  field <- predicate[["field"]]
  check_value(field, "reads$filter field", unlist(read_fields, use.names = FALSE))
  if (is.null(field)) {
    stop("A read filter is `list(field = , gte = )`, with the bound or membership of its field.",
         call. = FALSE)
  }
  stated <- names(predicate)
  if (field %in% read_fields$number) {
    if (!any(read_bounds %in% stated) || any(read_memberships %in% stated)) {
      stop(sprintf("A read filter on `%s` takes one or more of %s.", field,
                   paste0("`", read_bounds, "`", collapse = ", ")),
           call. = FALSE)
    }
    for (bound in intersect(read_bounds, stated)) {
      check_number(predicate[[bound]], paste0("reads$filter ", bound))
    }
  } else {
    if (sum(read_memberships %in% stated) != 1 || any(read_bounds %in% stated)) {
      stop(sprintf("A read filter on `%s` takes one of %s.", field,
                   paste0("`", read_memberships, "`", collapse = ", ")),
           call. = FALSE)
    }
    # unlist() drops a NULL, which is none as NA is
    members <- unlist(lapply(predicate[intersect(read_memberships, stated)], function(m) {
      if (is.list(m)) lapply(m, function(v) v %||% NA) else m
    }), use.names = FALSE)
    flag <- field %in% read_fields$flag
    fits <- if (flag) {
      is.logical(members) && !anyNA(members)
    } else {
      is.character(members) || (is.logical(members) && all(is.na(members)))
    }
    if (!fits || (!is.null(predicate[["equal"]]) && length(predicate[["equal"]]) != 1)) {
      stop(sprintf("`reads$filter` on `%s` tests %s.", field,
                   if (flag) "`TRUE` or `FALSE`" else "text, or `NA` for none"),
           call. = FALSE)
    }
  }
}

# One predicate stated alone, or a list of them
read_filter <- function(filter) {
  if (!is.null(filter) && !is.null(names(filter))) list(filter) else filter
}

transform_steps <- function(transform) {
  steps <- lapply(as.list(transform), function(step) {
    if (is.list(step)) step else list(type = step)
  })
  for (step in steps) check_keys(step, "transform", "type")
  types <- vapply(steps, function(step) as.character(step[["type"]]), "")
  if ("fold" %in% types) {
    stop("A tube map's fold runs as the graph is read: `read_gfa(fold = )`.", call. = FALSE)
  }
  unknown <- setdiff(types, c("merge", "unstrand"))
  if (length(unknown)) {
    stop(sprintf("`transform` has no step %s; its steps are `merge` and `unstrand`.",
                 paste0("`", unknown, "`", collapse = ", ")),
         call. = FALSE)
  }
  if (!identical(types, intersect(c("merge", "unstrand"), types))) {
    stop("`transform` runs each step once, in the order `merge`, `unstrand`.", call. = FALSE)
  }
  steps
}

# The reads part without its data, which goes out beside the spec
members_as_arrays <- function(predicate) {
  for (key in c("oneOf", "noneOf")) {
    if (!is.null(predicate[[key]])) {
      # a NULL among them is none, as NA is, and compact() would drop it
      predicate[[key]] <- I(lapply(as.list(predicate[[key]]), function(m) m %||% NA))
    }
  }
  predicate
}

read_part <- function(reads) {
  part <- reads[setdiff(names(reads), "data")]
  if (!is.null(part[["filter"]])) part$filter <- lapply(read_filter(part[["filter"]]), members_as_arrays)
  if (length(part)) part
}

facet_part <- function(facet) {
  if (is.null(facet)) {
    return(NULL)
  }
  part <- if (is.list(facet)) facet else list(field = facet)
  check_keys(part, "facet", "field")
  # match.arg() takes NULL as its first choice
  if (is.null(part[["field"]])) {
    stop("`facet` is a field, or `list(field = )`.", call. = FALSE)
  }
  part$field <- match.arg(part[["field"]], c("sample_name", "read_group", "sample"))
  part
}

# The linear width at which a folded graph's reference spans about 1,100
# pixels, and never finer than a character to 100 bases
folded_width <- function(graph) {
  on_reference <- sub("^-", "", graph$tracks[[1]]$sequence)
  span <- sum(graph$nodes$sequence_length[match(on_reference, graph$nodes$name)])
  list(scale = list(type = "linear",
                    domain = c(0, max(100 / 8.401, ceiling(span / 1100))),
                    range = c(0, 1)))
}

node_width <- function(spec) spec[["nodes"]][["encoding"]][["width"]]

# Whether nodes are drawn a base per character, the width bases print at:
# the identity scale, not the log scale the grammar takes when none is stated
by_base <- function(spec) {
  identical(node_width(spec)[["scale"]][["type"]], "identity")
}

# What a node's width stands for, in words
width_words <- function(spec) {
  width <- node_width(spec)
  scale <- width[["scale"]]
  if (!is.null(width[["value"]])) {
    sprintf("every node %g px", width[["value"]])
  } else if (is_linear(width)) {
    # the bridge's defaults: 100 bases to a character
    domain <- scale[["domain"]] %||% c(0, 100)
    range <- scale[["range"]] %||% c(0, 8.401)
    sprintf("%g bp a px", domain[2] / range[2])
  } else if (identical(scale[["type"]], "identity")) {
    "a base per character"
  } else {
    "log widths"
  }
}

x_range <- function(shapes) {
  if (nrow(shapes)) range(shapes$x) else c(NA_real_, NA_real_)
}

# Where each branch of a folded graph is drawn: the box of its nodes, or for a
# deletion the gap between the two nodes it steps across and the top of the
# tube that steps
branch_anchor <- function(branch, tubemap) {
  outlines <- tubemap$outlines[tubemap$outlines$panel == 1, , drop = FALSE]
  boxes <- outlines[outlines$name %in% branch$nodes[[1]], , drop = FALSE]
  if (!branch$anchored) {
    rep(NA_real_, 3)
  } else if (nrow(boxes)) {
    c(x_range(boxes), min(boxes$y))
  } else {
    ends <- sort(c(x_range(outlines[outlines$name == branch$from, , drop = FALSE]),
                   x_range(outlines[outlines$name == branch$to, , drop = FALSE])))
    gap <- ends[2:3]
    tubes <- tubemap$shapes[tubemap$shapes$panel == 1 &
                              tubemap$shapes$track_id %in% (branch$tracks[[1]] - 1L), ,
                            drop = FALSE]
    across <- vapply(split(tubes, tubes$group), function(tube) {
      if (min(tube$x) <= mean(gap) && max(tube$x) >= mean(gap)) min(tube$y) else NA_real_
    }, 0)
    top <- if (all(is.na(across))) NA_real_ else min(across, na.rm = TRUE)
    c(gap, top)
  }
}

# The straight pieces of a folded graph's tubes, cut where they enter and
# leave the nodes their walk steps on: `reads` where a piece is inside such a
# node and not where it passes outside one, and `direction` 1 where the
# layout says the walk runs left to right and -1 right to left. A stretch
# outside its own nodes passes a node only where it runs `stub` pixels or more
# beside one; the stretch between two neighbouring nodes passes none and has
# no row
tube_pieces <- function(tubemap, tracks, stub = 20) {
  shapes <- tubemap$shapes[tubemap$shapes$shape == "rectangle", , drop = FALSE]
  boxes <- lapply(split(tubemap$outlines, tubemap$outlines$panel), function(o) {
    lapply(split(o, o$name), function(n) c(range(n$x), range(n$y)))
  })
  rows <- lapply(split(shapes, shapes$group), function(piece) {
    steps <- tracks[[piece$track_id[1] + 1]]$sequence
    box <- boxes[[as.character(piece$panel[1])]]
    x <- range(piece$x)
    y <- range(piece$y)
    stepped <- box[sub("^-", "", steps)]
    read <- vapply(stepped, function(b) {
      !is.null(b) && x[1] < b[2] && x[2] > b[1] && y[1] >= b[3] && y[2] <= b[4]
    }, logical(1))
    inside <- unique(do.call(rbind, c(list(matrix(numeric(), ncol = 2)),
                                      lapply(stepped[read], function(b) {
      c(max(x[1], b[1]), min(x[2], b[2]))
    }))))
    inside <- inside[order(inside[, 1]), , drop = FALSE]
    cuts <- c(x[1], t(inside), x[2])
    spans <- data.frame(xmin = cuts[-length(cuts)], xmax = cuts[-1],
                        reads = rep(c(FALSE, TRUE), length.out = length(cuts) - 1))
    beside <- vapply(seq_len(nrow(spans)), function(i) {
      any(vapply(box, function(b) min(spans$xmax[i], b[2]) - max(spans$xmin[i], b[1]) > stub,
                 logical(1)))
    }, logical(1))
    spans <- spans[spans$xmax > spans$xmin & (spans$reads | beside), , drop = FALSE]
    cbind(
      panel = rep(piece$panel[1], nrow(spans)),
      track_id = rep(piece$track_id[1], nrow(spans)), spans,
      ymin = rep(y[1], nrow(spans)), ymax = rep(y[2], nrow(spans)),
      direction = rep(if (piece$reverse[1] %in% TRUE) -1 else 1, nrow(spans))
    )
  })
  out <- do.call(rbind, rows)
  rownames(out) <- NULL
  out
}

# The label drawn for each branch: its group's where the table holds another of
# the group or `min_haplotypes` hid one, and its own where neither is so
drawn_labels <- function(branches) {
  shared <- branches$group %in% branches$group[duplicated(branches$group)] |
    (branches$group_hidden %||% rep(0, nrow(branches))) > 0
  ifelse(shared, branches$group_label, branches$label)
}

# Branch labels sit in rows above the map, one for each group of near branches,
# centred over those drawn where it fits, in text an 80th of the map's width.
# The bounds grow to hold the rows, and a label wider than the map
place_branches <- function(tubemap, graph) {
  branches <- graph$branches
  if (!is.null(branches)) {
    b <- tubemap$bounds
    anchors <- vapply(seq_len(nrow(branches)), function(i) {
      branch_anchor(branches[i, , drop = FALSE], tubemap)
    }, numeric(3))
    branches$xmin <- anchors[1, ]
    branches$xmax <- anchors[2, ]
    branches$x <- (branches$xmin + branches$xmax) / 2
    branches$y <- anchors[3, ]
    size <- max(14, (b$maxX - b$minX) / 80)
    row_end <- numeric()
    branches$label_x <- rep(NA_real_, nrow(branches))
    branches$label_width <- nchar(drawn_labels(branches)) * size * 0.55
    branches$label_y <- rep(NA_real_, nrow(branches))
    placed <- which(!is.na(branches$x))
    for (group in split(placed, branches$group[placed])) {
      reach <- range(branches$x[group])
      width <- branches$label_width[group[1]]
      left <- min(max(mean(reach) - width / 2, b$minX), max(b$maxX - width, b$minX))
      free <- which(row_end + size < min(left, reach[1]))
      row <- if (length(free)) free[1] else length(row_end) + 1
      row_end[row] <- max(left + width, reach[2])
      branches$label_x[group] <- left + width / 2
      branches$label_y[group] <- b$minY - size * (1.6 * row - 0.6)
    }
    tubemap$branches <- branches
    tubemap$branch_size <- size
    tubemap$tubes <- graph$tubes
    tubemap$pieces <- tube_pieces(tubemap, graph$tracks)
    if (length(row_end)) {
      tubemap$bounds$minY <- b$minY - size * 1.6 * length(row_end)
      tubemap$bounds$maxX <- max(b$maxX, row_end)
    }
  }
  tubemap
}

as_frame <- function(columns) {
  columns <- lapply(columns, function(col) {
    if (length(col) == 0) {
      logical(0)
    } else if (is.list(col)) {
      unlist(lapply(col, function(v) if (is.null(v)) NA else v))
    } else {
      col
    }
  })
  as.data.frame(columns, stringsAsFactors = FALSE)
}

# The layout sends each polygon's fields once with its vertex count `n`, and
# the vertices in `x` and `y`; one row per vertex is what the layers draw
as_polygons <- function(table) {
  n <- as.integer(unlist(table$n))
  fields <- setdiff(names(table), c("n", "x", "y"))
  as_frame(c(lapply(table[fields], rep, times = n), table[c("x", "y")]))
}

new_tubemap <- function(out, spec, left_out = NULL) {
  tracks <- as_frame(out$tracks)
  tracks$type[tracks$part == "tubes"] <- "haplotype"
  tracks$strand <- ifelse(is.na(tracks$is_reverse), NA,
                          ifelse(tracks$is_reverse, "-", "+"))
  track_info <- tracks[c("id", "name", "type", "part", "strand",
                         "mapping_quality", "sample_name", "read_group", "count",
                         "band_count", "band_label", "share")]
  names(track_info)[names(track_info) == "type"] <- "track_type"
  haplotype <- tracks$type == "haplotype" & is.na(tracks$share)
  track_info$haplotype <- factor(
    ifelse(haplotype, tracks$name, NA),
    levels = unique(tracks$name[haplotype][order(tracks$id[haplotype])])
  )

  shapes <- as_polygons(out$shapes)
  shapes <- cbind(shapes, track_info[match(shapes$track_id, track_info$id), -1])
  rownames(shapes) <- NULL

  nodes <- as_frame(out$nodes)
  nodes$abridged <- nodes$abridged %in% TRUE
  nodes$label <- as.character(nodes$label)
  outlines <- as_polygons(out$outlines)
  outlines$abridged <- outlines$abridged %in% TRUE
  mismatches <- as_frame(out$mismatches)
  mismatches <- cbind(
    mismatches,
    track_info[match(mismatches$read_id, track_info$id),
               c("name", "strand", "mapping_quality")]
  )
  rownames(mismatches) <- NULL

  structure(
    list(
      shapes = shapes,
      tracks = tracks,
      nodes = nodes,
      outlines = outlines,
      length_only = out$length_only,
      bases = node_bases(nodes),
      mismatches = mismatches,
      panels = as_frame(out$panels),
      ruler = as_frame(out$ruler),
      bounds = out$bounds,
      spec = spec,
      left_out = left_out,
      branches = NULL,
      branch_size = NULL,
      tubes = NULL,
      pieces = NULL,
      genes = NULL,
      gene_lines = NULL,
      gene_labels = NULL,
      exons = NULL,
      unplaced_genes = character(),
      gene_size = NULL
    ),
    class = "tubemap"
  )
}

# One row per base, centred on its share of the node's pixel extent, at the
# baseline sequenceTubeMap draws node sequence on. A node merged from runs
# with and without sequence has fewer bases than its length, and prints none.
node_bases <- function(nodes) {
  has_seq <- !is.na(nodes$seq) & nchar(nodes$seq) > 0 &
    nchar(nodes$seq) == nodes$sequence_length
  nodes <- nodes[has_seq, ]
  n <- nchar(nodes$seq)
  i <- sequence(n) - 1
  row <- rep(seq_len(nrow(nodes)), n)
  step <- (nodes$right - nodes$left) / n
  data.frame(
    panel = nodes$panel[row],
    node = nodes$name[row],
    x = nodes$left[row] + (i + 0.5) * step[row],
    y = nodes$y[row] + 4,
    base = as.character(unlist(strsplit(nodes$seq, ""), use.names = FALSE)),
    stringsAsFactors = FALSE
  )
}

#' @export
print.tubemap <- function(x, ...) {
  b <- x$bounds
  banded <- !is.na(x$tracks$band_count)
  haplotypes <- sum(x$tracks$type == "haplotype" & !banded)
  reads <- sum(x$tracks$part == "reads" & !banded)
  cat(sprintf(
    "<tubemap> %d nodes, %d haplotypes, %d reads%s in %d panel%s; %.0f x %.0f layout px (%s)\n",
    length(unique(x$nodes$name)), haplotypes, reads,
    if (any(banded)) sprintf(", %d bands", sum(banded)) else "", nrow(x$panels),
    if (nrow(x$panels) == 1) "" else "s",
    b$maxX - b$minX, b$maxY - b$minY, width_words(x$spec)
  ))
  invisible(x)
}
