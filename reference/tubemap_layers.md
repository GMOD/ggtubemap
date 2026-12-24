# Tube map layers

Each layer draws one part of a
[`tubemap_layout()`](https://gmod.org/ggtubemap/reference/tubemap_layout.md):
the layout the plot was made from, as
`ggplot(tm) + geom_tubemap_nodes()`, or one given as `data`. They map
their own columns and ignore the plot's aesthetics, so they combine
freely with each other and with ordinary ggplot2 layers, which draw from
the layout's `shapes`.
[`autoplot.tubemap()`](https://gmod.org/ggtubemap/reference/autoplot.tubemap.md)
puts them together with sequenceTubeMap's defaults.

## Usage

``` r
geom_tubemap_tubes(mapping = NULL, data = NULL, seam = TRUE, ...)

geom_tubemap_bands(mapping = NULL, data = NULL, seam = TRUE, ...)

geom_tubemap_reads(mapping = NULL, data = NULL, seam = TRUE, ...)

geom_tubemap_nodes(mapping = NULL, data = NULL, ...)

geom_tubemap_sequence(mapping = NULL, data = NULL, min_size = 1.5, ...)

geom_tubemap_mismatches(
  mapping = NULL,
  data = NULL,
  soft_clips = FALSE,
  min_size = 1.5,
  deletion_fill = "grey50",
  ...
)

geom_tubemap_panel_labels(mapping = NULL, data = NULL, size = 8, ...)

geom_tubemap_branches(mapping = NULL, data = NULL, ...)

geom_tubemap_genes(
  mapping = NULL,
  data = NULL,
  colour = NULL,
  exon_fill = "#c9941a",
  ...
)

geom_tubemap_direction(
  mapping = NULL,
  data = NULL,
  spacing = 60,
  xlim = NULL,
  ...
)

geom_tubemap_passes(mapping = NULL, data = NULL, veil = 0.75, ...)
```

## Arguments

- mapping:

  Aesthetics for the layer, added to its defaults.

- data:

  A
  [`tubemap_layout()`](https://gmod.org/ggtubemap/reference/tubemap_layout.md)
  to draw, by default the plot's; or a data frame of the rows to draw,
  with the columns the layer maps.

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

  Colour of the gene lines and arrowheads, by default `"#444444"`, and
  of the names where `mapping` maps no `colour`.

- exon_fill:

  Fill of the exon boxes.

- spacing:

  Layout pixels between arrowheads.

- xlim:

  The limits given to
  [`coord_tubemap()`](https://gmod.org/ggtubemap/reference/coord_tubemap.md),
  on a map zoomed in on part of the layout, whose tubes print larger and
  so can show arrowheads the whole map has no room for.
  [`autoplot.tubemap()`](https://gmod.org/ggtubemap/reference/autoplot.tubemap.md)
  passes its own.

- veil:

  How much of a passing tube's colour the veil takes away, from 0 to 1.

## Details

Shape tables carry their track's `name`, `haplotype`, `part`, `strand`,
`mapping_quality`, `sample_name`, `read_group` and `count`. A band also
carries `share`, and a read `read` and `follows`. Any of those can be
mapped. Text sizes and outline widths are in layout pixels and scale
with the plot.

Tubes, bands and reads are stacked in the order of their rows: a tube
whose rows come later is drawn over one whose rows come before. Reorder
the layout's `shapes` to raise a tube over the others, such as one
haplotype drawn in colour over the rest in grey.

## Functions

- `geom_tubemap_tubes()`: The tubes of the haplotypes, filled by
  `haplotype`; under `tubes = list(stat = "band")`, the reference's
  alone.

- `geom_tubemap_bands()`: The bands of haplotypes, under
  `tubes = list(stat = "band")`, one per edge, shaded from pale to dark
  by their `share` of the banded haplotypes, half log so rare bands
  separate and half linear so common ones do too: oranges forward and
  purples on the reverse strand, as pantubemap shades them.

- `geom_tubemap_reads()`: The reads, forward in reds and reverse in
  blues as JBrowse colours strands, shaded by read so neighbours differ,
  with opacity by mapping quality unless `mapping` says otherwise.

- `geom_tubemap_nodes()`: The node outlines, translucent white with a
  black edge 2 layout pixels wide. A stretch of a haplotype whose
  sequence
  [`read_gfa()`](https://gmod.org/ggtubemap/reference/read_gfa.md) did
  not read is a hollow box, pale grey with a solid grey edge, that says
  its length, such as "70 kb · length only", where it is wide enough.
  The box is as wide as those words, not to scale. It is mapped to
  `linetype` at the level `abridged`, and where the map has one and the
  plot no `linetype` scale, adding the layer adds the scale whose key
  reads "length only: sequence not read" with how many haplotypes have
  one, which a `linetype` scale added later replaces. `...` styles the
  other nodes, and of a hollow box only its `linewidth`.

- `geom_tubemap_sequence()`: Each node's bases, 14 layout pixels high,
  in a monospaced font. Bases that would print smaller than `min_size`
  points are left out.

- `geom_tubemap_mismatches()`: Each read's differences from the graph:
  substituted bases in text, deletions as grey bars, insertions as `*`.
  `mapping` and `...` style the text.

- `geom_tubemap_panel_labels()`: Each facet panel's label above it, with
  a dashed rule between panels, as sequenceTubeMap draws them. Labels
  are `size` points at any scale; `mapping` and `...` style them.

- `geom_tubemap_branches()`: The branches
  [`read_gfa()`](https://gmod.org/ggtubemap/reference/read_gfa.md)'s
  `fold` kept, each labelled above the map with its kind, size and how
  many haplotypes carry it, such as "deletion 45.5 kb, 306 haplotypes",
  or "deletion 45.5 kb, 263 of 406 spanning haplotypes" where fewer
  haplotypes than the fold took cross its site. A leader runs from the
  label to the branch, and the box of an insertion or inversion is edged
  in the colour of its kind. A cluster's label gives the range of
  lengths it stands for and how many alleles. Branches of one kind and
  like size whose breakpoints are within 50 bp share a label, such as
  "deletion 4 kb to 4.1 kb (3 nearby alleles), 12 haplotypes", with a
  line to each; the `group` column of the layout's `branches` numbers
  them. Draws nothing for a graph that was not folded.

- `geom_tubemap_genes()`: The genes
  [`tubemap_layout()`](https://gmod.org/ggtubemap/reference/tubemap_layout.md)'s
  `genes` and `haplotype_genes` placed, in a lane under the map, as
  pantubemap draws them. Each pass over a gene of the walk it is on, the
  reference's or a haplotype's, a run of nodes read in one sweep across
  the map, is a line with a box on each exon and its name above,
  numbered as "coxIII (2/2)" where the walk reads the gene in several
  passes. The line is solid over the nodes, an intron included, pale
  across the space between two of them, which holds none of the gene,
  and dotted in a short stub where the gene goes on past the pass. An
  arrowhead where the gene's 3' end is drawn points the way it reads
  there; a pass without it carries the arrow by its name. Draws nothing
  for a layout made without genes. A legend, the scale of the aesthetic
  `gene_mark`, says what the marks in the lane are, those the map has:
  "exon", "3' end", "spacer (0 bp)" for the pale line and "rest not
  shown" for a stub, or "rest elsewhere" where the map draws a gene in
  several passes. `+ guides(gene_mark = "none")` removes it. `mapping`
  and `...` style the names, whose data has the `haplotype` of each,
  `NA` for the reference's.

- `geom_tubemap_direction()`: Arrowheads along the tubes of a folded
  graph, pointing the way each walk runs where it reads a node, so the
  pass through an inversion reads against the reference. A stretch that
  only passes a node has them where the walk turns back on the map, to
  follow its route, and none otherwise, since the walk has no sequence
  there. A tube so low that its arrowheads would print as specks has
  none.

- `geom_tubemap_passes()`: A veil over each tube of a folded graph where
  it passes outside the nodes its walk steps on, so a tube is solid
  where it reads a node and pale where it only passes one: a deletion's
  is pale over the reference it leaves out, and an inversion's on the
  two passes round the block. A legend, the scale of the aesthetic
  `tube_mark`, says "pale: no sequence here" where the map has such a
  pass, and `+ guides(tube_mark = "none")` removes it. Draw the nodes
  over it with `fill = NA`, as
  [`autoplot.tubemap()`](https://gmod.org/ggtubemap/reference/autoplot.tubemap.md)
  does for a folded graph.

## Examples

``` r
tm <- tubemap_layout(tubemap_example("example-6"))
ggplot2::ggplot(tm) +
  geom_tubemap_tubes() +
  geom_tubemap_nodes() +
  coord_tubemap(tm) +
  theme_tubemap()
```
