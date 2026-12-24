#' @import ggplot2
#' @importFrom grid gTree gList gpar textGrob polygonGrob convertWidth unit
#' @importFrom grid setChildren makeContent
NULL

with_defaults <- function(mapping, defaults) {
  defaults[names(mapping)] <- mapping
  defaults
}

# A layer's fixed aesthetics: its defaults for those `mapping` leaves
# unmapped, then the caller's
fixed <- function(defaults, mapping, ...) {
  utils::modifyList(defaults[setdiff(names(defaults), names(mapping))], list(...))
}

tubemap_layer <- function(geom, data, mapping, params, show.legend = FALSE) {
  layer(
    data = data, mapping = mapping, stat = "identity", geom = geom,
    position = "identity", show.legend = show.legend, inherit.aes = FALSE,
    params = params
  )
}

# Points per layout pixel in the panel being drawn. coord_tubemap() keeps the
# aspect ratio at 1, so x alone gives it.
points_per_px <- function(px_range) {
  convertWidth(unit(1, "npc"), "inches", valueOnly = TRUE) / px_range * 72
}

# Text and strokes sized in layout pixels, so they scale with the drawing at
# any output size, as they do when sequenceTubeMap zooms. Text shrunk below
# `min_size` points is dropped, as the viewer hides sequence when zoomed out.
# With `points`, size is in points and stays put, as the viewer's labels do.
GeomTubemapText <- ggproto("GeomTubemapText", Geom,
  required_aes = c("x", "y", "label"),
  default_aes = aes(colour = "black", size = 14, alpha = NA, family = "mono",
                    fontface = 1, hjust = 0.5, vjust = 0),
  draw_panel = function(data, panel_params, coord, min_size = 1.5,
                        points = FALSE) {
    px_range <- if (points) NA else diff(panel_params$x.range)
    data <- coord$transform(data, panel_params)
    gTree(data = data, px_range = px_range, min_size = min_size,
          cl = "tubemap_text")
  },
  draw_key = draw_key_text
)

#' @export
makeContent.tubemap_text <- function(x) {
  d <- x$data
  fontsize <- if (is.na(x$px_range)) d$size else d$size * points_per_px(x$px_range)
  keep <- fontsize >= x$min_size
  if (!any(keep)) {
    return(setChildren(x, gList()))
  }
  d <- d[keep, , drop = FALSE]
  setChildren(x, gList(textGrob(
    d$label, d$x, d$y, default.units = "npc", hjust = d$hjust, vjust = d$vjust,
    gp = gpar(col = alpha(d$colour, d$alpha), fontsize = fontsize[keep],
              fontfamily = d$family, fontface = d$fontface)
  )))
}

GeomTubemapOutline <- ggproto("GeomTubemapOutline", Geom,
  required_aes = c("x", "y", "group"),
  default_aes = aes(colour = "black", fill = "white", alpha = 0.4,
                    linewidth = 2, linetype = 1),
  draw_panel = function(data, panel_params, coord) {
    px_range <- diff(panel_params$x.range)
    data <- coord$transform(data, panel_params)
    gTree(data = data, px_range = px_range, cl = "tubemap_outline")
  },
  draw_key = draw_key_polygon
)

#' @export
makeContent.tubemap_outline <- function(x) {
  d <- x$data
  first <- d[!duplicated(d$group), , drop = FALSE]
  # grid's lwd unit is 1/96 inch, or 3/4 of a point
  lwd <- pmax(first$linewidth * points_per_px(x$px_range) * 96 / 72, 0.25)
  setChildren(x, gList(polygonGrob(
    d$x, d$y, id = d$group, default.units = "npc",
    gp = gpar(col = first$colour, fill = alpha(first$fill, first$alpha),
              lwd = lwd, lty = first$linetype)
  )))
}

#' @exportS3Method ggplot2::fortify
fortify.tubemap <- function(model, data, ...) {
  structure(model$shapes, tubemap = model)
}

layout_of <- function(data) {
  model <- attr(data, "tubemap")
  if (is.null(model)) {
    stop("A tube map layer draws from `ggplot(<tubemap>)` or `data = <tubemap>`.", call. = FALSE)
  }
  model
}

# What a layer draws from: its own `data`, a tube map's rows, or the rows of
# the plot's tube map
table_from <- function(data, pick) {
  if (inherits(data, "tubemap")) {
    pick(data)
  } else if (is.null(data)) {
    function(plot_data) pick(layout_of(plot_data))
  } else {
    data
  }
}

# A table the layout leaves out is no rows, with the columns a layer maps
rows_of <- function(table, columns) {
  if (all(columns %in% names(table))) {
    table
  } else {
    as.data.frame(stats::setNames(rep(list(numeric()), length(columns)), columns))
  }
}

GeomTubemapTube <- ggproto("GeomTubemapTube", GeomPolygon,
  setup_data = function(data, params) {
    data$group <- match(data$group, unique(data$group))
    data
  }
)

tube_layer <- function(mapping, data, pick, seam, params) {
  # a gradient or pattern, a list, is no colour to stroke in
  if (seam && is.null(mapping$colour) && !is.list(params[["fill"]])) {
    # a hairline in each tube's own fill closes the gap antialiasing leaves
    # between tubes that share an edge; a translucent tube takes none, or its
    # edge would darken where stroke and fill overlap
    # after_scale() runs before the fixed aesthetics are set, so it reads
    # those from `params`
    fill_set <- params[["fill"]]
    alpha_set <- params[["alpha"]]
    mapping$colour <- aes(colour = after_scale({
      shown <- rep_len(alpha_set %||% alpha, length(fill))
      ifelse(is.na(shown) | shown >= 1, fill_set %||% fill, NA)
    }))$colour
    params$linewidth <- params$linewidth %||% 0.1
  }
  tubemap_layer(GeomTubemapTube, table_from(data, pick), mapping, params, show.legend = NA)
}

#' Tube map layers
#'
#' Each layer draws one part of a [tubemap_layout()]: the layout the plot was
#' made from, as `ggplot(tm) + geom_tubemap_nodes()`, or one given as `data`.
#' They map their own columns and ignore the plot's aesthetics, so they
#' combine freely with each other and with ordinary ggplot2 layers, which
#' draw from the layout's `shapes`. [autoplot.tubemap()] puts them together
#' with sequenceTubeMap's defaults.
#'
#' Shape tables carry their track's `name`, `haplotype`, `part`, `strand`,
#' `mapping_quality`, `sample_name`, `read_group` and `count`. A band also
#' carries `share`, and a read `read` and `follows`. Any of those can be
#' mapped. Text sizes and outline widths are in layout pixels and scale
#' with the plot.
#'
#' Tubes, bands and reads are stacked in the order of their rows: a tube
#' whose rows come later is drawn over one whose rows come before. Reorder
#' the layout's `shapes` to raise a tube over the others, such as one
#' haplotype drawn in colour over the rest in grey.
#'
#' @param mapping Aesthetics for the layer, added to its defaults.
#' @param data A [tubemap_layout()] to draw, by default the plot's; or a data
#'   frame of the rows to draw, with the columns the layer maps.
#' @param seam Stroke each opaque tube in its own fill, so no hairline of
#'   background shows between neighbouring tubes.
#' @param ... Fixed aesthetics, such as `fill = "grey40"` or `size = 12`.
#' @examples
#' tm <- tubemap_layout(tubemap_example("example-6"))
#' ggplot2::ggplot(tm) +
#'   geom_tubemap_tubes() +
#'   geom_tubemap_nodes() +
#'   coord_tubemap(tm) +
#'   theme_tubemap()
#' @name tubemap_layers
NULL

#' @describeIn tubemap_layers The tubes of the haplotypes, filled by
#'   `haplotype`; under `tubes = list(stat = "band")`, the reference's alone.
#' @export
geom_tubemap_tubes <- function(mapping = NULL, data = NULL, seam = TRUE, ...) {
  tube_layer(
    with_defaults(mapping, aes(x = x, y = y, group = group, fill = haplotype)), data,
    function(tm) tm$shapes[tm$shapes$part == "tubes" & is.na(tm$shapes$share), , drop = FALSE],
    seam, list(...)
  )
}

#' @describeIn tubemap_layers The bands of haplotypes, under `tubes = list(stat
#'   = "band")`, one per edge, shaded from pale to dark by their `share` of the
#'   banded haplotypes, half log so rare bands separate and half linear so
#'   common ones do too: oranges forward and purples on the reverse strand, as
#'   pantubemap shades them.
#' @export
geom_tubemap_bands <- function(mapping = NULL, data = NULL, seam = TRUE, ...) {
  tube_layer(
    with_defaults(mapping, aes(x = x, y = y, group = group, fill = I(.band_fill))), data,
    function(tm) {
      bands <- tm$shapes[tm$shapes$part == "tubes" & !is.na(tm$shapes$share), , drop = FALSE]
      bands$.band_fill <- share_fill(bands$band_count, bands$band_count / bands$share,
                                     bands$strand %in% "-")
      bands
    },
    seam, list(...)
  )
}

share_fill <- function(count, total, reverse) {
  total <- round(total)
  position <- ifelse(total <= 1, 1,
                     pmin(1, pmax(0, (log(count) / log(pmax(total, 2)) +
                                        (count - 1) / pmax(total - 1, 1)) / 2)))
  at <- 0.45 + 0.55 * position
  ramp <- function(name) grDevices::colorRamp(rev(grDevices::hcl.colors(9, name)))
  fill <- character(length(at))
  for (name in c("Oranges", "Purples")) {
    hit <- reverse == (name == "Purples")
    if (any(hit)) fill[hit] <- grDevices::rgb(ramp(name)(at[hit]), maxColorValue = 255)
  }
  fill
}

#' @describeIn tubemap_layers The reads, forward in reds and reverse in blues
#'   as JBrowse colours strands, shaded by read so neighbours differ, with
#'   opacity by mapping quality unless `mapping` says otherwise.
#' @export
geom_tubemap_reads <- function(mapping = NULL, data = NULL, seam = TRUE, ...) {
  tube_layer(
    with_defaults(mapping, aes(x = x, y = y, group = group, fill = I(.read_fill),
                               alpha = I(.mapq_alpha))),
    data,
    function(tm) {
      reads <- tm$shapes[tm$shapes$part == "reads", , drop = FALSE]
      reads$.read_fill <- tm$tracks$read_color[match(reads$track_id, tm$tracks$id)]
      reads$.mapq_alpha <- ifelse(is.na(reads$mapping_quality), 1,
                                  0.25 + 0.75 * pmin(reads$mapping_quality, 60) / 60)
      reads
    },
    seam, list(...)
  )
}

#' @describeIn tubemap_layers The node outlines, translucent white with a
#'   black edge 2 layout pixels wide. A stretch of a haplotype whose sequence
#'   [read_gfa()] did not read is a hollow box, pale grey with a solid grey
#'   edge, that says its length, such as "70 kb · length only", where it is
#'   wide enough. The box is as wide as those words, not to scale. It is
#'   mapped to `linetype` at the level `abridged`, and where the map has one
#'   and the plot no `linetype` scale, adding the layer adds the scale whose
#'   key reads "length only: sequence not read" with how many haplotypes have
#'   one, which a `linetype` scale added later replaces. `...` styles the
#'   other nodes, and of a hollow box only its `linewidth`.
#' @export
geom_tubemap_nodes <- function(mapping = NULL, data = NULL, ...) {
  mapping <- with_defaults(mapping, aes(x = x, y = y, group = group))
  outlines <- function(abridged) {
    function(tm) tm$outlines[(tm$outlines$abridged %in% TRUE) == abridged, , drop = FALSE]
  }
  labelled <- function(tm) {
    nodes <- rows_of(tm$nodes, c("x", "y", "pixel_width", "content_height", "label"))
    nodes[!is.na(nodes$label), , drop = FALSE]
  }
  given <- list(...)
  structure(
    list(
      tubemap_layer(GeomTubemapOutline, table_from(data, outlines(FALSE)), mapping, given),
      tubemap_layer(GeomTubemapOutline, table_from(data, outlines(TRUE)),
                    with_defaults(aes(linetype = "abridged"), mapping),
                    c(given[setdiff(names(given), names(HOLLOW_MARK))],
                      HOLLOW_MARK[setdiff(names(HOLLOW_MARK), names(mapping))]),
                    show.legend = c(linetype = TRUE, fill = FALSE, colour = FALSE)),
      tubemap_layer(GeomTubemapText, table_from(data, labelled),
                    aes(x = x + pixel_width / 2, y = y + content_height / 2, label = label),
                    list(min_size = 1.5, size = 12, vjust = 0.5, family = "sans",
                         colour = "#555555"))
    ),
    class = "tubemap_nodes",
    data = data
  )
}

#' @exportS3Method ggplot2::ggplot_add
ggplot_add.tubemap_nodes <- function(object, plot, ...) {
  data <- attr(object, "data")
  tm <- if (inherits(data, "tubemap")) data else if (is.null(data)) attr(plot$data, "tubemap")
  keyed <- any(tm$outlines$abridged %in% TRUE) && !plot$scales$has_scale("linetype")
  plot + c(unclass(object)) + (if (keyed) length_only_scale(tm$length_only))
}

# The one mark for sequence not read, as pantubemap draws it: pale grey with
# a solid mid-grey rim
HOLLOW_MARK <- list(fill = "#f0f0f0", colour = "#8a8a8a", alpha = 0.85)

length_only_scale <- function(length_only) {
  scale_linetype_manual(
    name = NULL, values = c(abridged = "solid"),
    labels = c(abridged = paste(c(length_only$key, if (!is.null(length_only$count)) {
      paste(c("in", length_only$count, if (!is.null(length_only$beside)) c("besides", length_only$beside)),
            collapse = " ")
    }), collapse = "\n")),
    guide = guide_legend(order = 2, override.aes = list(linewidth = 0.5))
  )
}

#' @describeIn tubemap_layers Each node's bases, 14 layout pixels high, in a
#'   monospaced font. Bases that would print smaller than `min_size` points
#'   are left out.
#' @param min_size Smallest text, in points, that a text layer draws.
#' @export
geom_tubemap_sequence <- function(mapping = NULL, data = NULL, min_size = 1.5, ...) {
  tubemap_layer(GeomTubemapText, table_from(data, function(tm) tm$bases),
                with_defaults(mapping, aes(x = x, y = y, label = base)),
                list(min_size = min_size, ...))
}

#' @describeIn tubemap_layers Each read's differences from the graph:
#'   substituted bases in text, deletions as grey bars, insertions as `*`.
#'   `mapping` and `...` style the text.
#' @param soft_clips Mark insertions at a read's ends, which
#'   sequenceTubeMap hides by default.
#' @param deletion_fill Fill of a deletion's bar.
#' @export
geom_tubemap_mismatches <- function(mapping = NULL, data = NULL, soft_clips = FALSE,
                                    min_size = 1.5, deletion_fill = "grey50", ...) {
  of_type <- function(type) {
    function(tm) {
      mm <- rows_of(tm$mismatches, c("type", "soft_clip", "x", "x_end", "y", "height", "seq"))
      mm[mm$type %in% type & (soft_clips | !(mm$soft_clip %in% TRUE)), , drop = FALSE]
    }
  }
  text <- function(type, defaults) {
    tubemap_layer(GeomTubemapText, table_from(data, of_type(type)),
                  with_defaults(mapping, defaults),
                  fixed(list(min_size = min_size, size = 12, hjust = 0), mapping, ...))
  }
  list(
    tubemap_layer(GeomRect, table_from(data, of_type("deletion")),
                  aes(xmin = x, xmax = x_end, ymin = y, ymax = y + height),
                  list(fill = deletion_fill)),
    text("substitution", aes(x = x + 1, y = y + height, label = seq)),
    text("insertion", aes(x = x - 3, y = y + height, label = "*"))
  )
}

#' @describeIn tubemap_layers Each facet panel's label above it, with a
#'   dashed rule between panels, as sequenceTubeMap draws them. Labels are
#'   `size` points at any scale; `mapping` and `...` style them.
#' @param size Label size in points.
#' @export
geom_tubemap_panel_labels <- function(mapping = NULL, data = NULL, size = 8, ...) {
  labelled <- function(tm) {
    panels <- tm$panels[!is.na(tm$panels$label), , drop = FALSE]
    panels$x <- rep(tm$bounds$minX, nrow(panels))
    panels$xend <- rep(tm$bounds$maxX, nrow(panels))
    panels$label_y <- panels$rule_y + 4
    rows_of(panels, c("x", "xend", "rule_y", "label_y", "label"))
  }
  list(
    tubemap_layer(GeomSegment, table_from(data, function(tm) labelled(tm)[-1, , drop = FALSE]),
                  aes(x = x, xend = xend, y = rule_y, yend = rule_y),
                  list(colour = "#bbbbbb", linetype = "dashed", linewidth = 0.3)),
    tubemap_layer(GeomTubemapText, table_from(data, labelled),
                  with_defaults(mapping, aes(x = x, y = label_y, label = label)),
                  fixed(list(points = TRUE, min_size = 0, size = size, hjust = 0, vjust = 1,
                             family = "sans", fontface = 2, colour = "#333333"),
                        mapping, ...))
  )
}

branch_colours <- c(insertion = "#1f77b4", deletion = "#d62728",
                    inversion = "#8e44ad", other = "#e67e22")

branch_columns <- c("x", "y", "label_x", "label_y", "label_width", "label", "kind",
                    "group", "group_label")

placed_branches <- function(tm) {
  branches <- rows_of(tm$branches, branch_columns)
  branches <- branches[!is.na(branches$x), , drop = FALSE]
  branches$.branch_colour <- unname(branch_colours[branches$kind])
  branches$.size <- rep(tm$branch_size %||% 0, nrow(branches))
  branches
}

# One row for each group of the branches drawn, with the label it is given
branch_labels <- function(tm) {
  branches <- rows_of(tm$branches, branch_columns)
  drawn <- drawn_labels(branches)[!is.na(branches$x)]
  labels <- placed_branches(tm)
  labels$label <- drawn
  labels[!duplicated(labels$group), , drop = FALSE]
}

# A line from each label to its branch, or, for a group, to a bar over its
# branches with a line from that to each
branch_leaders <- function(tm) {
  branches <- placed_branches(tm)
  line <- function(rows, x, xend, y, yend) {
    data.frame(x = x, xend = xend, y = y, yend = yend, .branch_colour = rows$.branch_colour)
  }
  groups <- lapply(split(branches, branches$group), function(rows) {
    first <- rows[1, ]
    under <- first$label_y + first$.size * 0.3
    if (nrow(rows) == 1) {
      line(first, first$x, first$x, under, first$y)
    } else {
      bar <- first$label_y + first$.size * 0.8
      reach <- range(rows$x)
      rbind(line(first, mean(reach), mean(reach), under, bar),
            line(first, reach[1], reach[2], bar, bar),
            line(rows, rows$x, rows$x, bar, rows$y))
    }
  })
  rows_of(do.call(rbind, unname(groups)), c("x", "xend", "y", "yend", ".branch_colour"))
}

branch_boxes <- function(tm) {
  branches <- placed_branches(tm)
  boxes <- tm$outlines[tm$outlines$panel == 1, , drop = FALSE]
  box_branch <- rep(seq_len(nrow(branches)), lengths(branches$nodes))
  boxes$.branch_colour <- branches$.branch_colour[
    box_branch[match(boxes$name, unlist(branches$nodes))]
  ]
  boxes$.size <- rep(tm$branch_size %||% 0, nrow(boxes))
  boxes[!is.na(boxes$.branch_colour), , drop = FALSE]
}

#' @describeIn tubemap_layers The branches [read_gfa()]'s `fold` kept, each
#'   labelled above the map with its kind, size and how many haplotypes carry
#'   it, such as "deletion 45.5 kb, 306 haplotypes", or "deletion 45.5 kb, 263
#'   of 406 spanning haplotypes" where fewer haplotypes than the fold took cross
#'   its site. A leader runs from the label to the branch, and the box of an insertion or inversion is edged in
#'   the colour of its kind. A cluster's label gives the range of lengths it
#'   stands for and how many alleles. Branches of one kind and like size whose
#'   breakpoints are within 50 bp share a label, such as "deletion 4 kb to 4.1 kb
#'   (3 nearby alleles), 12 haplotypes", with a line to each; the `group`
#'   column of the layout's `branches` numbers them. Draws nothing for a graph
#'   that was not folded.
#' @export
geom_tubemap_branches <- function(mapping = NULL, data = NULL, ...) {
  list(
    tubemap_layer(GeomTubemapOutline, table_from(data, branch_boxes),
                  aes(x = x, y = y, group = group, colour = I(.branch_colour),
                      linewidth = I(pmin(.size / 5, 4))),
                  list(fill = NA)),
    tubemap_layer(GeomSegment, table_from(data, branch_leaders),
                  aes(x = x, xend = xend, y = y, yend = yend, colour = I(.branch_colour)),
                  list(linewidth = 0.3)),
    tubemap_layer(GeomRect, table_from(data, branch_labels),
                  aes(xmin = label_x - label_width / 2, xmax = label_x + label_width / 2,
                      ymin = label_y - .size * 0.6, ymax = label_y + .size * 0.6),
                  list(fill = "white", alpha = 0.85)),
    tubemap_layer(GeomTubemapText, table_from(data, branch_labels),
                  with_defaults(mapping, aes(x = label_x, y = label_y, label = label,
                                             colour = I(.branch_colour), size = I(.size))),
                  fixed(list(min_size = 0, vjust = 0.5, family = "sans"), mapping, ...))
  )
}

gene_columns <- c("xmin", "xmax", "y", "label_y", "label", "strand", "three_prime",
                  "three_prime_x", "direction")

placed_genes <- function(tm) {
  genes <- rows_of(tm$genes, gene_columns)
  genes$.size <- rep(tm$gene_size %||% 0, nrow(genes))
  genes
}

gene_names <- function(tm) {
  names <- rows_of(tm$gene_labels, c("label_x", "label_y", "label", "strand", "haplotype"))
  names$.size <- rep(tm$gene_size %||% 0, nrow(names))
  names
}

# A gene's line where it has no bases is as pale as a tube that skips a node,
# and only a gene that goes on past what is drawn is dotted
PALE <- 0.57
STUB_DOTS <- "11"

gene_lines <- function(tm) {
  lines <- rows_of(tm$gene_lines, c("xmin", "xmax", "y", "kind"))
  stub <- lines$kind %in% "stub"
  lines$.linetype <- ifelse(stub, STUB_DOTS, "solid")
  lines$.alpha <- ifelse(lines$kind %in% "gap", PALE, 1)
  # drawn from its outer end, so that end has a dot however short the stub prints
  genes <- placed_genes(tm)
  outward <- stub & lines$xmin >= genes$xmax[match(lines$id, genes$id)]
  lines[outward, c("xmin", "xmax")] <- lines[outward, c("xmax", "xmin")]
  lines
}

gene_heads <- function(tm) {
  headed <- placed_genes(tm)
  headed <- headed[headed$three_prime %in% TRUE, , drop = FALSE]
  half <- (tm$gene_size %||% 0) * 0.4
  tip <- headed$three_prime_x
  way <- headed$direction
  data.frame(
    group = rep(seq_len(nrow(headed)), each = 3),
    haplotype = rep(headed$haplotype %||% rep(NA_character_, nrow(headed)), each = 3),
    x = as.vector(rbind(tip, tip + way * half * 1.4, tip)),
    y = as.vector(rbind(headed$y - half, headed$y, headed$y + half))
  )
}

gene_exons <- function(tm) {
  exons <- rows_of(tm$exons, c("xmin", "xmax", "y"))
  exons$.half <- rep((tm$gene_size %||% 0) * 0.4, nrow(exons))
  exons
}

#' @describeIn tubemap_layers The genes [tubemap_layout()]'s `genes` and
#'   `haplotype_genes` placed, in a lane under the map, as pantubemap draws
#'   them. Each pass over a gene of the walk it is on, the reference's or a
#'   haplotype's, a run of nodes read in one sweep across the map, is a line with a box on each exon and its name above, numbered as
#'   "coxIII (2/2)" where the walk reads the gene in several passes. The
#'   line is solid over the nodes, an intron included, pale across the space
#'   between two of them, which holds none of the gene, and dotted in a short
#'   stub where the gene goes on past the pass. An arrowhead where the gene's 3' end is drawn points the
#'   way it reads there; a pass without it carries the arrow by its name.
#'   Draws nothing for a layout made without genes. A legend, the scale of the
#'   aesthetic `gene_mark`, says what the marks in the lane are, those the map
#'   has: "exon", "3' end", "spacer (0 bp)" for the pale line and "rest not
#'   shown" for a stub, or "rest elsewhere" where the map draws a gene in
#'   several passes. `+ guides(gene_mark = "none")` removes it. `mapping` and `...`
#'   style the names, whose data has the `haplotype` of each, `NA` for the
#'   reference's.
#' @param colour Colour of the gene lines and arrowheads, by default
#'   `"#444444"`, and of the names where `mapping` maps no `colour`.
#' @param exon_fill Fill of the exon boxes.
#' @export
geom_tubemap_genes <- function(mapping = NULL, data = NULL, colour = NULL,
                               exon_fill = "#c9941a", ...) {
  ink <- colour %||% "#444444"
  structure(
    list(
      tubemap_layer(GeomSegment, table_from(data, gene_lines),
                    aes(x = xmin, xend = xmax, y = y, yend = y, linetype = I(.linetype),
                        alpha = I(.alpha)),
                    list(colour = ink, linewidth = GENE_LINEWIDTH)),
      tubemap_layer(GeomRect, table_from(data, gene_exons),
                    aes(xmin = xmin, xmax = xmax, ymin = y - .half, ymax = y + .half),
                    list(fill = exon_fill)),
      tubemap_layer(GeomPolygon, table_from(data, gene_heads), aes(x = x, y = y, group = group),
                    list(fill = ink)),
      tubemap_layer(GeomTubemapText, table_from(data, gene_names),
                    with_defaults(mapping, aes(x = label_x, y = label_y, label = label,
                                               size = I(.size))),
                    fixed(list(min_size = 0, vjust = 0.5, family = "sans", fontface = 3,
                               colour = ink),
                          mapping, ...)),
      tubemap_layer(GeomTubemapGeneKey, key_from(data, gene_marks), aes(gene_mark = mark),
                    list(ink = ink, exon_fill = exon_fill), show.legend = NA)
    ),
    class = "tubemap_genes"
  )
}

#' @exportS3Method ggplot2::ggplot_add
ggplot_add.tubemap_genes <- function(object, plot, ...) {
  plot + c(unclass(object)) +
    (if (!plot$scales$has_scale("gene_mark")) gene_mark_scale())
}

GENE_LINEWIDTH <- 0.3

# The marks of the gene lane and what the legend calls each, in its order, short
# enough that four fit a column 3.5 inches wide. The rest of a gene drawn in
# several passes can be on the map, so its stub does not say "not shown"
GENE_MARKS <- c(exon = "exon", three_prime = "3' end", gap = "spacer (0 bp)",
                stub = "rest not shown", stub_pass = "rest elsewhere")

# The rows of a legend's layer: the marks `pick` finds in the map, or `marks`
# where the caller gave the rows to draw and not a layout
key_from <- function(data, pick, marks = character()) {
  if (is.null(data) || inherits(data, "tubemap")) table_from(data, pick) else data.frame(mark = marks)
}

# The marks a map has
gene_marks <- function(tm) {
  stub <- any(tm$gene_lines$kind %in% "stub")
  in_passes <- any(tm$genes$passes > 1)
  has <- c(
    exon = NROW(tm$exons) > 0,
    three_prime = any(tm$genes$three_prime %in% TRUE),
    gap = any(tm$gene_lines$kind %in% "gap"),
    stub = stub && !in_passes,
    stub_pass = stub && in_passes
  )
  data.frame(mark = names(GENE_MARKS)[has[names(GENE_MARKS)]])
}

gene_mark_scale <- function() {
  marks <- names(GENE_MARKS)
  scale_discrete_manual(
    "gene_mark", values = stats::setNames(marks, marks), name = NULL,
    limits = function(marks) intersect(names(GENE_MARKS), marks),
    labels = function(marks) unname(GENE_MARKS[marks]), guide = guide_legend(order = 99)
  )
}

# Draws the legend's marks and nothing on the map
GeomTubemapGeneKey <- ggproto("GeomTubemapGeneKey", Geom,
  required_aes = "gene_mark",
  draw_panel = function(data, panel_params, coord, ink = "#444444", exon_fill = "#c9941a") {
    zeroGrob()
  },
  draw_key = function(data, params, size) {
    line <- function(from, to, lty = "solid", shade = 1) {
      grid::segmentsGrob(from, 0.5, to, 0.5,
                         gp = gpar(col = alpha(params$ink, shade), lwd = GENE_LINEWIDTH * .pt,
                                   lty = lty, lineend = "butt"))
    }
    marks <- switch(
      data$gene_mark,
      exon = gList(line(0, 1), grid::rectGrob(0.5, 0.5, 0.25, 0.8,
                                              gp = gpar(fill = params$exon_fill, col = NA))),
      three_prime = gList(line(0, 0.65), polygonGrob(c(0.65, 1, 0.65), c(0.1, 0.5, 0.9),
                                                     gp = gpar(fill = params$ink, col = NA))),
      gap = gList(line(0, 0.2), line(0.2, 0.8, shade = PALE), line(0.8, 1)),
      stub = ,
      stub_pass = gList(line(0, 0.5), line(1, 0.5, STUB_DOTS))
    )
    key <- gTree(children = marks)
    attr(key, "width") <- 0.6
    key
  }
)

# The lowest tube that has arrowheads, which are 0.6 of its height: 8 layout
# pixels, or on a wide map as many as print them about 2 pt high at 7 inches.
# `xlim` is the part of the map in view, NULL for all of it
smallest_headed <- function(tm, xlim = NULL) {
  max(8, abs(diff(tubemap_limits(tm, xlim, NULL, 0)$x)) / 150)
}

#' @describeIn tubemap_layers Arrowheads along the tubes of a folded graph,
#'   pointing the way each walk runs where it reads a node, so the pass through
#'   an inversion reads against the reference. A stretch that only passes a node
#'   has them where the walk turns back on the map, to follow its route, and
#'   none otherwise, since the walk has no sequence there. A tube so low that
#'   its arrowheads would print as specks has none.
#' @param spacing Layout pixels between arrowheads.
#' @param xlim The limits given to [coord_tubemap()], on a map zoomed in on
#'   part of the layout, whose tubes print larger and so can show arrowheads
#'   the whole map has no room for. [autoplot.tubemap()] passes its own.
#' @export
geom_tubemap_direction <- function(mapping = NULL, data = NULL, spacing = 60,
                                   xlim = NULL, ...) {
  heads <- function(tm) {
    d <- rows_of(tm$pieces, c("panel", "track_id", "xmin", "xmax", "ymin", "ymax",
                              "direction", "reads"))
    # a haplotype that turns back reads the map in an order its route alone
    # shows, so its passes between have arrowheads too, dark on the pale tube
    turns <- unique(d[d$direction < 0, c("panel", "track_id")])
    turned <- paste(d$panel, d$track_id) %in% paste(turns$panel, turns$track_id)
    d <- d[(d$reads %in% TRUE | turned) & d$ymax - d$ymin >= smallest_headed(tm, xlim) &
             d$xmax - d$xmin >= spacing / 2, , drop = FALSE]
    rows_of(do.call(rbind, lapply(seq_len(nrow(d)), function(i) {
      n <- max(1, floor((d$xmax[i] - d$xmin[i]) / spacing))
      centre <- d$xmin[i] + (seq_len(n) - 0.5) * (d$xmax[i] - d$xmin[i]) / n
      half <- (d$ymax[i] - d$ymin[i]) * 0.3
      middle <- (d$ymin[i] + d$ymax[i]) / 2
      data.frame(
        group = rep(paste(i, seq_len(n)), each = 3),
        x = as.vector(rbind(centre - half * d$direction[i], centre + half * d$direction[i],
                            centre - half * d$direction[i])),
        y = rep(middle + c(-half, 0, half), n),
        .fill = if (d$reads[i] %in% TRUE) "white" else "#6b6b6b"
      )
    })), c("group", "x", "y", ".fill"))
  }
  tubemap_layer(GeomPolygon, table_from(data, heads),
                with_defaults(mapping, if (is.null(list(...)$fill)) {
                  aes(x = x, y = y, group = group, fill = I(.fill))
                } else {
                  aes(x = x, y = y, group = group)
                }),
                fixed(list(alpha = 0.9), mapping, ...))
}

#' @describeIn tubemap_layers A veil over each tube of a folded graph where
#'   it passes outside the nodes its walk steps on, so a tube is solid where
#'   it reads a node and pale where it only passes one: a deletion's is pale
#'   over the reference it leaves out, and an inversion's on the two passes
#'   round the block. A legend, the scale of the aesthetic `tube_mark`, says
#'   "pale: no sequence here" where the map has such a pass, and
#'   `+ guides(tube_mark = "none")` removes it. Draw the nodes over it with `fill = NA`, as
#'   [autoplot.tubemap()] does for a folded graph.
#' @param veil How much of a passing tube's colour the veil takes away, from
#'   0 to 1.
#' @export
geom_tubemap_passes <- function(mapping = NULL, data = NULL, veil = 0.75, ...) {
  passes <- function(tm) {
    pieces <- rows_of(tm$pieces, c("xmin", "xmax", "ymin", "ymax", "reads"))
    pieces[!pieces$reads %in% TRUE, , drop = FALSE]
  }
  marks <- function(tm) data.frame(mark = if (nrow(passes(tm))) "pass" else character())
  structure(
    list(
      tubemap_layer(GeomRect, table_from(data, passes),
                    with_defaults(mapping, aes(xmin = xmin, xmax = xmax, ymin = ymin, ymax = ymax)),
                    fixed(list(fill = "white", alpha = veil), mapping, ...)),
      tubemap_layer(GeomTubemapTubeKey, key_from(data, marks, "pass"), aes(tube_mark = mark),
                    list(veil = veil), show.legend = NA)
    ),
    class = "tubemap_passes"
  )
}

#' @exportS3Method ggplot2::ggplot_add
ggplot_add.tubemap_passes <- function(object, plot, ...) {
  plot + c(unclass(object)) + (if (!plot$scales$has_scale("tube_mark")) tube_mark_scale())
}

# True of a deletion and of the passes round an inversion, whose haplotype reads
# the block on another pass
tube_mark_scale <- function() {
  scale_discrete_manual(
    "tube_mark", values = c(pass = "pass"), name = NULL,
    limits = function(marks) intersect("pass", marks),
    labels = function(marks) rep("pale: no sequence here", length(marks)),
    guide = guide_legend(order = 3)
  )
}

# Draws the legend's tube, solid then pale, and nothing on the map
GeomTubemapTubeKey <- ggproto("GeomTubemapTubeKey", Geom,
  required_aes = "tube_mark",
  draw_panel = function(data, panel_params, coord, veil = 0.75) zeroGrob(),
  draw_key = function(data, params, size) {
    ink <- "grey35"
    key <- gTree(children = gList(
      grid::rectGrob(0.2, 0.5, 0.4, 0.6, gp = gpar(fill = ink, col = NA)),
      grid::rectGrob(0.7, 0.5, 0.6, 0.6,
                     gp = gpar(fill = alpha(ink, 1 - params$veil), col = NA))
    ))
    attr(key, "width") <- 0.6
    key
  }
)

# The branches with no box or tube of their own, such as a walk that starts
# inside the window, which the caption names in place of a label: a row for each
# group, with its label and how many haplotypes its branches count
unplaced_branches <- function(tubemap) {
  branches <- tubemap$branches
  branches$label <- drawn_labels(branches)
  branches <- branches[!branches$group %in% branches$group[!is.na(branches$x)], , drop = FALSE]
  carried <- vapply(split(branches$haplotypes, branches$group), sum, 0)
  groups <- branches[!duplicated(branches$group), c("group", "label"), drop = FALSE]
  groups$haplotypes <- unname(carried[as.character(groups$group)])
  groups
}

tubemap_limits <- function(tubemap, xlim, ylim, pad) {
  b <- tubemap$bounds
  list(
    x = xlim %||% c(b$minX - pad, b$maxX + pad),
    y = ylim %||% c(b$minY - pad, b$maxY + pad)
  )
}

#' Coordinates for a tube map
#'
#' The layout's y runs downward and its curves assume square pixels, so a
#' tube map needs a reversed y scale and a fixed aspect ratio of 1.
#'
#' @param tubemap A [tubemap_layout()], whose bounds set the limits when
#'   `xlim` or `ylim` is not given.
#' @param xlim,ylim Limits in layout pixels, to zoom in on part of the map.
#' @param pad Margin around the bounds, in layout pixels.
#' @export
coord_tubemap <- function(tubemap = NULL, xlim = NULL, ylim = NULL, pad = 20) {
  if (!is.null(tubemap)) {
    lim <- tubemap_limits(tubemap, xlim, ylim, pad)
    xlim <- lim$x
    ylim <- lim$y
  }
  list(
    scale_y_reverse(),
    coord_fixed(ratio = 1, xlim = xlim,
                ylim = if (is.null(ylim)) NULL else sort(ylim, decreasing = TRUE),
                expand = is.null(tubemap) && is.null(xlim))
  )
}
