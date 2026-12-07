# Changelog

## ggtubemap (development version)

- Tubes, bands and reads are stacked in the order of the layout’s
  `shapes` rows, so reordering them raises a tube over the rest, such as
  one haplotype in colour over the others in grey; they were stacked by
  polygon id whatever the rows’ order

- The gene lane follows pantubemap’s: each pass of the reference over a
  gene, a stretch it reads in one sweep across the map, is a line of its
  own, named with `(k/n)` in the order the reference reads them where
  there are several, with a dotted stub where the gene goes on past it
  and its strand by its name where it does not hold the 3’ end. A gene
  was one line from its leftmost box to its rightmost, with the
  arrowhead on the right for every plus-strand gene wherever its 3’ end
  was. The arrowhead is drawn only where the 3’ end is, pointing the way
  the gene reads there. The line is dotted across the space between two
  nodes, so only an intron reads as a solid line between boxes. Passes
  of one gene share a row where they clear each other and take their own
  rows where they would meet. The lane has 12 rows at most, and
  [`autoplot()`](https://ggplot2.tidyverse.org/reference/autoplot.html)’s
  caption counts and names the genes it had no room for, where they were
  drawn over each other

- Breaking: the layout’s `genes` has a row per pass, with `pass`,
  `passes`, `three_prime_x`, `direction` and an `id`, and no `label_x`;
  `gene_labels` has a row per name drawn, `gene_lines` a row per stretch
  of line of `kind` `"node"`, `"gap"` or `"stub"`, `exons` carries the
  pass’s `id`, and `unplaced_genes` names the genes left out

- The default haplotype colours are those of
  [`tubemap_hues()`](https://gmod.org/ggtubemap/reference/tubemap_hues.md),
  new: “Dark 3”’s colours dealt out by the golden ratio, so with five or
  more haplotypes besides the reference each hue is at least 100 degrees
  round from the one before. They ran round the wheel in order, so
  neighbouring haplotypes, often neighbouring tubes with neighbouring
  names, came out nearly alike

- `tubemap_layout(genes = )` reads a GFF3 or GTF file as well as a BED
  file, with the parser pantubemap has, so the two take the same gene
  files. The format is told from the file’s rows

- A bgzipped gene file with a tabix `.tbi` or `.csi` index beside it is
  read over the map’s stretch of the reference alone, where every file
  was read whole: UCSC’s whole-genome RefSeq GFF3 draws a region’s genes
  in about a second. A gene file’s `MT` matches a path’s `chrM`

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
  keys a stretch of sequence not read on its own, as in
  [`autoplot()`](https://ggplot2.tidyverse.org/reference/autoplot.html):
  where the map has one and the plot has no `linetype` scale, adding the
  layer adds the scale with its key, and a `linetype` scale added after
  the layer replaces it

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
  `unabridged`, which haplotypes of a walk file to read in full where a
  region holds long extra sequence, such as a repeat array: `"auto"`,
  the default, reads as many as fit the size a browser draws, the
  smallest first; a character vector reads the samples, haplotypes or
  sequences it names for certain, then as many of the others as fit;
  `list(only = c("HG002#1"))` reads those it names for certain and no
  others; `TRUE` reads every one for certain, as
  [`read_gfa()`](https://gmod.org/ggtubemap/reference/read_gfa.md)
  always did before; and `FALSE` reads none. A lone `"all"` or `"none"`
  is `TRUE` or `FALSE`. `"true"` and `"false"` are refused in favour of
  `TRUE` and `FALSE`. It comes straight after `haplotypes`, so
  `context`, `fold` and `cluster` given by position move one place

- A message lists the haplotypes `"auto"` or a character vector left
  length only, such as
  `4 of 8 haplotypes are drawn as length only over c:1-30`. Nothing is
  said where every one was read, or with `unabridged = FALSE` or
  `list(only = )`, which ask for exactly that. A haplotype read for
  certain that is too large to read, or whose sequence could not be
  read, is an error, and so is a name that matches no haplotype of the
  cut, such as a misspelt sample

- A stretch not read is counted and kept in `nodes` only where it lies
  on a track. One that a haplotype has only between two pieces of its
  walk, across sequence the graph does not hold, has no track to lie on,
  as the same sequence has none when it is read in full, so it is not in
  `nodes`, in `abridged` or in the key’s count

- A stretch of sequence not read is one node of its length: `abridged`
  is `TRUE` for it in the graph’s `nodes` and the layout’s `nodes` and
  `outlines`, and the graph’s `abridged` lists each `walk` that has one
  with its `haplotype`, `bp` and `status`: `"loadable"` where naming the
  haplotype is likely to read it, `"tooLarge"` where the region is too
  large for it, `"crowded"` where it was left to make room for those
  read in full and `"failed"` where reading it failed.
  [`geom_tubemap_nodes()`](https://gmod.org/ggtubemap/reference/tubemap_layers.md)
  draws it as a hollow box, pale grey with a solid grey edge and never
  dashed, that says its length where it is wide enough, such as “70 kb ·
  length only”, and is as wide as those words, not to scale. Its key
  reads “length only: sequence not read” over the count of such
  haplotypes, such as “4 of 8 haplotypes”, and is the `linetype` level
  `abridged`

- A folded map keeps the hollow boxes, each on its own haplotype’s
  track, with [@jbrowse/graph-fold](https://github.com/GMOD/graph-fold)
  2.2.0. Stretches too short together to keep fold away, and `tubes`
  counts their bp in `length_only_bp_min`, `length_only_bp_median` and
  `length_only_bp_max`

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
