#' Draw a tube map
#'
#' Puts the [tubemap_layers] together in sequenceTubeMap's order: the tubes,
#' their bands, reads, node outlines, then sequence, read mismatches and facet
#' labels. The result is an ordinary ggplot of the layout, `ggplot(object)`,
#' so scales, themes and further layers add on as usual.
#'
#' @param object A [tubemap_layout()].
#' @param tubes,bands,reads Aesthetics for the tubes of the haplotypes, their
#'   bands and the read tubes, added to the defaults of
#'   [geom_tubemap_tubes()], [geom_tubemap_bands()] and
#'   [geom_tubemap_reads()].
#'   Map these here rather than adding a second tube layer, which would draw
#'   over the nodes. Both layers share one fill scale: reads filled by
#'   haplotype, as by `follows`, share [scale_fill_tubemap()] with the tubes,
#'   and any other `fill` mapped on the reads alone takes the scale while the
#'   tubes keep [scale_fill_tubemap()]'s colours without a legend.
#' @param sequence Print each node's bases. By default, when nodes are drawn
#'   a base per character, the only width at which bases fit.
#' @param mismatches Draw read mismatches; by default under the same rule.
#' @param xlim,ylim Limits in layout pixels, to zoom in on part of the map, as
#'   in [coord_tubemap()].
#' @param ruler Draw [scale_x_tubemap()]'s ruler along the top; by default
#'   when a track carries coordinates.
#' @param branches Label the branches of a folded graph with
#'   [geom_tubemap_branches()]; by default when the layout has any. A branch
#'   with no box or tube of its own is named in the caption, which past six
#'   names the five the most haplotypes carry and counts the rest.
#' @param direction Draw [geom_tubemap_direction()]'s arrowheads along the
#'   tubes; by default on a folded graph, whose tubes are also drawn solid
#'   inside the nodes they read and pale where they pass one, by
#'   [geom_tubemap_passes()].
#' @param genes Draw [geom_tubemap_genes()]'s gene lane under the map; by
#'   default when the layout was made with `genes` or `haplotype_genes`. The
#'   caption counts the
#'   genes the lane had no room for and names up to five, even where it
#'   could draw none.
#' @param veil How much of its colour a tube of a folded graph loses where it
#'   passes a node without reading it, from 0 to 1, as in
#'   [geom_tubemap_passes()]. pantubemap draws such a stretch solid, as `0`
#'   does here.
#' @param ... Not used; a misspelt argument is an error.
#' @return A ggplot. When `tubes` maps no `fill` and `reads` maps none or
#'   one whose values are haplotypes, as `follows`, it carries
#'   [scale_fill_tubemap()], whose legend is dropped past 12 haplotypes, so a
#'   read is coloured as the tube it follows; any other `fill` mapping brings
#'   its own scale. Where a haplotype has sequence not read it carries the
#'   `linetype` scale whose key reads "length only: sequence not read" over
#'   the count of such haplotypes, which another `linetype` scale replaces. The caption says at what size a folded map's variants
#'   were folded, and names a haplotype [read_gfa()] drew no track for;
#'   `+ labs(caption = NULL)` removes it.
#' @exportS3Method ggplot2::autoplot
#' @examples
#' tm <- tubemap_layout(tubemap_example("example-6"))
#' autoplot(tm)
#'
#' # colour by a column of your own, here the haplotype in each PanSN name
#' micb <- tubemap_layout(tubemap_example("micb-kir3dl1"), nodes = list(encoding = list(width = list(scale = list(type = "log")))))
#' micb$shapes$phase <- sub("^[^#]+#([^#]+)#.*", "\\1", micb$shapes$name)
#' autoplot(micb, tubes = ggplot2::aes(fill = phase))
#'
#' # one haplotype in colour, raised over the others in grey
#' focus <- levels(tm$shapes$haplotype)[2]
#' tm$shapes <- tm$shapes[order(tm$shapes$haplotype %in% focus), ]
#' autoplot(tm, tubes = ggplot2::aes(fill = haplotype %in% focus)) +
#'   ggplot2::scale_fill_manual(values = c("grey80", "#D55E00"), guide = "none")
autoplot.tubemap <- function(object, tubes = NULL, bands = NULL, reads = NULL,
                             sequence = by_base(object$spec),
                             mismatches = sequence, xlim = NULL, ylim = NULL,
                             ruler = nrow(object$ruler) > 0,
                             branches = NROW(object$branches) > 0,
                             direction = !is.null(object$pieces),
                             genes = NROW(object$genes) > 0 ||
                               length(object$unplaced_genes) > 0,
                             veil = 0.75, ...) {
  if (...length()) {
    stop(sprintf("`autoplot()` on a tube map takes no %s.",
                 paste0("`", names(list(...)), "`", collapse = ", ")),
         call. = FALSE)
  }
  folded <- !is.null(object$pieces)
  levels <- nlevels(object$shapes$haplotype)
  reads_by_haplotype <- is.null(reads$fill) || by_haplotype(object, reads$fill)
  default_fill <- is.null(tubes$fill) && reads_by_haplotype
  if (is.null(tubes$fill) && !reads_by_haplotype) {
    object$shapes$.haplotype_fill <-
      scale_fill_tubemap()$palette(levels)[object$shapes$haplotype]
    tubes <- with_defaults(aes(fill = I(.haplotype_fill)), tubes)
  }
  ggplot(object) +
    # a folded map's curves go over the veil, which would cut one that crosses
    # a tube it makes pale
    (if (folded) geom_tubemap_tubes(tubes, data = tube_shapes(TRUE)) else geom_tubemap_tubes(tubes)) +
    (if (folded && veil > 0) geom_tubemap_passes(veil = veil)) +
    (if (folded) geom_tubemap_tubes(tubes, data = tube_shapes(FALSE))) +
    (if (has_bands(object)) geom_tubemap_bands(bands)) +
    geom_tubemap_reads(reads) +
    (if (direction) geom_tubemap_direction(xlim = xlim)) +
    (if (folded) geom_tubemap_nodes(fill = NA) else geom_tubemap_nodes()) +
    (if (sequence) geom_tubemap_sequence()) +
    (if (mismatches) geom_tubemap_mismatches()) +
    geom_tubemap_panel_labels() +
    (if (branches) geom_tubemap_branches()) +
    (if (genes) geom_tubemap_genes()) +
    (if (default_fill) {
      if (levels > 12) scale_fill_tubemap(guide = "none") else scale_fill_tubemap()
    }) +
    (if (ruler) scale_x_tubemap(object, xlim = xlim)) +
    labs(caption = tubemap_caption(object, branches, genes)) +
    coord_tubemap(object, xlim = xlim, ylim = ylim) +
    theme_tubemap() +
    (if (ruler) theme(plot.margin = margin(4, ruler_side, 4, ruler_side)))
}

# The straight pieces of a folded map's tubes, or its curves
tube_shapes <- function(straight) {
  function(shapes) {
    shapes[shapes$part == "tubes" & is.na(shapes$share) &
             (shapes$shape == "rectangle") == straight, , drop = FALSE]
  }
}

# Whether a reads fill is a haplotype, as `follows` is, and so shares the
# tubes' scale
by_haplotype <- function(tubemap, fill) {
  value <- rlang::eval_tidy(fill, tubemap$shapes[tubemap$shapes$part == "reads", , drop = FALSE])
  !is.numeric(value) && all(value %in% c(levels(tubemap$shapes$haplotype), NA))
}

has_bands <- function(tubemap) {
  any(tubemap$shapes$part == "tubes" & !is.na(tubemap$shapes$share))
}

# Characters to a line of the caption, whose text ggplot2 does not wrap: about
# 5 inches of theme_tubemap()'s
caption_width <- 100

# What the map leaves out, each from a line of its own: the variants smaller
# than the fold, the tracks of few
# haplotypes, the haplotypes with no track, the branches of a folded graph with nothing of their own to label, and
# the genes the lane had no room for
tubemap_caption <- function(tubemap, branches, genes) {
  unplaced <- if (branches) unplaced_branches(tubemap)
  lines <- c(
    if (!is.null(tubemap$fold)) fold_caption(tubemap$fold$threshold),
    if (isTRUE(tubemap$fold$unread)) unread_caption,
    if (!is.null(tubemap$fold$hidden)) hidden_caption(tubemap$fold),
    if (length(tubemap$left_out$haplotype)) left_out_caption(tubemap$left_out),
    if (NROW(unplaced)) unplaced_branches_caption(unplaced),
    if (genes && length(tubemap$unplaced_genes)) unplaced_genes_caption(tubemap$unplaced_genes)
  )
  if (length(lines)) paste(strwrap(lines, caption_width), collapse = "\n")
}

# The size a figure's variants were folded at, without which a reader cannot
# tell a haplotype with no small variant from one whose are not shown
fold_caption <- function(threshold) {
  size <- if (threshold < 1000) paste(bp(threshold), "bp") else paste(bp(threshold / 1000), "kb")
  sprintf("Folded at %s: smaller variants between haplotypes are not drawn.", size)
}

# Where a folded map has haplotypes whose sequence was not read
unread_caption <-
  "Sequence not read is drawn by its length, as sequence that was read is."

# What `min_haplotypes` leaves, and why a label can count more haplotypes than
# the tube under it
hidden_caption <- function(fold) {
  hidden <- fold$hidden
  left <- function(what) {
    all <- hidden[[paste0("of_", what)]]
    sprintf("%s of %s", bp(all - hidden[[what]]), bp(all))
  }
  sprintf(paste(
    "Only tubes of %s or more haplotypes are drawn beside the reference: %s haplotypes, %s variants.",
    "A variant's label counts every haplotype that has it, drawn or not."
  ), bp(fold$min_haplotypes), left("haplotypes"), left("branches"))
}

# The five groups the most haplotypes carry, in reference order, and a count of
# the rest
unplaced_branches_caption <- function(groups) {
  most <- if (nrow(groups) > 6) sort(order(-groups$haplotypes)[1:5]) else seq_len(nrow(groups))
  more <- nrow(groups) - length(most)
  paste0("Not labelled on the map: ",
         paste(c(groups$label[most], if (more) sprintf("%d more", more)), collapse = "; "))
}

unplaced_genes_caption <- function(genes) {
  names <- if (length(genes) > 5) c(genes[1:5], sprintf("%d more", length(genes) - 5)) else genes
  sprintf("%d more %s: %s", length(genes),
          if (length(genes) == 1) "gene, no room to draw it" else "genes, no room to draw them",
          paste(names, collapse = ", "))
}

# The haplotypes left out, by reason, at most a few named in each
left_out_caption <- function(left_out) {
  groups <- split(left_out$haplotype, factor(left_out$reason, unique(left_out$reason)))
  shown <- vapply(groups, function(h) {
    names <- if (length(h) > 6) c(h[1:5], sprintf("%d more", length(h) - 5)) else h
    paste(names, collapse = ", ")
  }, "")
  paste0("Not drawn: ", paste(sprintf("%s (%s)", shown, names(groups)), collapse = "; "))
}

#' @export
plot.tubemap <- function(x, ...) {
  print(autoplot.tubemap(x, ...))
  invisible(x)
}

#' Haplotype colours
#'
#' The reference, which the layout always takes as the first haplotype, in
#' near-black, and the rest from a qualitative palette: by default
#' [tubemap_hues()], each haplotype's hue far round the wheel from the one
#' before it, as neighbouring haplotypes are often neighbouring tubes. Every level keeps its
#' colour whether or not it is drawn, so reads filled by `follows` match the
#' tubes they follow, and a read that follows no one haplotype is grey.
#'
#' @param reference Colour of the first level.
#' @param palette A function of `n` giving the other colours.
#' @param na.value Colour of a missing value, such as a read's `follows` when
#'   no one haplotype holds it.
#' @param name The legend's title.
#' @param labels The legend's labels, by default the levels with `NA` as "no
#'   one haplotype", which is what an `NA` in a read's `follows` means. A
#'   function of the levels; a character vector named by haplotype, which
#'   relabels each level named whole, by its PanSN `sample#haplotype` or by
#'   its sample, as `c(GRCh38 = "reference", "HG002#1" = "has GSTM1")`, and
#'   leaves the rest; an unnamed character vector, a label per level in
#'   order, as in [ggplot2::discrete_scale()]; or `NULL` for none.
#' @param drop Drop levels with no data; by default every level keeps its key
#'   and its colour.
#' @param guide The legend, by default above any other the map has. A fill
#'   scale from elsewhere, such as [ggplot2::scale_fill_manual()], goes above
#'   them with `guide = guide_legend(order = 1)`.
#' @param ... Passed to [ggplot2::discrete_scale()].
#' @export
#' @examples
#' hla <- tubemap_layout(tubemap_example("hla-a"))
#' ggplot2::autoplot(hla, reads = ggplot2::aes(fill = follows))
#' ggplot2::autoplot(hla) +
#'   scale_fill_tubemap(name = NULL, labels = c(GRCh38 = "reference", CHM13 = "telomere to telomere"))
scale_fill_tubemap <- function(reference = "grey15",
                               palette = tubemap_hues,
                               na.value = "grey80", name = "haplotype",
                               labels = function(x) ifelse(is.na(x), "no one haplotype", x),
                               drop = FALSE, guide = guide_legend(order = 1), ...) {
  discrete_scale(
    "fill",
    palette = function(n) c(reference, if (n > 1) palette(n - 1)),
    name = name, drop = drop, na.value = na.value, guide = guide,
    labels = if (is.null(names(labels))) labels else function(x) relabel(x, labels), ...
  )
}

#' Haplotype hues, apart
#'
#' `n` colours of [grDevices::hcl.colors()]' "Dark 3", one hue each at one
#' lightness, dealt out by the golden ratio so each is far round the wheel
#' from the one before: from five colours up, at least 100 degrees. The
#' default palette of [scale_fill_tubemap()] for the haplotypes after the
#' reference.
#'
#' @param n How many colours.
#' @export
#' @examples
#' tubemap_hues(6)
tubemap_hues <- function(n) {
  golden_turns <- ((seq_len(n) - 1) * (sqrt(5) - 1) / 2) %% 1
  grDevices::hcl.colors(n, "Dark 3")[rank(golden_turns)]
}

relabel <- function(x, labels) {
  keys <- list(sub("#.*$", "", x), sub("^([^#]*#[^#]*)#.*$", "\\1", x), x)
  out <- ifelse(is.na(x), "no one haplotype", x)
  for (key in keys) {
    hit <- !is.na(x) & key %in% names(labels)
    out[hit] <- labels[key[hit]]
  }
  unname(out)
}

#' A blank theme for tube maps
#'
#' [ggplot2::theme_void()] with the legends below, one under the other, in a
#' size that reads at figure scale, and a top x axis styled for
#' [scale_x_tubemap()]'s ruler.
#'
#' @param base_size Base font size, in points.
#' @export
theme_tubemap <- function(base_size = 9) {
  theme_void(base_size = base_size) +
    theme(
      legend.position = "bottom",
      legend.box = "vertical",
      legend.spacing.y = unit(2, "pt"),
      legend.key.size = unit(base_size, "pt"),
      plot.background = element_rect(fill = "white", colour = NA),
      plot.margin = margin(4, 4, 4, 4),
      axis.text.x.top = element_text(size = rel(0.8), margin = margin(b = 2)),
      axis.ticks.x.top = element_line(linewidth = 0.3),
      axis.ticks.length.x.top = unit(3, "pt")
    )
}

#' Output size for a tube map
#'
#' The width and height in inches at which the whole map prints at
#' `px_per_in` layout pixels per inch. Text and outlines scale with the map
#' at any size; at the default 96 they match sequenceTubeMap at 100% zoom.
#'
#' @param tubemap A [tubemap_layout()].
#' @param px_per_in Layout pixels per inch.
#' @param pad As in [coord_tubemap()].
#' @param legend Extra height in inches to leave for a legend.
#' @param xlim,ylim As in [coord_tubemap()], for a map zoomed in on part of
#'   the layout.
#' @param ruler Leave room for [scale_x_tubemap()]'s ruler as
#'   [autoplot.tubemap()] draws it: 0.2 inches above, and wider side margins
#'   for the labels at either end.
#' @return A named vector of `width` and `height`, to pass to
#'   [ggplot2::ggsave()].
#' @export
#' @examples
#' tm <- tubemap_layout(tubemap_example("brca1"), nodes = list(encoding = list(width = list(scale = list(type = "log")))))
#' tubemap_size(tm)
tubemap_size <- function(tubemap, px_per_in = 96, pad = 20, legend = 0,
                         xlim = NULL, ylim = NULL,
                         ruler = nrow(tubemap$ruler) > 0) {
  lim <- tubemap_limits(tubemap, xlim, ylim, pad)
  c(
    width = abs(diff(lim$x)) / px_per_in +
      if (ruler) (ruler_side - 4) * 2 / 72 else 0,
    height = abs(diff(lim$y)) / px_per_in + legend + if (ruler) 0.2 else 0
  )
}

# points beside the map for a ruler label centred on its first or last tick,
# against theme_tubemap()'s 4
ruler_side <- 24
