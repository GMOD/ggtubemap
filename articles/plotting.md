# Plotting

These examples build on
[Usage](https://github.com/GMOD/ggtubemap#usage), and the ones that cut
a walk file reuse `walks` and `str` from [From a walk
file](https://gmod.org/ggtubemap/articles/walk-files.md).

## Colour by anything

Each row of a layout’s `$shapes` has these columns from its track:

- `name`, `part`, `strand`, `mapping_quality`, `sample_name`,
  `read_group` and `frequency` on every row
- `share` on a band
- `read` and `follows` on a read: its place among the reads given, and
  the one haplotype whose path takes every node and edge of the read
- `allele` on a folded graph. It lists the variants on the path of the
  track, such as `deletion 45.5 kb`

Map any of these columns, or a column you add. With one panel per
sample, each panel shows the genotype of that sample. At the chr1
deletion from [From a walk
file](https://gmod.org/ggtubemap/articles/walk-files.html#fold-small-variants),
both haplotypes of HG00099 have the 45.5 kb deletion, one haplotype of
HG002 has it, and neither haplotype of HG00290 has it:

``` r

genome <- "https://jbrowse.org/demos/hprc/hprc-v2.1-mc-grch38-f8.GRCh38.walks.gz"
samples <- c("HG00099", "HG002", "HG00290")
genotypes <- tubemap_layout(
  read_gfa(genome, region = "chr1:72,298,000-72,349,000", fold = 1000, cluster = TRUE,
           haplotypes = paste0(rep(samples, each = 2), "#", 1:2)),
  facet = "sample"
)
allele <- genotypes$shapes$allele
genotypes$shapes$carries <- ifelse(allele == "GRCh38", "GRCh38",
                                   ifelse(startsWith(allele, "deletion"), "the deletion", "no deletion"))
autoplot(genotypes, tubes = aes(fill = carries)) +
  scale_fill_manual(values = c(GRCh38 = "black", "the deletion" = "#dc2626",
                               "no deletion" = "#60a5fa"), name = NULL)
```

![Three samples at the chr1 deletion, a panel each: HG00099’s two
haplotypes both skip the 45.5 kb, one of HG002’s does, and neither of
HG00290’s](../reference/figures/deletion-genotypes.png)

Three samples at the chr1 deletion, a panel each: HG00099’s two
haplotypes both skip the 45.5 kb, one of HG002’s does, and neither of
HG00290’s

Pass mappings in the `tubes` and `reads` arguments of
[`autoplot()`](https://ggplot2.tidyverse.org/reference/autoplot.html). A
tube layer added to the plot would be drawn over the nodes. A `fill`
mapped on the reads alone, such as
`reads = aes(fill = mapping_quality)`, uses the fill scale, and the
tubes are drawn in their default colours.

## Reads

Reads come with the graph in sequenceTubeMap’s extracted format, as in
the `hla-a` and `hprc-chrM` examples.
[`autoplot()`](https://ggplot2.tidyverse.org/reference/autoplot.html)
colours forward reads red and reverse reads blue, as the JBrowse
alignments track does. It fades reads by mapping quality and marks their
substitutions, deletions and insertions. Set `xlim` and `ylim`, in
layout pixels, to zoom in;
[`tubemap_x()`](https://gmod.org/ggtubemap/reference/tubemap_x.md) gives
the pixels of a position, as [Ruler and positions](#ruler-and-positions)
shows.

`hla-a` is 171 bp at the end of HLA-A exon 3, cut from the HPRC chr6
walk file with GRCh38, CHM13 and HG00408#1. Its reads are NA12878’s,
from the 1000 Genomes 30x data, mapped by vg giraffe to the graph of the
whole gene with all 464 haplotypes; `tools/hla-a-example.R`, in the
package’s repository, builds it.

A read’s `follows` is the one haplotype whose path takes every node of
the read and every edge between them, in either direction. It is one
among the haplotypes laid out, here three of the 464, and it does not
look at the read’s mismatches. Fill the reads by it, and they share the
tubes’ scale,
[`scale_fill_tubemap()`](https://gmod.org/ggtubemap/reference/scale_fill_tubemap.md),
which gives each read the colour of the haplotype it follows, and grey
to one that several haplotypes, or none, take:

``` r

hla <- tubemap_layout(tubemap_example("hla-a"))
autoplot(hla, reads = aes(fill = follows), xlim = tubemap_x(hla, c(29943400, 29943500)))
```

![NA12878’s reads over HLA-A exon 3, coloured by the haplotype they
follow: of the 79 reads, 26 follow CHM13 and 27 follow HG00408#1, the
rest in grey lie on nodes they share, and none follows
GRCh38](../reference/figures/hla-a.png)

NA12878’s reads over HLA-A exon 3, coloured by the haplotype they
follow: of the 79 reads, 26 follow CHM13 and 27 follow HG00408#1, the
rest in grey lie on nodes they share, and none follows GRCh38

Of the 79 reads, none follows GRCh38: 26 follow CHM13, 27 follow
HG00408#1, and the other 26 lie on nodes more than one haplotype shares.
To colour reads by any other value of your own, one per read in the
graph’s `reads`, index it by `read`, as
`hla$shapes$value <- values[hla$shapes$read]`.

`hla-a-grch38` is the same reads mapped to GRCh38 alone. Over the same
100 bp, 60 of the reads carry 358 mismatches between them, at the same
columns read after read, where on the graph 3 reads carry one each:

``` r

grch38 <- tubemap_layout(tubemap_example("hla-a-grch38"))
autoplot(grch38, xlim = tubemap_x(grch38, c(29943400, 29943500)))
```

![The same NA12878 reads mapped to GRCh38 alone: nearly every read
carries the same substitutions, column after
column](../reference/figures/hla-a-grch38.png)

The same NA12878 reads mapped to GRCh38 alone: nearly every read carries
the same substitutions, column after column

## Ruler and positions

[`autoplot()`](https://ggplot2.tidyverse.org/reference/autoplot.html)
draws a ruler along the top, in the coordinates of the first track that
has an `index_of_first_base`.
[`read_gfa()`](https://gmod.org/ggtubemap/reference/read_gfa.md) gives
every track an `index_of_first_base`:

- For a walk, it is the start of the walk
- For a path named `name[start-end]` or `name:start-end`, it comes from
  the start in the name
- For any other path, it is 0

To draw the ruler on a custom plot, add `scale_x_tubemap(tm)`.
[`tubemap_x()`](https://gmod.org/ggtubemap/reference/tubemap_x.md)
converts positions on the ruler’s track to layout x coordinates. This
example uses it to mark a region:

``` r

micb <- tubemap_layout(tubemap_example("micb-kir3dl1"), nodes = list(encoding = list(width = list(scale = list(type = "log")))))
autoplot(micb) +
  annotate("rect", xmin = tubemap_x(micb, 31500700), xmax = tubemap_x(micb, 31500800),
           ymin = -Inf, ymax = Inf, fill = "gold", alpha = 0.3)
```

## Genes

Set `genes` in
[`tubemap_layout()`](https://gmod.org/ggtubemap/reference/tubemap_layout.md)
to a BED file of genes on the reference to draw them in a lane under the
map. On a folded graph, the label of each branch also says what the
branch does to the genes. Here GRCh38 and HG002#1 carry GSTM1, and
CHM13, like most haplotypes, skips the 18.4 kb that hold it.
`scale_fill_tubemap(labels = )` names each haplotype by what it carries:

``` r

genome <- "https://jbrowse.org/demos/hprc/hprc-v2.1-mc-grch38-f8.GRCh38.walks.gz"
genes <- "https://jbrowse.org/demos/haplotubemap/grch38-refseq-genes.bed.gz"
gstm <- tubemap_layout(
  read_gfa(genome, region = "chr1:109,670,000-109,715,000", fold = 1000,
           haplotypes = c("CHM13#0", "HG002#1")),
  genes = genes
)
autoplot(gstm) +
  scale_fill_tubemap(name = NULL, labels = c(GRCh38 = "GRCh38: has GSTM1",
                                             "HG002#1" = "HG002#1: has GSTM1",
                                             CHM13 = "CHM13: lacks GSTM1"))
```

![GRCh38 and HG002#1 run through the block that holds GSTM1, and CHM13
skips it: the deletion’s label reads cuts GSTM2 · deletes
GSTM1](../reference/figures/genes.png)

GRCh38 and HG002#1 run through the block that holds GSTM1, and CHM13
skips it: the deletion’s label reads cuts GSTM2 · deletes GSTM1

- **Files:** BED, plain or gzipped, read whole. The blocks of a BED12
  row are the exons of the gene, and the transcripts of a gene draw as
  one gene.
- **Data frames** with `name`, `start` and `end` work too.
- **Labels:** `deletes` or `inverts` a gene the branch holds whole,
  `cuts` or `breaks` one it ends inside, and `in an intron of` or
  `in an exon of` one that holds the branch.
- **Strand:** the arrowhead at the end of a gene is its strand on the
  reference. GSTM5 runs past the right edge of the map, so an arrow
  beside its name gives its strand.
- **Custom plots:**
  [`geom_tubemap_genes()`](https://gmod.org/ggtubemap/reference/tubemap_layers.md)
  is the layer, and `gstm$genes` and `gstm$exons` hold where each gene
  and exon is drawn.

The file here is the one pantubemap uses: the NCBI RefSeq protein-coding
genes and named lncRNAs of GRCh38.

## Facets

Set `facet` to `sample_name`, `read_group` or the PanSN `sample` to
stack one panel per value, with the same x in every panel. On a folded
graph, `facet = "sample"` draws a separate track for each haplotype, as
in the genotypes example above.

The reads of `hprc-chrM` are simulated from the haplotypes of three HPRC
samples, HG00438, HG00735 and HG02886. Keep GRCh38 and those three
haplotypes, draw a panel per sample, and colour each read by the
haplotype it [follows](#reads):

``` r

chrm <- tubemap_example("hprc-chrM")
haplotype_names <- vapply(chrm$tracks, `[[`, "", "name")
chrm$tracks <- chrm$tracks[haplotype_names == "GRCh38#0#chrM" |
                             grepl("^(HG00438|HG00735|HG02886)#", haplotype_names)]
tm <- tubemap_layout(chrm, nodes = list(encoding = list(width = list(scale = list(type = "log")))),
                     facet = "sample_name")
autoplot(tm, reads = aes(fill = follows), mismatches = FALSE)
```

![Reads simulated from three samples’ mitochondrial haplotypes, a panel
per sample, each read coloured by the haplotype it follows: every read
that follows one haplotype follows its own
sample’s](../reference/figures/hprc-chrM-facets.png)

Reads simulated from three samples’ mitochondrial haplotypes, a panel
per sample, each read coloured by the haplotype it follows: every read
that follows one haplotype follows its own sample’s

Each panel’s reads take its own sample’s colour. 51 of the 79 reads
follow one haplotype, and each of them follows its own sample’s. The
other 28 lie on alleles that more than one of the four haplotypes share.

## With ggbandage

[ggbandage](https://github.com/GMOD/ggbandage) reads the same walk file
for its Bandage-style layouts, and patchwork stacks a ggbandage plot
over a tube map:

``` r

library(patchwork)
cut <- tempfile(fileext = ".gfa")
writeLines(
  ggbandage::bandage_gfa(walks, "chr6:160,653,940-160,654,130",
                         haplotypes = c("CHM13#0", "HG00097#1", "HG00099#1", "HG00133#2", "HG00140#1"),
                         context = 0),
  cut
)
g <- ggbandage::bandage_layout(cut, walks = "HG00133#2#CM090065.1", width = 600)
tm <- tubemap_layout(str, nodes = list(encoding = list(width = list(scale = list(type = "log")))))
autoplot(tm, xlim = tubemap_x(tm, c(160653940, 160654130))) / autoplot(g)
```

![The tandem repeat as a tube map over ggbandage’s force-directed layout
of the same cut, HG00133#2
lifted](../reference/figures/with-ggbandage.png)

The tandem repeat as a tube map over ggbandage’s force-directed layout
of the same cut, HG00133#2 lifted

## Custom plots

[`autoplot()`](https://ggplot2.tidyverse.org/reference/autoplot.html)
builds its plot from these layers on `ggplot(tm)`, and each layer draws
from the plot’s layout, or from a layout given as `data`:

``` r

ggplot(tm) +
  geom_tubemap_tubes() +
  geom_tubemap_reads() +
  geom_tubemap_nodes() +
  geom_tubemap_sequence() +
  geom_tubemap_mismatches() +
  geom_tubemap_branches() +
  geom_tubemap_genes() +
  coord_tubemap(tm) +
  theme_tubemap()
```

An ordinary ggplot2 layer on `ggplot(tm)` draws from the layout’s
`shapes`, as `geom_polygon(aes(x, y, group = group, fill = haplotype))`
does.

[`coord_tubemap()`](https://gmod.org/ggtubemap/reference/coord_tubemap.md)
reverses the y scale and fixes the aspect ratio at 1, because y in the
layout increases downward and the curves are drawn for square pixels.

## Output size

Text and node outlines are sized in layout pixels and scale with the
plot, so a map looks the same at any size. The text layers leave out
sequence that would print smaller than 1.5 pt, as sequenceTubeMap hides
sequence when zoomed out.

[`tubemap_size()`](https://gmod.org/ggtubemap/reference/tubemap_size.md)
gives the width and height in inches at which the map prints at a chosen
number of pixels per inch. At the default of 96 pixels per inch, the
printed map matches sequenceTubeMap at 100%:

``` r

size <- tubemap_size(tm, legend = 0.5)
ggsave("tubemap.pdf", autoplot(tm), width = size[["width"]],
       height = size[["height"]], device = cairo_pdf)
```

## Writing a part in R

In R, a part of the spec is a named
[`list()`](https://rdrr.io/r/base/list.html) with the same nesting as
the spec. The spec’s
`{ "encoding": { "width": { "scale": { "type": "log" } } } }` is
`list(encoding = list(width = list(scale = list(type = "log"))))`. The
layout reads every key in this example:

``` r

tubemap_layout(
  tubemap_example("brca1"),
  transform = c("merge", "unstrand"),
  nodes = list(encoding = list(width = list(scale = list(type = "log")))),
  tubes = list(
    stat = "band",
    encoding = list(strokeWidth = list(field = "frequency", scale = list(type = "linear")))
  ),
  reads = list(
    show = TRUE,
    stat = "band",
    filter = list(list(field = "mapping_quality", gte = 20))
  ),
  facet = "sample_name"
)
```

- `transform` takes a character vector of step names, or a list of steps
  in the spec’s form, such as `list(list(type = "merge"))`. Folding is
  not a `transform` step: `read_gfa(fold = )` folds the graph as it
  reads it
- `facet` takes the field name alone, or `list(field = )`
- `reads$filter` takes one predicate alone or a list of them
- `reads$data` holds the reads, in sequenceTubeMap’s extracted format.
  By default it holds the reads given with the graph. The layout
  receives the reads separately from the spec
- [`tubemap_layout()`](https://gmod.org/ggtubemap/reference/tubemap_layout.md)
  stops on a key the part does not have, and the error lists the keys
  the part takes, such as
  `` `reads` has no `colour`; it takes `data`, `show`, `stat`, `filter` ``.
  It also stops on a value that its key does not take
- The layout reads JSON, in which a vector of length one is sent as a
  single value, not as an array. Where the grammar needs an array of one
  value, write `list(x)` or `I(x)`
- Two defaults differ from the grammar’s, so that the map looks as
  sequenceTubeMap draws it. `transform` is `"merge"`, and nodes are
  drawn at a base per character, `identity`. On a folded graph, the
  layout merges nothing and draws nodes on the linear scale that spans
  the reference across about 1,100 pixels

[`tubemap_layout()`](https://gmod.org/ggtubemap/reference/tubemap_layout.md)
returns the spec it laid out as `$spec`. The [spec
reference](https://github.com/GMOD/tubemap-core/blob/main/docs/spec.md)
of tubemap-core lists every key of every part, with the values it takes
and its default.
