# Tube map layers

Each layer draws one part of a
[`tubemap_layout()`](https://gmod.org/ggtubemap/reference/tubemap_layout.md).
They take the layout as their first argument and ignore the plot's data
and aesthetics, so they combine freely with each other and with ordinary
ggplot2 layers.
[`autoplot.tubemap()`](https://gmod.org/ggtubemap/reference/autoplot.tubemap.md)
puts them together with sequenceTubeMap's defaults.

## Usage

``` r
geom_tubemap_haplotypes(tubemap, mapping = NULL, seam = TRUE, ...)

geom_tubemap_bands(tubemap, mapping = NULL, seam = TRUE, ...)

geom_tubemap_reads(tubemap, mapping = NULL, seam = TRUE, ...)

geom_tubemap_nodes(tubemap, mapping = NULL, ...)

geom_tubemap_sequence(tubemap, mapping = NULL, min_size = 1.5, ...)

geom_tubemap_mismatches(
  tubemap,
  soft_clips = FALSE,
  min_size = 1.5,
  deletion_fill = "grey50"
)

geom_tubemap_panel_labels(tubemap, size = 8)

geom_tubemap_branches(tubemap, mapping = NULL, ...)

geom_tubemap_genes(
  tubemap,
  mapping = NULL,
  colour = "#444444",
  exon = "#c9941a",
  ...
)

geom_tubemap_direction(tubemap, spacing = 60, ...)

geom_tubemap_passes(tubemap, veil = 0.55)
```

## Arguments

- tubemap:

  A
  [`tubemap_layout()`](https://gmod.org/ggtubemap/reference/tubemap_layout.md).

- mapping:

  Aesthetics for the layer, added to its defaults.

- seam:

  Stroke each opaque tube in its own fill, so no hairline of background
  shows between neighbouring tubes.

- ...:

  Fixed aesthetics, such as `fill = "grey40"` or `size = 12`.

- min_size:

  Smallest text, in points, that a text layer draws.

- soft_clips:

  Mark insertions at a read's ends, which sequenceTubeMap hides by
  default.

- deletion_fill:

  Fill of a deletion's bar.

- size:

  Label size in points.

- colour:

  Colour of the gene lines, arrowheads and names.

- exon:

  Fill of the exon boxes.

- spacing:

  Layout pixels between arrowheads.

- veil:

  How much of a passing tube's colour the veil takes away, from 0 to 1.

## Details

Shape tables carry their track's `name`, `haplotype`, `part`, `strand`,
`mapping_quality`, `sample_name`, `read_group` and `freq`. A band also
carries `share`, and a read `read` and `follows`. Any of those can be
mapped. Text sizes and outline widths are in layout pixels and scale
with the plot.

## Functions

- `geom_tubemap_haplotypes()`: The haplotype tubes, filled by
  `haplotype`.

- `geom_tubemap_bands()`: The bands of haplotypes, under
  `tubes = list(stat = "band")`, one per edge, shaded from pale to dark
  by their `share` of the banded haplotypes, half log so rare bands
  separate and half linear so common ones do too: oranges forward and
  purples on the reverse strand, as pantubemap shades them.

- `geom_tubemap_reads()`: The reads, forward in reds and reverse in
  blues as JBrowse colours strands, shaded by read so neighbours differ,
  with opacity by mapping quality unless `mapping` says otherwise.

- `geom_tubemap_nodes()`: The node outlines, translucent white with a
  black edge 2 layout pixels wide. A stretch of a walk that
  [`read_gfa()`](https://gmod.org/ggtubemap/reference/read_gfa.md) did
  not read in full is a hollow node with a dashed grey edge, as long as
  the stretch, with a key that says it is length only.

- `geom_tubemap_sequence()`: Each node's bases, 14 layout pixels high,
  in a monospaced font. Bases that would print smaller than `min_size`
  points are left out.

- `geom_tubemap_mismatches()`: Each read's differences from the graph:
  substituted bases in text, deletions as grey bars, insertions as `*`.

- `geom_tubemap_panel_labels()`: Each facet panel's label above it, with
  a dashed rule between panels, as sequenceTubeMap draws them. Labels
  are `size` points at any scale.

- `geom_tubemap_branches()`: The branches
  [`read_gfa()`](https://gmod.org/ggtubemap/reference/read_gfa.md)'s
  `fold` kept, each labelled above the map with its kind, size and how
  many haplotypes carry it, such as "deletion 45.5 kb, 306 haplotypes".
  A leader runs from the label to the branch, and the box of an
  insertion or inversion is edged in the colour of its kind. A cluster's
  label gives the range of lengths it stands for and how many alleles.
  Draws nothing for a graph that was not folded.

- `geom_tubemap_genes()`: The genes
  [`tubemap_layout()`](https://gmod.org/ggtubemap/reference/tubemap_layout.md)'s
  `genes` placed, in a lane under the map: a line along each gene, a box
  on each exon and its name above. An arrowhead at the gene's 3' end
  gives its strand; where the map ends before it, an arrow beside the
  name does. Draws nothing for a layout made without `genes`.

- `geom_tubemap_direction()`: Arrowheads along the tubes of a folded
  graph, pointing the way each walk runs, so the pass through an
  inversion reads against the reference.

- `geom_tubemap_passes()`: A veil over each tube of a folded graph where
  it passes outside the nodes its walk steps on, so a tube is solid
  where it reads a node and pale where it only passes one: a deletion's
  is pale over the reference it leaves out, and an inversion's on the
  two passes round the block. Draw the nodes over it with `fill = NA`,
  as
  [`autoplot.tubemap()`](https://gmod.org/ggtubemap/reference/autoplot.tubemap.md)
  does for a folded graph.
