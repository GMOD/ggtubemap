# Draw a tube map

Puts the
[tubemap_layers](https://gmod.org/ggtubemap/reference/tubemap_layers.md)
together in sequenceTubeMap's order: the tubes, their bands, reads, node
outlines, then sequence, read mismatches and facet labels. The result is
an ordinary ggplot of the layout, `ggplot(object)`, so scales, themes
and further layers add on as usual.

## Usage

``` r
# S3 method for class 'tubemap'
autoplot(
  object,
  tubes = NULL,
  bands = NULL,
  reads = NULL,
  sequence = by_base(object$spec),
  mismatches = sequence,
  xlim = NULL,
  ylim = NULL,
  ruler = nrow(object$ruler) > 0,
  branches = NROW(object$branches) > 0,
  direction = !is.null(object$pieces),
  genes = NROW(object$genes) > 0 || length(object$unplaced_genes) > 0,
  veil = 0.75,
  ...
)
```

## Arguments

- object:

  A
  [`tubemap_layout()`](https://gmod.org/ggtubemap/reference/tubemap_layout.md).

- tubes, bands, reads:

  Aesthetics for the tubes of the haplotypes, their bands and the read
  tubes, added to the defaults of
  [`geom_tubemap_tubes()`](https://gmod.org/ggtubemap/reference/tubemap_layers.md),
  [`geom_tubemap_bands()`](https://gmod.org/ggtubemap/reference/tubemap_layers.md)
  and
  [`geom_tubemap_reads()`](https://gmod.org/ggtubemap/reference/tubemap_layers.md).
  Map these here rather than adding a second tube layer, which would
  draw over the nodes. Both layers share one fill scale: reads filled by
  haplotype, as by `follows`, share
  [`scale_fill_tubemap()`](https://gmod.org/ggtubemap/reference/scale_fill_tubemap.md)
  with the tubes, and any other `fill` mapped on the reads alone takes
  the scale while the tubes keep
  [`scale_fill_tubemap()`](https://gmod.org/ggtubemap/reference/scale_fill_tubemap.md)'s
  colours without a legend.

- sequence:

  Print each node's bases. By default, when nodes are drawn a base per
  character, the only width at which bases fit.

- mismatches:

  Draw read mismatches; by default under the same rule.

- xlim, ylim:

  Limits in layout pixels, to zoom in on part of the map, as in
  [`coord_tubemap()`](https://gmod.org/ggtubemap/reference/coord_tubemap.md).

- ruler:

  Draw
  [`scale_x_tubemap()`](https://gmod.org/ggtubemap/reference/scale_x_tubemap.md)'s
  ruler along the top; by default when a track carries coordinates.

- branches:

  Label the branches of a folded graph with
  [`geom_tubemap_branches()`](https://gmod.org/ggtubemap/reference/tubemap_layers.md);
  by default when the layout has any. A branch with no box or tube of
  its own is named in the caption, which past six names the five the
  most haplotypes carry and counts the rest.

- direction:

  Draw
  [`geom_tubemap_direction()`](https://gmod.org/ggtubemap/reference/tubemap_layers.md)'s
  arrowheads along the tubes; by default on a folded graph, whose tubes
  are also drawn solid inside the nodes they read and pale where they
  pass one, by
  [`geom_tubemap_passes()`](https://gmod.org/ggtubemap/reference/tubemap_layers.md).

- genes:

  Draw
  [`geom_tubemap_genes()`](https://gmod.org/ggtubemap/reference/tubemap_layers.md)'s
  gene lane under the map; by default when the layout was made with
  `genes` or `haplotype_genes`. The caption counts the genes the lane
  had no room for and names up to five, even where it could draw none.

- veil:

  How much of its colour a tube of a folded graph loses where it passes
  a node without reading it, from 0 to 1, as in
  [`geom_tubemap_passes()`](https://gmod.org/ggtubemap/reference/tubemap_layers.md).
  pantubemap draws such a stretch solid, as `0` does here.

- ...:

  Not used; a misspelt argument is an error.

## Value

A ggplot. When `tubes` maps no `fill` and `reads` maps none or one whose
values are haplotypes, as `follows`, it carries
[`scale_fill_tubemap()`](https://gmod.org/ggtubemap/reference/scale_fill_tubemap.md),
whose legend is dropped past 12 haplotypes, so a read is coloured as the
tube it follows; any other `fill` mapping brings its own scale. Where a
haplotype has sequence not read it carries the `linetype` scale whose
key reads "length only: sequence not read" over the count of such
haplotypes, which another `linetype` scale replaces. The caption says at
what size a folded map's variants were folded, and names a haplotype
[`read_gfa()`](https://gmod.org/ggtubemap/reference/read_gfa.md) drew no
track for; `+ labs(caption = NULL)` removes it.

## Examples

``` r
tm <- tubemap_layout(tubemap_example("example-6"))
autoplot(tm)


# colour by a column of your own, here the haplotype in each PanSN name
micb <- tubemap_layout(tubemap_example("micb-kir3dl1"), nodes = list(encoding = list(width = list(scale = list(type = "log")))))
micb$shapes$phase <- sub("^[^#]+#([^#]+)#.*", "\\1", micb$shapes$name)
autoplot(micb, tubes = ggplot2::aes(fill = phase))


# one haplotype in colour, raised over the others in grey
focus <- levels(tm$shapes$haplotype)[2]
tm$shapes <- tm$shapes[order(tm$shapes$haplotype %in% focus), ]
autoplot(tm, tubes = ggplot2::aes(fill = haplotype %in% focus)) +
  ggplot2::scale_fill_manual(values = c("grey80", "#D55E00"), guide = "none")
```
