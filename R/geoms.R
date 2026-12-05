#' @import ggplot2
#' @importFrom grid gTree gList gpar textGrob polygonGrob convertWidth unit
#' @importFrom grid setChildren makeContent
NULL

merge_aes <- function(base, extra) {
  base[names(extra)] <- extra
  base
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

tube_layer <- function(data, mapping, seam, params) {
  if (seam && is.null(mapping$colour)) {
    # a hairline in each tube's own fill closes the gap antialiasing leaves
    # between tubes that share an edge; a translucent tube takes none, or its
    # edge would darken where stroke and fill overlap
    mapping$colour <- aes(colour = after_scale(
      ifelse(is.na(alpha) | alpha >= 1, fill, NA)
    ))$colour
    params$linewidth <- params$linewidth %||% 0.1
  }
  tubemap_layer(GeomPolygon, data, mapping, params, show.legend = NA)
}

#' Tube map layers
#'
#' Each layer draws one part of a [tubemap_layout()]. They take the layout
#' as their first argument and ignore the plot's data and aesthetics, so they
#' combine freely with each other and with ordinary ggplot2 layers.
#' [autoplot.tubemap()] puts them together with sequenceTubeMap's defaults.
#'
#' Shape tables carry their track's `name`, `haplotype`, `part`, `strand`,
#' `mapping_quality`, `sample_name`, `read_group` and `frequency`. A band also
#' carries `share`, and a read `read` and `follows`. Any of those can be
#' mapped. Text sizes and outline widths are in layout pixels and scale
#' with the plot.
#'
#' @param tubemap A [tubemap_layout()].
#' @param mapping Aesthetics for the layer, added to its defaults.
#' @param seam Stroke each opaque tube in its own fill, so no hairline of
#'   background shows between neighbouring tubes.
#' @param ... Fixed aesthetics, such as `fill = "grey40"` or `size = 12`.
#' @name tubemap_layers
NULL

#' @describeIn tubemap_layers The haplotype tubes, filled by `haplotype`.
#' @export
geom_tubemap_haplotypes <- function(tubemap, mapping = NULL, seam = TRUE, ...) {
  data <- tubemap$shapes[tubemap$shapes$part == "tubes" & is.na(tubemap$shapes$share), ,
                         drop = FALSE]
  mapping <- merge_aes(aes(x = x, y = y, group = group, fill = haplotype), mapping)
  tube_layer(data, mapping, seam, list(...))
}

#' @describeIn tubemap_layers The bands of haplotypes, under `tubes = list(stat
#'   = "band")`, one per edge, shaded from pale to dark by their `share` of the
#'   banded haplotypes, half log so rare bands separate and half linear so
#'   common ones do too: oranges forward and purples on the reverse strand, as
#'   pantubemap shades them.
#' @export
geom_tubemap_bands <- function(tubemap, mapping = NULL, seam = TRUE, ...) {
  data <- tubemap$shapes[tubemap$shapes$part == "tubes" & !is.na(tubemap$shapes$share), ,
                         drop = FALSE]
  data$.band_fill <- share_fill(data$band_count, data$band_count / data$share,
                                data$strand %in% "-")
  mapping <- merge_aes(aes(x = x, y = y, group = group, fill = I(.band_fill)), mapping)
  tube_layer(data, mapping, seam, list(...))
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
geom_tubemap_reads <- function(tubemap, mapping = NULL, seam = TRUE, ...) {
  data <- tubemap$shapes[tubemap$shapes$part == "reads", , drop = FALSE]
  data$.read_fill <- tubemap$tracks$read_color[match(data$track_id, tubemap$tracks$id)]
  data$.mapq_alpha <- ifelse(is.na(data$mapping_quality), 1,
                             0.25 + 0.75 * pmin(data$mapping_quality, 60) / 60)
  mapping <- merge_aes(
    aes(x = x, y = y, group = group, fill = I(.read_fill),
        alpha = I(.mapq_alpha)),
    mapping
  )
  tube_layer(data, mapping, seam, list(...))
}

#' @describeIn tubemap_layers The node outlines, translucent white with a
#'   black edge 2 layout pixels wide. A stretch of a walk that [read_gfa()]
#'   did not read in full is a hollow node with a dashed grey edge, as long as
#'   the stretch, with a key that says it is length only.
#' @export
geom_tubemap_nodes <- function(tubemap, mapping = NULL, ...) {
  mapping <- merge_aes(aes(x = x, y = y, group = group), mapping)
  abridged <- tubemap$outlines$abridged %in% TRUE
  read <- tubemap_layer(GeomTubemapOutline, tubemap$outlines[!abridged, , drop = FALSE],
                        mapping, list(...))
  if (any(abridged)) {
    list(
      read,
      tubemap_layer(GeomTubemapOutline, tubemap$outlines[abridged, , drop = FALSE],
                    merge_aes(mapping, aes(linetype = LENGTH_ONLY_KEY)),
                    utils::modifyList(list(colour = "grey50", fill = NA), list(...)),
                    show.legend = c(linetype = TRUE)),
      scale_linetype_manual(
        name = NULL, values = stats::setNames("22", LENGTH_ONLY_KEY),
        guide = guide_legend(override.aes = list(linewidth = 0.5))
      )
    )
  } else {
    read
  }
}

LENGTH_ONLY_KEY <- "length only: sequence not read yet"

#' @describeIn tubemap_layers Each node's bases, 14 layout pixels high, in a
#'   monospaced font. Bases that would print smaller than `min_size` points
#'   are left out.
#' @param min_size Smallest text, in points, that a text layer draws.
#' @export
geom_tubemap_sequence <- function(tubemap, mapping = NULL, min_size = 1.5, ...) {
  mapping <- merge_aes(aes(x = x, y = y, label = base), mapping)
  tubemap_layer(GeomTubemapText, tubemap$bases, mapping,
                list(min_size = min_size, ...))
}

#' @describeIn tubemap_layers Each read's differences from the graph:
#'   substituted bases in text, deletions as grey bars, insertions as `*`.
#' @param soft_clips Mark insertions at a read's ends, which
#'   sequenceTubeMap hides by default.
#' @param deletion_fill Fill of a deletion's bar.
#' @export
geom_tubemap_mismatches <- function(tubemap, soft_clips = FALSE, min_size = 1.5,
                                    deletion_fill = "grey50") {
  mm <- tubemap$mismatches
  if (nrow(mm) == 0) {
    return(list())
  }
  if (!soft_clips) {
    mm <- mm[!mm$soft_clip, , drop = FALSE]
  }
  deletions <- mm[mm$type == "deletion", , drop = FALSE]
  substitutions <- mm[mm$type == "substitution", , drop = FALSE]
  insertions <- mm[mm$type == "insertion", , drop = FALSE]
  text <- function(data, label, dx) {
    tubemap_layer(GeomTubemapText, data,
                  merge_aes(aes(x = x + dx, y = y + height), label),
                  list(min_size = min_size, size = 12, hjust = 0))
  }
  list(
    if (nrow(deletions) > 0) {
      tubemap_layer(GeomRect, deletions,
                    aes(xmin = x, xmax = x_end, ymin = y, ymax = y + height),
                    list(fill = deletion_fill))
    },
    if (nrow(substitutions) > 0) text(substitutions, aes(label = seq), 1),
    if (nrow(insertions) > 0) text(insertions, aes(label = "*"), -3)
  )
}

#' @describeIn tubemap_layers Each facet panel's label above it, with a
#'   dashed rule between panels, as sequenceTubeMap draws them. Labels are
#'   `size` points at any scale.
#' @param size Label size in points.
#' @export
geom_tubemap_panel_labels <- function(tubemap, size = 8) {
  panels <- tubemap$panels[!is.na(tubemap$panels$label), , drop = FALSE]
  if (nrow(panels) == 0) {
    return(list())
  }
  b <- tubemap$bounds
  panels$x <- b$minX
  panels$label_y <- panels$rule_y + 4
  rules <- panels[-1, , drop = FALSE]
  list(
    if (nrow(rules) > 0) {
      tubemap_layer(GeomSegment, rules,
                    aes(x = x, xend = b$maxX, y = rule_y, yend = rule_y),
                    list(colour = "#bbbbbb", linetype = "dashed", linewidth = 0.3))
    },
    tubemap_layer(GeomTubemapText, panels, aes(x = x, y = label_y, label = label),
                  list(points = TRUE, min_size = 0, size = size, hjust = 0,
                       vjust = 1, family = "sans", fontface = 2,
                       colour = "#333333"))
  )
}

branch_colours <- c(insertion = "#1f77b4", deletion = "#d62728",
                    inversion = "#8e44ad", other = "#e67e22")

#' @describeIn tubemap_layers The branches [read_gfa()]'s `fold` kept, each
#'   labelled above the map with its kind, size and how many haplotypes carry
#'   it, such as "deletion 45.5 kb, 306 haplotypes". A leader runs from the
#'   label to the branch, and the box of an insertion or inversion is edged in
#'   the colour of its kind. A cluster's label gives the range of lengths it
#'   stands for and how many alleles. Draws nothing for a graph that was not
#'   folded.
#' @export
geom_tubemap_branches <- function(tubemap, mapping = NULL, ...) {
  branches <- tubemap$branches
  branches <- branches[!is.na(branches$x), , drop = FALSE]
  if (NROW(branches) == 0) {
    return(list())
  }
  branches$.branch_colour <- unname(branch_colours[branches$kind])
  size <- tubemap$branch_size
  boxes <- tubemap$outlines[tubemap$outlines$panel == 1, , drop = FALSE]
  box_branch <- rep(seq_len(nrow(branches)), lengths(branches$nodes))
  boxes$.branch_colour <- branches$.branch_colour[
    box_branch[match(boxes$name, unlist(branches$nodes))]
  ]
  boxes <- boxes[!is.na(boxes$.branch_colour), , drop = FALSE]
  list(
    if (nrow(boxes) > 0) {
      tubemap_layer(GeomTubemapOutline, boxes,
                    aes(x = x, y = y, group = group, colour = I(.branch_colour)),
                    list(fill = NA, linewidth = size / 5))
    },
    tubemap_layer(GeomSegment, branches,
                  aes(x = x, xend = x, y = label_y + size * 0.3, yend = y,
                      colour = I(.branch_colour)),
                  list(linewidth = 0.3)),
    tubemap_layer(GeomRect, branches,
                  aes(xmin = label_x - label_width / 2, xmax = label_x + label_width / 2,
                      ymin = label_y - size * 0.6, ymax = label_y + size * 0.6),
                  list(fill = "white", alpha = 0.85)),
    tubemap_layer(GeomTubemapText, branches,
                  merge_aes(aes(x = label_x, y = label_y, label = label,
                                colour = I(.branch_colour)), mapping),
                  utils::modifyList(list(size = size, min_size = 0, vjust = 0.5,
                                         family = "sans"), list(...)))
  )
}

#' @describeIn tubemap_layers The genes [tubemap_layout()]'s `genes` placed,
#'   in a lane under the map: a line along each gene, a box on each exon and
#'   its name above. An arrowhead at the gene's 3' end gives its strand; where
#'   the map ends before it, an arrow beside the name does. Draws nothing for
#'   a layout made without `genes`.
#' @param colour Colour of the gene lines, arrowheads and names.
#' @param exon Fill of the exon boxes.
#' @export
geom_tubemap_genes <- function(tubemap, mapping = NULL, colour = "#444444",
                               exon = "#c9941a", ...) {
  genes <- tubemap$genes
  if (NROW(genes) == 0) {
    list()
  } else {
    size <- tubemap$gene_size
    half <- size * 0.4
    headed <- genes[genes$three_prime, , drop = FALSE]
    way <- ifelse(headed$strand == "+", 1, -1)
    tip <- ifelse(way > 0, headed$xmax, headed$xmin)
    heads <- data.frame(
      group = rep(seq_len(nrow(headed)), each = 3),
      x = as.vector(rbind(tip, tip + way * half * 1.4, tip)),
      y = as.vector(rbind(headed$y - half, headed$y, headed$y + half))
    )
    list(
      tubemap_layer(GeomSegment, genes, aes(x = xmin, xend = xmax, y = y, yend = y),
                    list(colour = colour, linewidth = 0.3)),
      if (nrow(tubemap$exons) > 0) {
        tubemap_layer(GeomRect, tubemap$exons,
                      aes(xmin = xmin, xmax = xmax, ymin = y - half, ymax = y + half),
                      list(fill = exon))
      },
      if (nrow(heads) > 0) {
        tubemap_layer(GeomPolygon, heads, aes(x = x, y = y, group = group),
                      list(fill = colour))
      },
      tubemap_layer(GeomTubemapText, genes,
                    merge_aes(aes(x = label_x, y = label_y, label = label), mapping),
                    utils::modifyList(list(size = size, min_size = 0, vjust = 0.5,
                                           family = "sans", fontface = 3,
                                           colour = colour), list(...)))
    )
  }
}

#' @describeIn tubemap_layers Arrowheads along the tubes of a folded graph,
#'   pointing the way each walk runs, so the pass through an inversion reads
#'   against the reference.
#' @param spacing Layout pixels between arrowheads.
#' @export
geom_tubemap_direction <- function(tubemap, spacing = 60, ...) {
  d <- tubemap$pieces
  d <- d[d$ymax - d$ymin >= 8 & d$xmax - d$xmin >= spacing / 2, , drop = FALSE]
  if (NROW(d) == 0) {
    return(list())
  }
  heads <- do.call(rbind, lapply(seq_len(nrow(d)), function(i) {
    n <- max(1, floor((d$xmax[i] - d$xmin[i]) / spacing))
    centre <- d$xmin[i] + (seq_len(n) - 0.5) * (d$xmax[i] - d$xmin[i]) / n
    half <- (d$ymax[i] - d$ymin[i]) * 0.3
    middle <- (d$ymin[i] + d$ymax[i]) / 2
    data.frame(
      group = rep(paste(i, seq_len(n)), each = 3),
      x = as.vector(rbind(centre - half * d$direction[i], centre + half * d$direction[i],
                          centre - half * d$direction[i])),
      y = rep(middle + c(-half, 0, half), n)
    )
  }))
  tubemap_layer(GeomPolygon, heads, aes(x = x, y = y, group = group),
                utils::modifyList(list(fill = "white", alpha = 0.9), list(...)))
}

#' @describeIn tubemap_layers A veil over each tube of a folded graph where
#'   it passes outside the nodes its walk steps on, so a tube is solid where
#'   it reads a node and pale where it only passes one: a deletion's is pale
#'   over the reference it leaves out, and an inversion's on the two passes
#'   round the block. Draw the nodes over it with `fill = NA`, as
#'   [autoplot.tubemap()] does for a folded graph.
#' @param veil How much of a passing tube's colour the veil takes away, from
#'   0 to 1.
#' @export
geom_tubemap_passes <- function(tubemap, veil = 0.55) {
  passes <- tubemap$pieces[!tubemap$pieces$reads %in% TRUE, , drop = FALSE]
  if (NROW(passes) == 0) {
    return(list())
  }
  tubemap_layer(GeomRect, passes,
                aes(xmin = xmin, xmax = xmax, ymin = ymin, ymax = ymax),
                list(fill = "white", alpha = veil))
}

# The branches with no box or tube of their own, such as a walk that starts
# inside the window, which the caption names in place of a label
unplaced_branches <- function(tubemap) {
  tubemap$branches$label[is.na(tubemap$branches$x)]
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
