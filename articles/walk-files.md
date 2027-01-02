# From a walk file

A whole-genome pangenome is too large to load whole.
[gfa-to-tabix](https://github.com/GMOD/gfa-to-tabix) indexes it once as
a walk file, and
[`read_gfa()`](https://gmod.org/ggtubemap/reference/read_gfa.md) reads
one region at a time from it, on disk or at a URL.

- A walk file is a `.walks.gz` with a `.walks.gz.idx` directory beside
  it
- It holds the walk of every haplotype, named in
  [PanSN](https://github.com/pangenome/PanSN-spec) form,
  `sample#haplotype#contig`

These commands build one from a `.gbz` graph:

``` console
vg convert -f graph.gbz > graph.gfa
gfa-to-tabix graph.gfa --walks --refs GRCh38 -o graph
```

The commands write `graph.GRCh38.walks.gz` in walk format 8. ggtubemap
reads only format 8, so rebuild an older walk file with gfa-to-tabix 5.0
or later.

- For more on building walk files, see gfa-to-tabix’s [Haplotype
  paths](https://github.com/GMOD/gfa-to-tabix#haplotype-paths)
- For the other kind of index, see ggbandage’s [Your own
  data](https://gmod.org/ggbandage/articles/region-pangenomes.html)

The JBrowse HPRC demo hosts chr6 of the release 2.1 graph. This walk
file was built with `--sequences`, so it holds the bases of each node
and the plot prints them:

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

- Range requests fetch only the blocks that hold the region, so this cut
  takes under a second
- [`read_gfa()`](https://gmod.org/ggtubemap/reference/read_gfa.md) cuts
  the region with gfa-tabix’s presets, by the same rules as panbandage,
  the JBrowse graph plugin and sequenceTubeMap, so a region gives the
  same graph in each. `context` widens or narrows the cut
- The walk of the reference sample comes first. Name the other
  haplotypes in `haplotypes` as `sample#haplotype`. By default,
  [`read_gfa()`](https://gmod.org/ggtubemap/reference/read_gfa.md) reads
  all of them
- A haplotype with no step on the reference within the region, such as
  one that jumps across the region, has no track. A warning gives the
  places where the haplotype leaves and rejoins the reference, and the
  caption of the map names it
- `chr6` in `region` means `GRCh38#0#chr6`, the sequence of the
  reference sample
- [@gmod/gfa-tabix](https://github.com/GMOD/gfa-tabix-js) runs the cut
  in V8, and R serves each byte range it asks for
- Drawn at a base per character, the repeat is 6,200 layout pixels
  across. `xlim` shows the part between two positions on GRCh38. A log
  width,
  `nodes = list(encoding = list(width = list(scale = list(type = "log"))))`,
  fits the whole repeat but prints no bases
- The walk file for the whole genome is
  `https://jbrowse.org/demos/hprc/hprc-v2.1-mc-grch38-f8.GRCh38.walks.gz`.
  It has the same nodes and walks, without the bases

The next example draws twelve haplotypes through 400 bp of HLA-A, which
has a bubble at nearly every node:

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

## Haplotypes read as length only

Where haplotypes carry long extra sequence, such as a repeat array, a
region can be too large to read whole.
[`read_gfa()`](https://gmod.org/ggtubemap/reference/read_gfa.md) reads
as many haplotypes in full as it can and draws the rest of that sequence
as hollow marks that show only its length. `unabridged = c("HG00133#1")`
reads one.

The KIV-2 repeat of LPA is such a region: 33 kb of GRCh38 where 291 of
the 463 haplotypes carry tens of kb of their own. This cut of its last
12 kb reads none of that sequence, to show the mark, and the picture is
75 bp of it:

``` r

genome <- "https://jbrowse.org/demos/hprc/hprc-v2.1-mc-grch38-f8.GRCh38.walks.gz"
kiv2 <- read_gfa(
  genome,
  region = "chr6:160,636,000-160,647,758",
  haplotypes = c("CHM13#0", "HG00133#1", "HG00133#2", "HG00140#2"),
  unabridged = FALSE
)
kiv2_map <- tubemap_layout(kiv2)
autoplot(kiv2_map, xlim = tubemap_x(kiv2_map, c(160643030, 160643105)))
```

![75 bp of the KIV-2 region: HG00133’s two haplotypes each leave GRCh38
for a pale grey box, one that says 105 kb · length only and one that
says 100 kb · length only, over a key that reads length only: sequence
not read in 3 of 4 haplotypes besides
GRCh38](../reference/figures/length-only.png)

75 bp of the KIV-2 region: HG00133’s two haplotypes each leave GRCh38
for a pale grey box, one that says 105 kb · length only and one that
says 100 kb · length only, over a key that reads length only: sequence
not read in 3 of 4 haplotypes besides GRCh38

- A hollow box is pale grey with a solid grey edge, and says its length
  where it is wide enough, such as “105 kb · length only”. It is as wide
  as those words, not to scale
- The key reads “length only: sequence not read”, over how many of the
  cut’s haplotypes have such a box
- `unabridged = "auto"`, the default, reads as many haplotypes in full
  as fit the size a browser draws, the smallest first. In this region it
  reads all four, and the map has no hollow box and no key for one
- `unabridged = c("HG002", "HG00097#1")` reads those of a sample or a
  haplotype for certain, then as many of the others as fit. `TRUE` reads
  every haplotype for certain, which can be slow, and `FALSE` reads none
- `unabridged = list(only = "HG00133#1")` reads the haplotypes it names
  for certain and no others. Here it reads HG00133#1’s 105 kb and leaves
  the hollow boxes of the other two, and the key says 2 of 4 haplotypes
  besides GRCh38
- A message lists the haplotypes `"auto"` or a vector of names left
  length only, and the graph’s `abridged` holds them, each with a
  `status`. `FALSE` and `list(only = )` ask for length only, so they
  print no message
- A haplotype read for certain that is too large to read, or whose
  sequence could not be read, is an error. So is a name that matches no
  haplotype of the cut, such as a misspelt sample
- With `fold`, there is no hollow box. The fold goes by length and not
  by sequence, so it joins a stretch not read with what other haplotypes
  have at its place, and counts the haplotype as it would if the stretch
  were read. The caption says so

## Fold small variants

A structural variant spans thousands of small bubbles. At a width that
shows the bubbles, the variant runs off the page. The pictures below
show 51 kb of chr1 in the 464 haplotypes of the whole-genome file. The
tubes are banded with `tubes = list(stat = "band")`, because 464 tubes
do not fit side by side.

The layout has 1,889 nodes and is 91,096 pixels wide. The first picture
shows all of it at 1.5%. The second shows its first 1,700 pixels, about
930 bp, at the scale of the folded map below:

![51 kb of chr1 as the graph has it, 91,096 layout pixels drawn 9 inches
wide: a hairline](../reference/figures/fold-deletion-before.png)

51 kb of chr1 as the graph has it, 91,096 layout pixels drawn 9 inches
wide: a hairline

![The first 1,700 of those 91,096 layout pixels: a bubble every few
dozen bases](../reference/figures/fold-deletion-before-crop.png)

The first 1,700 of those 91,096 layout pixels: a bubble every few dozen
bases

`fold` sets the size in bp at which a variant is kept.

- [@jbrowse/graph-fold](https://github.com/GMOD/graph-fold) merges every
  smaller bubble into the reference
- The nodes left are the stretches of reference between the breakpoints
  of the kept variants
- Haplotypes that then take the same steps share one tube, and the width
  of the tube is the log of their count

``` r

genome <- "https://jbrowse.org/demos/hprc/hprc-v2.1-mc-grch38-f8.GRCh38.walks.gz"
del <- read_gfa(genome, region = "chr1:72,298,000-72,349,000",
                fold = 1000, cluster = TRUE)
autoplot(tubemap_layout(del))
```

![The same 51 kb folded at 1 kb: nine nodes, 306 haplotypes skip 45.5
kb, 46 skip 8.7 kb that starts before the window, 129 add about 9.3 kb
and a replacement on one](../reference/figures/fold-deletion.png)

The same 51 kb folded at 1 kb: nine nodes, 306 haplotypes skip 45.5 kb,
46 skip 8.7 kb that starts before the window, 129 add about 9.3 kb and a
replacement on one

- In a folded graph, each node is drawn as wide as it is long, on a
  linear scale that fits the window, here 49 bp to the pixel. To draw
  100 bp to the pixel, pass
  `nodes = list(encoding = list(width = list(scale = list(domain = c(0, 100), range = c(0, 1)))))`

- `del$branches` has a row for each kept variant. Its columns are
  `kind`, `inserted_bp`, `deleted_bp`, `ref_start`, `ref_end`,
  `haplotypes` (how many have the variant), `tracks` (which tracks they
  are) and `label`. The label is the text drawn on the map, and it gives
  the kind, the size and the haplotypes with the variant.
  [`geom_tubemap_branches()`](https://gmod.org/ggtubemap/reference/tubemap_layers.md)
  draws the labels, and
  [`autoplot()`](https://ggplot2.tidyverse.org/reference/autoplot.html)
  adds that layer

- Variants of one kind and like size whose breakpoints are within 50 bp
  share one label on the map, with a line to each. The label gives their
  range of sizes, how many there are and every haplotype with one of
  them. In `del$branches` each still has its own row, and `group` and
  `group_label` say which label it is under. To label each variant
  instead, run `del$branches$group <- seq_len(nrow(del$branches))`
  before
  [`tubemap_layout()`](https://gmod.org/ggtubemap/reference/tubemap_layout.md)

- With `cluster = TRUE`, every allele at one site that has non-reference
  sequence is drawn as one branch, whatever its length. The added
  sequence here is 56 alleles from 8.9 to 9.5 kb, and its label gives
  that count and range. Without `cluster`, each allele is a separate box

- A variant across the edge of the window has its whole size, and its
  label says that it continues past the window, as the 8.7 kb that 46
  haplotypes skip does. An inversion with one end in the window is a
  `strand switch` there, with no size. One with both ends outside has no
  label, and neither does a skip of all of it, so read a region wider
  than the variant

- The caption gives the size under which variants were folded, since the
  same region at another `fold` shows other variants

- It also names the branches that are not drawn as a separate box or
  tube, such as a walk that starts inside the window. Past six, it names
  the five that the most haplotypes have and counts the rest;
  `del$branches` lists all

- A tube is solid over a node its haplotypes include, and pale over a
  node they pass without including. The tube of the skip is pale over
  the 39 kb that it leaves out

- Each tube stands for every haplotype that shares its route and
  orientation. These haplotypes are not necessarily identical, and the
  legend gives their count. For each tube, `del$tubes` gives the least,
  median and most bp folded away in one haplotype

- A window can have many tubes of one haplotype each.
  `min_haplotypes = 3` draws the tubes of three haplotypes or more, and
  the caption says how many haplotypes and variants those have. A
  variant’s label still counts every haplotype that has it, so it can
  say 196 haplotypes beside a tube of 188. A variant that several
  haplotypes have is left out where each of their tubes is too small

After folding, an inversion is a block that the walk takes in reverse.
In these 16.6 kb of chr16, 439 haplotypes pass the block against the
reference. Their tube runs under the block to its far end, turns, comes
back through the block, turns again and goes on. The tube is pale on the
two passes under the block and solid on the pass back through it.
[`geom_tubemap_direction()`](https://gmod.org/ggtubemap/reference/tubemap_layers.md)
draws arrowheads where a tube reads a node, in the direction its walk
runs, and
[`autoplot()`](https://ggplot2.tidyverse.org/reference/autoplot.html)
adds this layer to a folded graph.

pantubemap draws the pale stretches solid. ggtubemap fades them because
a printed figure has no hover to say which part of a tube holds
sequence. Pass `veil = 0` to
[`autoplot()`](https://ggplot2.tidyverse.org/reference/autoplot.html)
for solid tubes.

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

Before folding, this window has 1,653 nodes and is 73,381 pixels wide.
Its first 1,250 pixels cover about 350 bp:

![The first 1,250 of the 73,381 layout pixels of the chr16 window before
folding](../reference/figures/fold-inversion-before-crop.png)

The first 1,250 of the 73,381 layout pixels of the chr16 window before
folding

`inv$tubes` shows that the tube holds 439 haplotypes, with 8 bp to 795
bp folded away in each. Of these, 26 skip 584 bp, which the map draws
with `fold = 50`.

### A few haplotypes

Folded with all 464 haplotypes, the map groups them into tubes as wide
as the log of their count. Name a few with `haplotypes` instead, and
each gets a tube of its own at one width, so the map reads as a handful
of routes. Here GRCh38 and CHM13 run the chr16 block forward, and
HG00097#1 runs it backwards:

``` r

inv <- read_gfa(genome, region = "chr16:75,204,000-75,225,000", fold = 1000,
                haplotypes = c("CHM13#0", "HG00097#1"))
autoplot(tubemap_layout(inv)) +
  scale_fill_tubemap(name = NULL, labels = c(CHM13 = "CHM13: forward",
                                             "HG00097#1" = "HG00097#1: inverted"))
```

![GRCh38 and CHM13 run the 16.6 kb block forward; HG00097#1 loops back
through it, its arrowheads pointing
left](../reference/figures/inversion-haplotypes.png)

GRCh38 and CHM13 run the 16.6 kb block forward; HG00097#1 loops back
through it, its arrowheads pointing left

The same view shows copy number. GRCh38 has two copies of C4, each in a
32.7 kb RCCX module, and the C4B copy carries a 6.4 kb HERV in an
intron:

- HG01081#1 has a third copy, and takes a 32.7 kb detour
- HG00146#2 has one copy, and skips 32.7 kb
- HG00133#1 has both copies, and skips the 6.4 kb of the HERV in C4B

``` r

c4 <- read_gfa(genome, region = "chr6:31,970,000-32,050,000", fold = 1000,
               haplotypes = c("HG01081#1", "HG00146#2", "HG00133#1"))
autoplot(tubemap_layout(c4)) +
  scale_fill_tubemap(name = NULL, labels = c(GRCh38 = "GRCh38: two copies of C4",
                                             "HG01081#1" = "HG01081#1: three copies",
                                             "HG00146#2" = "HG00146#2: one copy",
                                             "HG00133#1" = "HG00133#1: C4B without the HERV"))
```

![C4 in four haplotypes: HG01081#1 takes a 32.7 kb detour for a third
copy, HG00146#2 skips 32.7 kb for one copy, and HG00133#1 skips the 6.4
kb HERV](../reference/figures/c4.png)

C4 in four haplotypes: HG01081#1 takes a 32.7 kb detour for a third
copy, HG00146#2 skips 32.7 kb for one copy, and HG00133#1 skips the 6.4
kb HERV

### Many haplotypes at a locus with many copies

Folding leaves some regions with too many tubes to tell apart. The
amylase genes are copied in blocks that haplotypes repeat, skip and turn
around, so 250 kb of chr1 still has 104 tubes at `fold = 5000`:

``` r

genes <- "https://jbrowse.org/demos/haplotubemap/grch38-refseq-genes.bed.gz"
amy <- read_gfa(genome, region = "chr1:103,550,000-103,800,000", fold = 5000,
                cluster = TRUE, unabridged = TRUE)
autoplot(tubemap_layout(amy, genes = genes))
```

![The amylase region in 463 haplotypes folded at 5 kb: 104 tubes loop
over each other under about 40 lines of
labels](../reference/figures/amylase-all.png)

The amylase region in 463 haplotypes folded at 5 kb: 104 tubes loop over
each other under about 40 lines of labels

With `min_haplotypes = 10`, the map draws the reference and the eight
tubes of ten haplotypes or more:

``` r

amy <- read_gfa(genome, region = "chr1:103,550,000-103,800,000", fold = 5000,
                cluster = TRUE, unabridged = TRUE, min_haplotypes = 10)
autoplot(tubemap_layout(amy, genes = genes))
```

![The same region with the tubes of ten haplotypes or more: the largest,
of 132 haplotypes, runs along the top, skips the 94.2 kb with AMY1A and
AMY1B, and turns back to repeat 17.5
kb](../reference/figures/amylase.png)

The same region with the tubes of ten haplotypes or more: the largest,
of 132 haplotypes, runs along the top, skips the 94.2 kb with AMY1A and
AMY1B, and turns back to repeat 17.5 kb

- Those tubes have 306 of the 463 haplotypes and 9 of the 73 variants.
  The caption gives both counts, so keep it with the figure
- A skip is not a count of gene copies. Of the haplotypes that span the
  94.2 kb with AMY1A and AMY1B, 373 of 452 skip it, and about 70% of
  those add a stretch of more than 50 kb elsewhere in the region. The
  map does not say whether that sequence has a copy of a gene
- `unabridged = TRUE` reads the sequence of every haplotype. By default
  132 of these haplotypes have stretches that are not read, and the map
  has the same tubes and counts

### A megabase or more

A larger window needs a larger `fold`. These 1.7 Mb of *Arabidopsis*
chr4, from a graph of 27 assemblies, are folded at 50 kb, and what is
left is one inversion of 1.2 Mb:

``` r

arabidopsis <- "https://jbrowse.org/demos/arabidopsis_pangenome/arabidopsis-tair10-mc.TAIR10.walks.gz"
knob <- read_gfa(arabidopsis, region = "Chr4:1,300,000-3,000,000", fold = 50000,
                 haplotypes = c("KBS-Mac-74#1", "Elh-2#1", "Nyl-7#1"))
autoplot(tubemap_layout(knob)) +
  scale_fill_tubemap(name = NULL, labels = c(TAIR10 = "TAIR10 (Col-0)",
                                             "KBS-Mac-74" = "KBS-Mac-74: as Col-0",
                                             "Elh-2" = "Elh-2: other way",
                                             "Nyl-7" = "Nyl-7: other way"))
```

![TAIR10 and KBS-Mac-74 run straight through 1.7 Mb of chr4, and Elh-2
and Nyl-7 loop back through the 1.2 Mb block in the
middle](../reference/figures/inversion-megabase.png)

TAIR10 and KBS-Mac-74 run straight through 1.7 Mb of chr4, and Elh-2 and
Nyl-7 loop back through the 1.2 Mb block in the middle

- The label says what a haplotype does against the reference, not which
  order is older. Here the reference has the newer one: Col-0 carries
  the inversion that made the knob hk4S, and Elh-2 and Nyl-7 have the
  older order ([Fransz et
  al. 2016](https://pmc.ncbi.nlm.nih.gov/articles/PMC5113708))
- Name a few haplotypes. The time a cut takes grows with its length
  times the haplotypes in it, whatever the `fold`, as the walks are read
  before they are folded
- Not every graph holds a large inversion as one. Where the graph’s
  builder did not align the inverted sequence, the walks are drawn in
  pieces that end at its breakpoints, with no label

### Genes in the region

A walk-file region has the reference’s coordinates, so a gene file for
the reference lines up with it. Give one to
[`tubemap_layout()`](https://gmod.org/ggtubemap/reference/tubemap_layout.md)
as `genes`, a GFF3, GTF or BED file or a data frame, and the map draws
the genes under the reference and names the genes each branch hits:

``` r

genes <- "https://jbrowse.org/demos/haplotubemap/grch38-refseq-genes.bed.gz"
autoplot(tubemap_layout(c4, genes = genes))
```

![The C4 map over a lane with C4A, C4B and their neighbours: the 32.7 kb
added is in an intron of C4A, the 32.7 kb skip takes part of C4A and
C4B, and the 6.4 kb skip is in an intron of
C4B](../reference/figures/c4-genes.png)

The C4 map over a lane with C4A, C4B and their neighbours: the 32.7 kb
added is in an intron of C4A, the 32.7 kb skip takes part of C4A and
C4B, and the 6.4 kb skip is in an intron of C4B

The labels now say that the extra copy starts in an intron of C4A, that
the 32.7 kb skip runs from C4A into C4B, and that the 6.4 kb skip is in
an intron of C4B, where the HERV is.
[Genes](https://gmod.org/ggtubemap/articles/plotting.html#genes) in the
Plotting article lists the file formats and how a bgzipped, indexed file
is read for the region alone.

The same lane shows a gene that a haplotype skips whole. HG01258#2 skips
the 70.3 kb that hold RHD, the gene of the Rh blood group’s D antigen:

``` r

rhd <- read_gfa(genome, region = "chr1:25,240,000-25,360,000", fold = 5000,
                haplotypes = c("CHM13#0", "HG01258#2"))
autoplot(tubemap_layout(rhd, genes = genes))
```

![GRCh38 and CHM13 run through the block that holds RHD, and HG01258#2
skips it under the label skips 70.3 kb, 1 haplotype: in an intron of
RSRP1 · skips RHD](../reference/figures/rhd.png)

GRCh38 and CHM13 run through the block that holds RHD, and HG01258#2
skips it under the label skips 70.3 kb, 1 haplotype: in an intron of
RSRP1 · skips RHD

Limitations of `fold`:

- `fold` needs a graph in which the reference passes each node once, as
  in a Minigraph-Cactus graph. In a pggb graph with a collapsed repeat,
  the reference can pass a node twice, so a run off the reference may be
  a copy of reference sequence. On such a graph,
  [`read_gfa()`](https://gmod.org/ggtubemap/reference/read_gfa.md) warns
  with the reason and returns the graph unfolded
- Reads map to the nodes of the unfolded graph, which folding merges, so
  [`tubemap_layout()`](https://gmod.org/ggtubemap/reference/tubemap_layout.md)
  warns and drops the reads given with a folded graph
- A haplotype that lies wholly inside an inversion takes every step in
  reverse, and so does a haplotype written against the reference. The
  two cases cannot be told apart, so neither is reported as an
  inversion, and both are drawn reversed
- A haplotype can leave the window through a jump that has no steps in
  the cut. That haplotype is drawn as stopping, and the caption names a
  branch of kind `other` at the place it stops
- Variants are not nested. Added sequence with a variant inside it is
  drawn as another allele of it
- When an edge of the window falls inside an inversion, the label marks
  the inversion as continuing past the window and gives the length of
  the part inside
- `fold` needs `region` and a walk file.
  [`read_gfa()`](https://gmod.org/ggtubemap/reference/read_gfa.md) folds
  onto the reference of the walk file
