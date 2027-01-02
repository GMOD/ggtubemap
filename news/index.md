# Changelog

## ggtubemap 0.4.0

- **Breaking:** the `tubes` of a folded graph have no
  `length_only_bp_min`, `length_only_bp_median` and
  `length_only_bp_max`, as no sequence is folded away for not being read
- A variant across the edge of the window has its size in a graph read
  with `fold`, as in
  `skips 8.7 kb, continues past the window, 46 haplotypes`. It was a
  `walk end` with no size
- In a graph read with `fold`, reference outside the window is no longer
  counted as sequence a haplotype adds. A window inside an inversion had
  `junction` branches for it. An inversion with one end in the window
  has a branch there, `strand switch at 75,206,200, 439 haplotypes`, of
  `form` `strand-switch`: read a wider region to see its size
- [`read_gfa()`](https://gmod.org/ggtubemap/reference/read_gfa.md) with
  `fold` counts a haplotype whose sequence was not read, as one left out
  by `unabridged = FALSE`, with those that have a variant at its place.
  Each such stretch was a hollow box on a tube of its own, left out of
  the variant’s count: 22 of the 71 variants at the amylase genes were
  counted short
- [`read_gfa()`](https://gmod.org/ggtubemap/reference/read_gfa.md) with
  `fold` takes a haplotype that skips the whole window in `unabridged`.
  It was an error that no haplotype there has the name
- The bundle is built from `@gmod/gfa-tabix` 14.11.1 and
  `@jbrowse/graph-fold` 6.4.0

## ggtubemap 0.3.0

- **Breaking:** the labels of a graph read with `fold` say what a
  haplotype’s path does, `skips 45.5 kb, 306 haplotypes` and
  `adds 32.7 kb, 1 haplotype`, where they said `deletion` and
  `insertion`, and a gene under a skip reads
  `skips part of GSTM2 · skips GSTM1`, where it read `cuts` and
  `deletes`. The graph can have a haplotype skip the reference’s copy of
  a gene that it has elsewhere: HG00128#2 skips GRCh38’s GSTM1 and has
  the gene on sequence it adds right after. Code that matches the text
  of `label`, `group_label`, `genes` or a shape’s `allele` needs the new
  words. The `kind` column keeps its values

- The bundle is built from `@gmod/gfa-tabix` 14.9.0 and
  `@jbrowse/graph-fold` 6.3.1

- [`read_gfa()`](https://gmod.org/ggtubemap/reference/read_gfa.md) with
  `fold` reads a wide window in about a third of the time, with the same
  result: 5 Mb of the MHC in four haplotypes takes 3.7 s where it took
  11.6 s. It folds from the stretches of reference each walk reads and
  no longer decodes every step, and text is no longer decoded a
  character at a time, which speeds up a read without `fold` too

- The ruler of a map drawn to a linear scale, as a folded one is, has
  ticks at round positions, such as 72,300,000, chosen for the part in
  view, where they were at the start of a node or any multiple of 100.
  [`scale_x_tubemap()`](https://gmod.org/ggtubemap/reference/scale_x_tubemap.md)
  takes `xlim`, for a map zoomed in on a custom plot

- A folded map of many tracks lays out in about a third of the time, and
  [`read_gfa()`](https://gmod.org/ggtubemap/reference/read_gfa.md) reads
  a plain GFA file about four times as fast

- A tube layer given a fixed `fill` strokes its seams in that fill, and
  one given a fixed translucent `alpha`, a gradient or `fill = NA`
  strokes none

- Printing a layout with a linear width says its bases a pixel, where it
  said “log widths”, or printed nothing where the scale gave only a
  `domain`

- A spec is checked by tubemap-core alone, where R kept a copy of its
  rules that had to follow each change to them. An error gives the key’s
  path and what it takes, such as
  `` `tubes$stat` takes one of "identity", "band", not "bands" ``, and
  all the errors of a spec at once. A linear scale’s `range` can be
  `c(0, 0)`, as the layout takes it

- `facet = list()` is an error, where it split the reads by sample

- A `NULL` among a read filter’s `oneOf` or `noneOf` is a read with
  none, as `NA` is, where it was dropped

- `genes` and `haplotype_genes` read factor `start` and `end` columns by
  their labels, and a graph’s factor `seq` column no longer stops
  `haplotype_genes`

- [`tubemap_layout()`](https://gmod.org/ggtubemap/reference/tubemap_layout.md)
  lays out a graph with an `abridged` node and no `abridged` table, such
  as one built by hand, where it stopped with a JavaScript error

- The layout is tubemap-core 10.0.0’s

  - Under `tubes = list(stat = "band")` a haplotype in several pieces
    counts once in a band’s share, where one of two in two pieces read
    as 67% of them, and in its own sample’s panel a haplotype counts as
    one, whatever its track’s `count`
  - A tube of an uneven width, such as 2.3 px, runs straight where it
    keeps its height, where rounding bent it
  - With no `"merge"` in `transform`, a read draws the same whichever
    strand it is stored on
  - A graph that names a node twice is an error

- A stretch not read keeps its box, label and length under the default
  `transform = "merge"`, where it could be merged with the nodes around
  it, and the ruler counts its true length at any width. Its box is no
  longer rounded to whole bases, so it can move a few pixels

- [`tubemap_layout()`](https://gmod.org/ggtubemap/reference/tubemap_layout.md)
  takes `haplotype_genes`, genes on the haplotypes’ own contigs, from a
  GFF3, GTF or BED file or a data frame, as ggbandage’s
  `bandage_layout()` does. Each is drawn in the gene lane along its
  haplotype’s walk, exons included, so a further copy of a gene in
  inserted sequence has its name: the sequence HG01978#2 adds at C4 has
  `C4A · HG01978#2` under it

  - A gene that starts on the reference’s nodes and ends in the added
    sequence is one line across both
  - Every gene given is drawn, in rows for each haplotype under the
    reference’s. ggbandage leaves one mostly on the reference’s nodes to
    `genes`, but the gene there can have another name: HG01978#2’s first
    C4B is on the nodes of GRCh38’s C4A
  - The label of a folded map’s branch says how much of the gene is in
    it:
    `adds 32.7 kb, 1 haplotype: in an intron of GRCh38's C4A · holds 87% of C4A and 13% of C4B in HG01978#2`.
    It says so only for haplotypes that have the branch and whose genes
    were given
  - The layout’s `branches` gain `haplotype_genes`, that text, and
    `genes`, `gene_labels`, `gene_lines` and `exons` gain `haplotype`,
    `NA` for the reference’s genes
  - [`read_gfa()`](https://gmod.org/ggtubemap/reference/read_gfa.md)
    with `fold` returns `walks`, where each haplotype’s bases lie on the
    folded nodes. A folded graph saved before has none, so read it again
    to place `haplotype_genes` on it

- The caption of a map read with `fold` says at what size,
  `Folded at 1 kb: smaller variants between haplotypes are not drawn.`
  It adds a line under the map, so a figure of a fixed height draws the
  map a little smaller. `+ labs(caption = NULL)` removes the caption

- [`read_gfa()`](https://gmod.org/ggtubemap/reference/read_gfa.md) takes
  `min_haplotypes` with `fold`, to draw only the tracks of that many
  haplotypes or more beside the reference’s, for a window with more rare
  tracks than a figure can tell apart. It is off by default. The caption
  says how many haplotypes and variants are drawn, and that a variant’s
  label counts every haplotype that has it, drawn or not. `fold$hidden`
  in the result has the counts and the names

- A map with genes has a legend of the marks in the gene lane: “exon”,
  “3’ end”, “spacer (0 bp)” for the line between two nodes, which is now
  pale and not dotted, and “rest not shown” for a dotted end, or “rest
  elsewhere” where the map draws a gene in several passes. It lists
  those the map has, in
  [`geom_tubemap_genes()`](https://gmod.org/ggtubemap/reference/tubemap_layers.md)’s
  own colours, and `+ guides(gene_mark = "none")` removes it.
  [`theme_tubemap()`](https://gmod.org/ggtubemap/reference/theme_tubemap.md)
  puts one legend under the other, the haplotypes first, so in a figure
  of the same height a map with genes can be smaller

- A folded map with a tube that passes a node without reading it has a
  legend for the pale tube, “pale: no sequence here”, which
  `+ guides(tube_mark = "none")` removes

- A tube that passes a node without reading it is fainter and has no
  arrowheads, so it no longer looks like a path beside a variant, except
  where its haplotype turns back on the map. A tube too low to show them
  at the width in view has no arrowheads. A tube that crosses it is
  whole. `autoplot(veil = 0.55)` gives the earlier shade. pantubemap
  draws the same stretches solid, so a folded map looks different there;
  `veil = 0` is the closest to it. A map read without `fold` is
  unchanged. The box round a variant no longer thickens on a wide map
  until it covers its neighbours

- The key of the “length only” boxes counts them “in 4 of 4 haplotypes
  besides GRCh38”, in place of “4 of 4 haplotypes”

- The caption lists branches with nothing of their own to label after
  “Not labelled on the map”, in place of “No box of its own”

- Arrowheads at genes’ 3’ ends keep to their own panel under a facet by
  `haplotype`

- The bundle folds with
  [@jbrowse/graph-fold](https://github.com/GMOD/graph-fold) 6.2.1, which
  changes the branches of some maps read with `fold`

  - A label that counts its haplotypes among those with a walk across
    the variant’s site says so,
    `skips 45.5 kb, 263 of 406 spanning haplotypes`, where it said
    `263 of 406 haplotypes`
  - With `cluster = TRUE`, `junction` branches at one place whose
    lengths are less than `fold` apart or within a tenth of the longer
    are one branch: five of about 16.4 kb at chr1:25,260,000-25,345,000
    are one
  - A change the graph breaks into pieces, each under `fold`, with a few
    bp of reference between them is one branch, where it was merged into
    the reference. A short repeat gains branches:
    chr14:34,543,000-34,562,000 at `fold = 50`, clustered, goes from 46
    to 74

- The bundle lays out with
  [@jbrowse/tubemap-core](https://github.com/GMOD/tubemap-core) 9.0.0,
  whose rules for a width’s scale and for `transform`
  [`tubemap_layout()`](https://gmod.org/ggtubemap/reference/tubemap_layout.md)
  now holds a spec to. Figures drawn before are as they were

  - A `domain` or `range` needs `type = "linear"` or the width’s `field`
    beside it: `list(scale = list(domain = c(0, 100), range = c(0, 1)))`
    is refused, naming the `type` to add. Either end can be stated alone
  - A width that names its `field` is linear unless its scale has a
    `type`, where `list(field = "count")` drew a log width
  - `transform`’s steps run once each, `"merge"` before `"unstrand"`,
    and any other order is refused, where the order given was read past

- A read filter takes `noneOf`, to leave some read groups, samples or
  names out

- The bundle lays out with
  [@jbrowse/tubemap-core](https://github.com/GMOD/tubemap-core) 8.0.0. A
  tube that turns around, as in an inversion, is as wide round the turn
  as along its rows, where it narrowed to 7 px, and turns that ring each
  other run round one centre. Each turn is one polygon in the layout’s
  `shapes`, where it was five. Since 6.0.0, nodes and columns also lie
  closer, and tubes are ordered to cross less, so figures come out a
  little smaller

- A folded map draws one label for variants of one kind and like size
  whose breakpoints are within 50 bp,
  `skips 4 kb to 4.1 kb (3 nearby alleles), 12 haplotypes`, with a line
  to each, where it drew one for each variant. The groups are
  [@jbrowse/graph-fold](https://github.com/GMOD/graph-fold) 4.8.0’s
  `branchGroups()`, as haplotubemap’s are. No variant is merged:
  [`read_gfa()`](https://gmod.org/ggtubemap/reference/read_gfa.md)’s
  `branches` keeps a row and a `label` for each, and gains `group` and
  `group_label`. `g$branches$group <- seq_len(nrow(g$branches))` before
  the layout gives each its own label again

- [`autoplot()`](https://ggplot2.tidyverse.org/reference/autoplot.html)’s
  caption breaks into lines of 100 characters, where a long one ran off
  the figure, and past six branches with no box of their own names the
  five the most haplotypes carry and counts the rest

- The bundle folds with
  [@jbrowse/graph-fold](https://github.com/GMOD/graph-fold) 4.6.0, and
  [`read_gfa()`](https://gmod.org/ggtubemap/reference/read_gfa.md)’s
  branch `label` comes from its `branchLabels()`, as haplotubemap’s
  does. Where fewer haplotypes than the fold took have a walk across a
  branch’s site, the label counts its carriers among those that do,
  `skips 45.5 kb, 263 of 406 haplotypes`, and the branches table’s new
  `crossing` column says how many cross it, `NA` where all do. The
  reference is not counted among them, as in a VCF’s `AN`

- The bundle lays out with
  [@jbrowse/tubemap-core](https://github.com/GMOD/tubemap-core) 6.0.0,
  up from 5.0.0. A track’s count of identical haplotypes is `count`,
  where it was `frequency`, in the layout’s `tracks` and `shapes`, in
  [`read_gfa()`](https://gmod.org/ggtubemap/reference/read_gfa.md)’s and
  [`tubemap_example()`](https://gmod.org/ggtubemap/reference/tubemap_example.md)’s
  tracks and as
  [`tubemap_layout()`](https://gmod.org/ggtubemap/reference/tubemap_layout.md)
  takes them, and a tube’s width by it is `field = "count"`. A track
  given with `frequency`, or sequenceTubeMap’s `freq`, is refused naming
  `count`, where `freq` was read. Rename the column in code that reads
  these tables

- The layout draws lane-change gaps, nodes no haplotype visits, read
  rows, band widths and the banded reference lane differently, so a
  figure may move a little

- [`tubemap_layout()`](https://gmod.org/ggtubemap/reference/tubemap_layout.md)
  drops a `NULL` member of a part at every level, where only the top
  level’s was dropped and `tubes = list(stat = NULL)` reached the layout
  as `null`, which 6.0.0 refuses. A `value` or `invalid` below 0, and a
  `domain` or `range` on a log or identity node width, are refused in R

- `tubes = list(encoding = list(strokeWidth = list(scale = )))` states a
  tube width by its scale alone and reads as by `count`, where it had to
  name `field = "count"`

- `nodes = list(encoding = list(width = list(scale = list(type = "linear"))))`
  draws 100 bases a character, where a linear scale had to state
  `domain` and `range`

- `reads = list(filter = )` takes the predicates the layout does: `gte`,
  `gt`, `lte` and `lt` on `mapping_quality` or `score`, and `equal` or
  `oneOf` on `read_group`, `sample_name`, `name` and `is_reverse`, where
  it took `mapping_quality` at or above a cutoff alone

- The bundle folds with
  [@jbrowse/graph-fold](https://github.com/GMOD/graph-fold) 3.0.0, up
  from 2.2.0.
  [`read_gfa()`](https://gmod.org/ggtubemap/reference/read_gfa.md)’s
  `branches` gains `form`, what each branch is, and a label names an
  `other` by it: `walk end at 1,004,668` where it read
  `other at 1,004,668`, and likewise `overhang`, `junction`,
  `out-of-order` and `repeat`. A haplotype that steps a length-only
  stretch in place of a deleted one is no longer counted in that
  deletion, and a walk stored back to front folds like its twin stored
  forward

## ggtubemap 0.2.0

### Breaking changes

- [`read_gfa()`](https://gmod.org/ggtubemap/reference/read_gfa.md) on a
  walk file can leave haplotypes length only, where 0.1.0 read every one
  in full: the default `unabridged = "auto"` reads as many in full as
  fit the size a browser draws. Give `unabridged = TRUE` to read every
  haplotype in full, as 0.1.0 did
- [`read_gfa()`](https://gmod.org/ggtubemap/reference/read_gfa.md)’s
  `unabridged` comes straight after `haplotypes`, so `context`, `fold`
  and `cluster` given by position move one place. Give them by name
- [`tubemap_layout()`](https://gmod.org/ggtubemap/reference/tubemap_layout.md)’s
  `genes` comes before `curve_steps`. Give `curve_steps` by name
- The layers take `mapping` and `data` first, as ggplot2’s do, and draw
  from the layout the plot was made from, where they took the layout
  first: `geom_tubemap_nodes(tm)` is
  `ggplot(tm) + geom_tubemap_nodes()`, or
  `geom_tubemap_nodes(data = tm)`.
  [`geom_tubemap_mismatches()`](https://gmod.org/ggtubemap/reference/tubemap_layers.md),
  [`geom_tubemap_panel_labels()`](https://gmod.org/ggtubemap/reference/tubemap_layers.md),
  [`geom_tubemap_passes()`](https://gmod.org/ggtubemap/reference/tubemap_layers.md)
  and
  [`geom_tubemap_direction()`](https://gmod.org/ggtubemap/reference/tubemap_layers.md)
  take `mapping` and `...` as the others do, and a layer’s own fixed
  aesthetics give way to the ones `mapping` maps. `ggplot(tm)` holds the
  layout’s `shapes`, so an ordinary ggplot2 layer draws from them, and
  ggtubemap exports
  [`autoplot()`](https://ggplot2.tidyverse.org/reference/autoplot.html),
  so [`library(ggplot2)`](https://ggplot2.tidyverse.org) is not needed
  for it
- `geom_tubemap_haplotypes()` is
  [`geom_tubemap_tubes()`](https://gmod.org/ggtubemap/reference/tubemap_layers.md)
  and
  [`autoplot()`](https://ggplot2.tidyverse.org/reference/autoplot.html)’s
  `haplotypes` is `tubes`, after the spec’s part, the `part` column and
  `tubemap_layout(tubes = )`. `read_gfa(haplotypes = )` is still the
  walks kept
- [`autoplot()`](https://ggplot2.tidyverse.org/reference/autoplot.html)
  refuses an argument it does not take, where it ignored one. Remove a
  misspelt argument, and rename `haplotypes` to `tubes`
- A track’s count of identical haplotypes is `frequency`, where it was
  `freq`, in the layout’s `tracks` and `shapes`, in
  [`read_gfa()`](https://gmod.org/ggtubemap/reference/read_gfa.md)’s and
  [`tubemap_example()`](https://gmod.org/ggtubemap/reference/tubemap_example.md)’s
  tracks and as
  [`tubemap_layout()`](https://gmod.org/ggtubemap/reference/tubemap_layout.md)
  takes them. Rename `freq` in code that reads these tables; a track
  given to
  [`tubemap_layout()`](https://gmod.org/ggtubemap/reference/tubemap_layout.md)
  with sequenceTubeMap’s `freq` is still read
- A band of haplotypes is a track of type `haplotype`, where it was
  `read`, and its shapes have no `haplotype`, so the haplotype levels
  are the tracks drawn as tubes alone
- Positions a person reads or gives are 1-based, as a `region` is. The
  ruler labels bases from 1,
  [`tubemap_x()`](https://gmod.org/ggtubemap/reference/tubemap_x.md)
  takes 1-based positions, the layout’s `ruler$start` is 1-based, and a
  folded graph’s `branches$ref_start` is the first reference base the
  branch takes the place of, so `ref_start` and `ref_end` are 1-based
  and closed, as is the place a branch’s label gives, such as
  `other at 1,004,668`. Add 1 to a position given to
  [`tubemap_x()`](https://gmod.org/ggtubemap/reference/tubemap_x.md) in
  0.1.0’s coordinates. `index_of_first_base` is still 0-based, as
  sequenceTubeMap’s
- [`scale_fill_tubemap()`](https://gmod.org/ggtubemap/reference/scale_fill_tubemap.md)
  keeps every level’s key and colour, whether or not the plot draws it,
  so a zoom or a subset no longer recolours the haplotypes, and an
  unnamed `labels` gives a label to every level in order, drawn or not.
  `drop = TRUE` restores 0.1.0’s scale, over the levels drawn. It draws
  `NA` grey, labelled “no one haplotype”

### New features

- Genes: `tubemap_layout(genes = )` takes a BED, GFF3 or GTF file, read
  with the parser pantubemap has, or a data frame, and places the genes
  on the reference in a lane under the map, which
  [`geom_tubemap_genes()`](https://gmod.org/ggtubemap/reference/tubemap_layers.md)
  draws and
  [`autoplot()`](https://ggplot2.tidyverse.org/reference/autoplot.html)
  adds. A bgzipped file with a tabix `.tbi` or `.csi` index beside it is
  read over the map’s stretch of the reference alone, so UCSC’s
  whole-genome RefSeq GFF3 draws a region’s genes in about a second. A
  gene file’s `MT` matches a path’s `chrM`, and a BED file or data frame
  is read 0-based and half-open
  - Each pass of the reference over a gene, a stretch it reads in one
    sweep across the map, is a line with a box on each exon and the
    gene’s name above, numbered as `coxIII (2/2)` where there are
    several in reading order. The line is solid over the nodes, an
    intron included, and dotted across the space between two nodes and
    in a short stub where the gene goes on past the pass. An arrowhead
    where the 3’ end is drawn points the way the gene reads there; a
    pass without the 3’ end carries the arrow by its name
  - Passes of one gene share a row where they clear each other. The lane
    has 12 rows at most, and
    [`autoplot()`](https://ggplot2.tidyverse.org/reference/autoplot.html)’s
    caption counts the genes it had no room for and names up to five,
    even where it could draw none
  - The layout’s `genes` has a row per pass, `gene_lines` a row per
    stretch of line of `kind` `"node"`, `"gap"` or `"stub"`,
    `gene_labels` a row per name drawn, `exons` a row per box and
    `unplaced_genes` the genes left out
  - On a folded graph, each branch’s label says what it does to the
    genes, as “cuts GSTM2 · deletes GSTM1”
- Length only: where
  [`read_gfa()`](https://gmod.org/ggtubemap/reference/read_gfa.md)
  leaves a haplotype’s stretch of sequence unread, the stretch is one
  node of its length, drawn by
  [`geom_tubemap_nodes()`](https://gmod.org/ggtubemap/reference/tubemap_layers.md)
  as a hollow box, pale grey with a solid grey edge, that says its
  length where it is wide enough, such as “70 kb · length only”, and is
  as wide as those words, not to scale. Its key reads “length only:
  sequence not read” over the count of such haplotypes, such as “4 of 8
  haplotypes”, as the `linetype` level `abridged`, and
  [`geom_tubemap_nodes()`](https://gmod.org/ggtubemap/reference/tubemap_layers.md)
  adds that scale where the plot has none
  - `unabridged` takes `"auto"`; a character vector, which reads the
    samples, haplotypes or sequences it names for certain and then as
    many of the others as fit; `list(only = c("HG002#1"))`, which reads
    those it names and no others; `TRUE` or `"all"`, every one; and
    `FALSE` or `"none"`, none
  - A message lists the haplotypes `"auto"` or a character vector left
    length only, such as
    `4 of 8 haplotypes are drawn as length only over c:1-30`. A
    haplotype asked for that is too large to read, or whose sequence
    could not be read, is an error, and so is a name that matches no
    haplotype of the cut, such as a misspelt sample
  - `abridged` is `TRUE` for such a node in the graph’s `nodes` and the
    layout’s `nodes` and `outlines`, and the graph’s `abridged` lists
    each haplotype that has one, with its `bp` and `status`:
    `"loadable"`, `"tooLarge"`, `"crowded"` or `"failed"`
  - A folded map keeps the hollow boxes, each on its own haplotype’s
    track; stretches too short to keep fold away, and `tubes` counts
    their bp in `length_only_bp_min`, `length_only_bp_median` and
    `length_only_bp_max`
- A read’s shapes carry `follows`, the one haplotype laid out whose path
  takes every node and edge of the read, and `read`, its place among the
  reads given, which mismatches carry too.
  `autoplot(tm, reads = aes(fill = follows))` colours each read as the
  haplotype it follows, on the tubes’
  [`scale_fill_tubemap()`](https://gmod.org/ggtubemap/reference/scale_fill_tubemap.md)
- [`scale_fill_tubemap()`](https://gmod.org/ggtubemap/reference/scale_fill_tubemap.md)
  takes `name`, and `labels` named by haplotype, whole, by PanSN
  `sample#haplotype` or by sample, as `c(CHM13 = "CHM13: lacks GSTM1")`,
  so a legend can say what each haplotype carries
- The default haplotype colours are those of the new
  [`tubemap_hues()`](https://gmod.org/ggtubemap/reference/tubemap_hues.md),
  “Dark 3”’s colours dealt out by the golden ratio, so with five or more
  haplotypes besides the reference each hue is at least 100 degrees
  round from the one before, where neighbouring haplotypes came out
  nearly alike.
  `scale_fill_tubemap(palette = function(n) grDevices::hcl.colors(n, "Dark 3"))`
  gives 0.1.0’s colours
- On a folded graph, `facet = "sample"` draws a separate track for each
  haplotype, so each sample’s panel shows its genotype, and each panel’s
  tubes are pale where they pass a node and carry arrowheads. The
  shapes’ `allele` column lists the variants on each track’s path, for
  colouring by
- Tubes, bands and reads are stacked in the order of the layout’s
  `shapes` rows, so reordering them raises a tube over the rest, such as
  one haplotype in colour over the others in grey; they were stacked by
  polygon id
- `tubemap_example("hla-a")` is 171 bp at the end of HLA-A exon 3 cut
  from the HPRC chr6 walk file, under NA12878’s reads mapped to the
  graph, and `tubemap_example("hla-a-grch38")` the same reads mapped to
  GRCh38 alone, where 60 of the 79 reads carry 361 mismatches between
  them, against 6 on the graph

### Bug fixes

- A walk file cut `fold` could not fold is drawn as it is, without the
  arrowheads and hollow nodes of a folded map, and its layout has no
  `branches` or `pieces`
- [`tubemap_layout()`](https://gmod.org/ggtubemap/reference/tubemap_layout.md)
  refuses `tubes = list(stat = "band")` on a folded graph, whose tracks
  each stand for `frequency` haplotypes, where the layout failed

### Other changes

- The bundle cuts walk files with
  [@gmod/gfa-tabix](https://github.com/GMOD/gfa-tabix-js) 13.2.4, the
  new name of [@jbrowse](https://github.com/jbrowse)/graph-walks, which
  was at 9.2.0, folds with
  [@jbrowse/graph-fold](https://github.com/GMOD/graph-fold) 2.2.0, up
  from 2.0.0, and reads indexed gene files with
  [@gmod](https://github.com/gmod)/tabix 3.13.1. The layout is still
  tubemap-core 4.0.0
- The docs are a pkgdown site at <https://gmod.org/ggtubemap/>. The
  README gallery shows a few haplotypes each: GSTM1’s deletion over a
  gene lane, C4’s copy number, the chr16 inversion and the TA repeat
  near LPA. The Plotting article has a Genes section, and its Reads
  section draws `hla-a` in place of `brca1`, whose one reference path
  leaves its reads nothing to choose between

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
