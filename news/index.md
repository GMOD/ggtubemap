# Changelog

## ggtubemap (development version)

- Breaking: the layers take `mapping` and `data` first, as ggplot2’s do,
  and draw from the layout the plot was made from,
  `ggplot(tm) + geom_tubemap_nodes()`, or from one given as `data = tm`;
  they took the layout first. `ggplot(tm)` holds the layout’s `shapes`,
  so an ordinary ggplot2 layer draws from them, and
  [`autoplot()`](https://ggplot2.tidyverse.org/reference/autoplot.html)
  builds on `ggplot(tm)`. ggtubemap exports
  [`autoplot()`](https://ggplot2.tidyverse.org/reference/autoplot.html),
  so [`library(ggplot2)`](https://ggplot2.tidyverse.org) is not needed
  for it

- Breaking: `geom_tubemap_haplotypes()` is
  [`geom_tubemap_tubes()`](https://gmod.org/ggtubemap/reference/tubemap_layers.md)
  and
  [`autoplot()`](https://ggplot2.tidyverse.org/reference/autoplot.html)’s
  `haplotypes` is `tubes`, after the spec’s part, the `part` column and
  `tubemap_layout(tubes = )`; `read_gfa(haplotypes = )` is still the
  walks kept

- Breaking:
  [`geom_tubemap_genes()`](https://gmod.org/ggtubemap/reference/tubemap_layers.md)’s
  `exon` is `exon_fill`, and its `colour`, by default `NULL` for
  `"#444444"`, colours the names only where `mapping` maps no `colour`

- [`geom_tubemap_mismatches()`](https://gmod.org/ggtubemap/reference/tubemap_layers.md),
  [`geom_tubemap_panel_labels()`](https://gmod.org/ggtubemap/reference/tubemap_layers.md),
  [`geom_tubemap_passes()`](https://gmod.org/ggtubemap/reference/tubemap_layers.md)
  and
  [`geom_tubemap_direction()`](https://gmod.org/ggtubemap/reference/tubemap_layers.md)
  take `mapping` and `...` as the other layers do, and a layer’s own
  fixed aesthetics give way to the ones `mapping` maps

- [`geom_tubemap_nodes()`](https://gmod.org/ggtubemap/reference/tubemap_layers.md)
  dashes a stretch not read in full on its own, as in
  [`autoplot()`](https://ggplot2.tidyverse.org/reference/autoplot.html):
  where the map has one and the plot has no `linetype` scale, adding the
  layer adds the scale that dashes it, and a `linetype` scale added
  after the layer replaces it

- Breaking: a track’s count of identical haplotypes is `frequency`,
  where it was `freq`, in the layout’s `tracks` and `shapes`, in
  [`read_gfa()`](https://gmod.org/ggtubemap/reference/read_gfa.md)’s and
  [`tubemap_example()`](https://gmod.org/ggtubemap/reference/tubemap_example.md)’s
  tracks and as
  [`tubemap_layout()`](https://gmod.org/ggtubemap/reference/tubemap_layout.md)
  takes them; a track given with sequenceTubeMap’s `freq` is still read

- Breaking: a band of haplotypes is a track of type `haplotype`, where
  it was `read`, and its shapes have no `haplotype`, so the haplotype
  levels are the tracks drawn as tubes alone

- Breaking: positions a person reads or gives are 1-based, as a `region`
  is. The ruler labels bases from 1,
  [`tubemap_x()`](https://gmod.org/ggtubemap/reference/tubemap_x.md)
  takes 1-based positions, the layout’s `ruler$start` and `genes$start`
  are 1-based, and a folded graph’s `branches$ref_start` is the first
  reference base the branch takes the place of, so `ref_start` and
  `ref_end` are 1-based and closed, as is the place a branch’s label
  gives, such as `other at 1,004,668`. A warning says a left-out
  haplotype leaves the reference after one base and rejoins it at
  another. A BED file and a `genes` table are still read 0-based and
  half-open, and `index_of_first_base` is still 0-based, as
  sequenceTubeMap’s

- [`autoplot()`](https://ggplot2.tidyverse.org/reference/autoplot.html)
  refuses an argument it does not take, where it ignored one

- [`scale_fill_tubemap()`](https://gmod.org/ggtubemap/reference/scale_fill_tubemap.md)
  takes unnamed `labels` a label per level in order, as ggplot2’s scales
  do, where it ignored them, and `labels = NULL` for none

- A folded graph’s tube pieces are cut in every panel, so with
  `facet = "sample"` each panel’s tubes are pale where they pass a node
  and carry arrowheads, as the first panel’s did alone

- A walk file cut `fold` could not fold is drawn as it is, without the
  arrowheads and hollow nodes of a folded map, and its layout has no
  `branches` or `pieces`

- [`tubemap_layout()`](https://gmod.org/ggtubemap/reference/tubemap_layout.md)
  refuses `tubes = list(stat = "band")` on a folded graph, whose tracks
  each stand for `frequency` haplotypes: a band counted each as one, and
  the layout failed

- A gene with an `NA` contig is taken to be on the ruler’s, as one in a
  table with no `contig` is, where a table of only such genes failed

- Rows of one gene name and strand that touch are one gene, as their
  exons were one exon, where only rows that overlapped were

- [`read_gfa()`](https://gmod.org/ggtubemap/reference/read_gfa.md) takes
  `unabridged`, which abridged walks of a walk file to read in full:
  `"auto"`, the default, reads every one where the cut then stays within
  the size a browser draws and none where it does not; `TRUE` reads
  every one, as
  [`read_gfa()`](https://gmod.org/ggtubemap/reference/read_gfa.md)
  always did before; `FALSE` reads none; and a character vector reads
  the walks of the samples, haplotypes or walks it names. It comes
  straight after `haplotypes`, so `context`, `fold` and `cluster` given
  by position move one place

- A stretch of a walk not read in full is one node of its length:
  `abridged` is `TRUE` for it in the graph’s `nodes` and the layout’s
  `nodes` and `outlines`,
  [`geom_tubemap_nodes()`](https://gmod.org/ggtubemap/reference/tubemap_layers.md)
  draws it hollow with a dashed grey edge and the key “length only:
  sequence not read yet”, and
  [`read_gfa()`](https://gmod.org/ggtubemap/reference/read_gfa.md) lists
  the walks that have one in a message and in the graph’s `abridged`. A
  folded map does not mark one

- The walk-file cut is
  [@gmod/gfa-tabix](https://github.com/GMOD/gfa-tabix-js)’s, the new
  name of [@jbrowse](https://github.com/jbrowse)/graph-walks

- A read’s shapes carry `follows`, the one haplotype laid out whose path
  takes every node and edge of the read, and `read`, its place among the
  reads given, which mismatches carry too.
  `autoplot(tm, reads = aes(fill = follows))` colours each read as the
  haplotype it follows: reads filled by a haplotype share the tubes’
  [`scale_fill_tubemap()`](https://gmod.org/ggtubemap/reference/scale_fill_tubemap.md),
  and one added after recolours both

- [`scale_fill_tubemap()`](https://gmod.org/ggtubemap/reference/scale_fill_tubemap.md)
  takes `name`, and `labels` named by haplotype, whole, by PanSN
  `sample#haplotype` or by sample, as `c(CHM13 = "CHM13: lacks GSTM1")`,
  so a legend can say what each haplotype carries

- The README gallery shows a few haplotypes each, at one width: GSTM1’s
  deletion over a gene lane, C4’s copy number, the chr16 inversion and
  the TA repeat near LPA. The walk-files article shows the inversion and
  C4 drawn with `haplotypes`, and the Plotting article’s genes example
  draws three

- [`scale_fill_tubemap()`](https://gmod.org/ggtubemap/reference/scale_fill_tubemap.md)
  keeps every level’s key and colour, whether or not the plot draws it,
  so a zoom or a subset no longer recolours the haplotypes;
  `drop = TRUE` restores the old behaviour. It draws `NA` grey, labelled
  “no one haplotype”

- `tubemap_example("hla-a")` is 171 bp at the end of HLA-A exon 3 cut
  from the HPRC chr6 walk file, under NA12878’s reads mapped to the
  graph. It replaces `brca1` in the Reads section of the Plotting
  article: with one reference path, `brca1` leaves its reads nothing to
  choose between. `tubemap_example("hla-a-grch38")` is the same reads
  mapped to GRCh38 alone, where 60 of the 79 reads carry 361 mismatches
  between them, against 6 on the graph

- The Facets section of the Plotting article colours `hprc-chrM`’s reads
  by the haplotype they follow, a panel per sample

- On a folded graph, `facet = "sample"` draws a separate track for each
  haplotype, so each sample’s panel shows its genotype. The shapes’
  `allele` column lists the variants on each track’s path, for colouring
  by

- [`tubemap_layout()`](https://gmod.org/ggtubemap/reference/tubemap_layout.md)
  takes `genes`, a BED file or a data frame, and places them in a lane
  under the map, which
  [`geom_tubemap_genes()`](https://gmod.org/ggtubemap/reference/tubemap_layers.md)
  draws and
  [`autoplot()`](https://ggplot2.tidyverse.org/reference/autoplot.html)
  adds. On a folded graph, the label of each branch says what the branch
  does to the genes, as “cuts GSTM2 · deletes GSTM1”

## ggtubemap 0.1.0

The first release.

- [`tubemap_layout()`](https://gmod.org/ggtubemap/reference/tubemap_layout.md)
  lays out a graph as a tube map with tubemap-core 4.0.0 and returns it
  as data frames in layout pixels.
  [`autoplot()`](https://ggplot2.tidyverse.org/reference/autoplot.html)
  draws them, and the `geom_tubemap_*()` layers draw them one part at a
  time
- [`read_gfa()`](https://gmod.org/ggtubemap/reference/read_gfa.md) reads
  a GFA file’s `P` and `W` lines, or cuts a region from a gfa-to-tabix
  walk file, local or a URL. `fold` folds variants smaller than a size
  in bp into the reference, to show the structural ones
- `transform`, `nodes`, `tubes`, `reads` and `facet` are parts of a spec
  in the graph grammar ggbandage and bandage-core share
- [`tubemap_example()`](https://gmod.org/ggtubemap/reference/tubemap_example.md)
  loads four bundled graphs: `example-6`, `brca1`, `micb-kir3dl1` and
  `hprc-chrM`
- [`scale_x_tubemap()`](https://gmod.org/ggtubemap/reference/scale_x_tubemap.md)
  draws a ruler above the map,
  [`tubemap_x()`](https://gmod.org/ggtubemap/reference/tubemap_x.md)
  gives the layout x of sequence positions, and
  [`tubemap_size()`](https://gmod.org/ggtubemap/reference/tubemap_size.md)
  the output size
