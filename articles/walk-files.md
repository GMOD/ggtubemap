# From a walk file

A whole-genome pangenome is too large to load, so
[gfa-to-tabix](https://github.com/GMOD/gfa-to-tabix) indexes it once and
[`read_gfa()`](https://gmod.org/ggtubemap/reference/read_gfa.md) cuts
one region at a time. A walk file is a `.walks.gz` with its
`.walks.gz.idx` directory beside it, local or a URL. It holds every
haplotype’s walk, named in
[PanSN](https://github.com/pangenome/PanSN-spec) form,
`sample#haplotype#contig`:

``` console
vg convert -f graph.gbz > graph.gfa
gfa-to-tabix graph.gfa --walks --refs GRCh38 -o graph
```

That writes `graph.GRCh38.walks.gz`, in walk format 8. ggtubemap reads
format 8 only, so rebuild an older walk file with gfa-to-tabix 5.0 or
later. JBrowse’s [Hosting your own
graph](https://jbrowse.org/jb2/docs/tutorials/pangenome_prepare_graph/)
covers the steps, and ggbandage’s [Region-specific
pangenomes](https://github.com/GMOD/ggbandage/blob/main/vignettes/region-pangenomes.Rmd)
the other kind of index. The JBrowse HPRC demo hosts the release 2.1
graph’s chr6, built with `--sequences` so its nodes print their bases:

``` r

walks <- "https://jbrowse.org/demos/hprc/hprc-v2.1-mc-grch38-chr6-sequences-f8.GRCh38.walks.gz"
str <- read_gfa(
  walks,
  region = "chr6:160,653,940-160,654,130",
  haplotypes = c("CHM13#0", "HG00097#1", "HG00099#1", "HG00133#2", "HG00140#1")
)
tm <- tubemap_layout(str)
autoplot(tm, xlim = tubemap_x(tm, c(160653972, 160654042)))
```

![GRCh38, CHM13 and four HPRC haplotypes through the TA repeat of a 190
bp tandem repeat near LPA, each node’s bases
printed](../reference/figures/hprc-str.png)

GRCh38, CHM13 and four HPRC haplotypes through the TA repeat of a 190 bp
tandem repeat near LPA, each node’s bases printed

- Range requests fetch only the blocks the region needs: this cut takes
  under a second
- The cut follows the browser readers’ rules, those of BandageJS, the
  JBrowse graph plugin and sequenceTubeMap, by graph-walks’ cut presets,
  so a region holds the same graph in each; `context` widens or narrows
  it
- The reference sample’s walk comes first; `haplotypes` picks the others
  by `sample#haplotype`, every one by default
- A haplotype that takes no step on the reference over the region, such
  as one that jumps across it, has no track; a warning says where it
  leaves and rejoins the reference, and the map’s caption names it
- `chr6` names the reference sample’s sequence on it, `GRCh38#0#chr6`
- [@jbrowse/graph-walks](https://github.com/GMOD/graph-walks) does the
  cut in V8, and R serves each byte range
- At a base per character the repeat is 6,200 layout pixels across, so
  `xlim` shows part of it, between two positions on GRCh38; a log width,
  `nodes = list(encoding = list(width = list(scale = list(type = "log"))))`,
  fits it whole, without bases
- The whole genome is in
  `https://jbrowse.org/demos/hprc/hprc-v2.1-mc-grch38-f8.GRCh38.walks.gz`,
  with the same nodes and walks but no bases

Twelve haplotypes through 400 bp of HLA-A, a bubble at nearly every
node:

``` r

samples <- c("HG00097", "HG00099", "HG00126", "HG00128", "HG00133", "HG002")
hla <- read_gfa(
  walks,
  region = "chr6:29,942,850-29,943,250",
  haplotypes = c("CHM13#0", paste0(rep(samples, each = 2), "#", 1:2))
)
hla_map <- tubemap_layout(hla, nodes = list(encoding = list(width = list(scale = list(type = "log")))))
autoplot(hla_map, xlim = tubemap_x(hla_map, c(29942850, 29943250)))
```

![GRCh38, CHM13 and twelve HPRC haplotypes through 400 bp of
HLA-A](../reference/figures/hprc-hla.png)

GRCh38, CHM13 and twelve HPRC haplotypes through 400 bp of HLA-A

## Fold small variants

A structural variant spans thousands of small bubbles, and at any width
that shows the bubbles it is off the page. Here are 51 kb of chr1 in the
464 haplotypes of the whole-genome file, banded with
`tubes = list(stat = "band")` because 464 tubes do not fit side by side.
The layout is 1,889 nodes and 113,671 pixels wide, so the first picture
shows all of it at 1.2% and the second its first 1,700 pixels, about 850
bp, at the scale of the folded map below:

![51 kb of chr1 as the graph has it, 113,671 layout pixels drawn 9
inches wide: a hairline](../reference/figures/fold-deletion-before.png)

51 kb of chr1 as the graph has it, 113,671 layout pixels drawn 9 inches
wide: a hairline

![The first 1,700 of those 113,671 layout pixels: a bubble every few
dozen bases](../reference/figures/fold-deletion-before-crop.png)

The first 1,700 of those 113,671 layout pixels: a bubble every few dozen
bases

`fold` gives the size in bp at which a variant is kept.
[@jbrowse/graph-fold](https://github.com/GMOD/graph-fold) merges every
smaller bubble into the reference, so the nodes left are the stretches
of reference between the breakpoints of the variants kept, and
haplotypes that then take the same steps share one tube, as wide as the
log of their count.

``` r

genome <- "https://jbrowse.org/demos/hprc/hprc-v2.1-mc-grch38-f8.GRCh38.walks.gz"
del <- read_gfa(genome, region = "chr1:72,298,000-72,349,000",
                fold = 1000, cluster = TRUE)
autoplot(tubemap_layout(del))
```

![The same 51 kb folded at 1 kb: eight nodes, a deletion of 45.5 kb on
306 haplotypes, an insertion of about 9.3 kb on 129 and a replacement on
one](../reference/figures/fold-deletion.png)

The same 51 kb folded at 1 kb: eight nodes, a deletion of 45.5 kb on 306
haplotypes, an insertion of about 9.3 kb on 129 and a replacement on one

- A folded graph’s nodes are as wide as they are long, at a linear scale
  that fits the window, here 49 bp to the pixel;
  `nodes = list(encoding = list(width = list(scale = list(domain = c(0, 100), range = c(0, 1)))))`
  sets another, 100 bp to the pixel
- `del$branches` has a row for each variant kept: `kind`, `inserted_bp`,
  `deleted_bp`, `ref_start`, `ref_end`, how many `haplotypes` carry it,
  in which `tracks`, and the `label` drawn, which gives its kind, size
  and carriers.
  [`geom_tubemap_branches()`](https://gmod.org/ggtubemap/reference/tubemap_layers.md)
  draws the labels, and
  [`autoplot()`](https://ggplot2.tidyverse.org/reference/autoplot.html)
  adds it
- `cluster = TRUE` draws every allele at one site that carries sequence
  of its own as one branch, at any length. The insertion here is 56
  alleles from 8.9 to 9.5 kb, and its label says so; without `cluster`
  each is a box of its own
- A branch with no box or tube of its own, such as a walk that starts
  inside the window, is named in the caption
- A tube is solid where it reads a node and pale where it only passes
  one, as the deletion’s is over the 39 kb it leaves out
- A tube stands for every haplotype that shares its route and
  orientation, not for identical ones, and the legend gives their count.
  `del$tubes` gives, for each, the least, median and most bp folded away
  in one

An inversion stays a block the walk takes in reverse. 439 haplotypes
pass these 16.6 kb of chr16 against the reference: their tube runs under
the block to its far end, turns, comes back through it, turns again and
goes on, pale on the two passes under the block and solid on the pass
back through it.
[`geom_tubemap_direction()`](https://gmod.org/ggtubemap/reference/tubemap_layers.md),
which
[`autoplot()`](https://ggplot2.tidyverse.org/reference/autoplot.html)
adds to a folded graph, points an arrowhead along each tube the way its
walk runs.

``` r

inv <- read_gfa(genome, region = "chr16:75,204,000-75,225,000", fold = 1000)
autoplot(tubemap_layout(inv))
```

![21 kb of chr16 folded at 1 kb: three nodes, and the tube of 439
haplotypes looping back through the 16.6 kb block in the middle, its
arrowheads pointing left there](../reference/figures/fold-inversion.png)

21 kb of chr16 folded at 1 kb: three nodes, and the tube of 439
haplotypes looping back through the 16.6 kb block in the middle, its
arrowheads pointing left there

Before folding, this window is 1,653 nodes and 85,576 pixels wide. Its
first 1,250 pixels are about 300 bp:

![The first 1,250 of the 85,576 layout pixels of the chr16 window before
folding](../reference/figures/fold-inversion-before-crop.png)

The first 1,250 of the 85,576 layout pixels of the chr16 window before
folding

`inv$tubes` says what that tube hides: 439 haplotypes, 8 bp to 795 bp
folded away in each. 26 of them carry a 584 bp deletion that `fold = 50`
draws.

What `fold` does not do:

- It folds a graph whose reference passes each node once, as a
  Minigraph-Cactus graph’s does. Where the reference passes a node
  twice, as in a pggb graph with a collapsed repeat, a run off the
  reference may be a copy of reference sequence, so
  [`read_gfa()`](https://gmod.org/ggtubemap/reference/read_gfa.md) warns
  with the reason and returns the graph unfolded
- Reads map to the graph’s own nodes, which the fold merged, so
  [`tubemap_layout()`](https://gmod.org/ggtubemap/reference/tubemap_layout.md)
  drops the reads given with a folded graph and warns
- A haplotype that lies wholly inside an inversion takes every step in
  reverse, as does one written against the reference. The two cannot be
  told apart: neither is reported as an inversion, and both are drawn
  reversed
- A haplotype that leaves the window through a jump the cut holds no
  steps for is drawn stopping, and the caption names a branch of kind
  `other` at the place it stops
- Variants are not nested: one inside a kept insertion makes that
  insertion another allele
- An inversion the window cuts through is labelled as continuing past
  the window, and its length is the part inside
- `fold` needs `region` and a walk file, and folds onto the file’s
  reference
