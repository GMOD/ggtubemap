# Plotting

These examples build on
[Usage](https://github.com/GMOD/ggtubemap#usage), and the ones that cut
a walk file reuse `walks` and `str` from [From a walk
file](https://gmod.org/ggtubemap/articles/walk-files.md).

## Colour by anything

Each row of a layout’s `$shapes` has these columns from its track:

- `name`, `part`, `strand`, `mapping_quality`, `sample_name`,
  `read_group` and `count` on every row
- `share` on a band
- `read` and `follows` on a read: its place among the reads given, and
  the one haplotype whose path takes every node and edge of the read
- `allele` on a folded graph. It lists the variants on the path of the
  track, such as `skips 45.5 kb`

Map any of these columns, or a column you add. With one panel per
sample, each panel shows the genotype of that sample. At the chr1 skip
from [From a walk
file](https://gmod.org/ggtubemap/articles/walk-files.html#fold-small-variants),
both haplotypes of HG00099 skip the 45.5 kb, one haplotype of HG002
does, and neither haplotype of HG00290 has it:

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
                                   ifelse(startsWith(allele, "skips"), "skips 45.5 kb", "reads it"))
autoplot(genotypes, tubes = aes(fill = carries)) +
  scale_fill_manual(values = c(GRCh38 = "black", "skips 45.5 kb" = "#dc2626",
                               "reads it" = "#60a5fa"), name = NULL,
                    guide = guide_legend(order = 1))
```

![Three samples at the chr1 skip, a panel each: HG00099’s two haplotypes
both skip the 45.5 kb, one of HG002’s does, and neither of
HG00290’s](../reference/figures/deletion-genotypes.png)

Three samples at the chr1 skip, a panel each: HG00099’s two haplotypes
both skip the 45.5 kb, one of HG002’s does, and neither of HG00290’s

Pass mappings in the `tubes` and `reads` arguments of
[`autoplot()`](https://ggplot2.tidyverse.org/reference/autoplot.html). A
tube layer added to the plot would be drawn over the nodes. A `fill`
mapped on the reads alone, such as
`reads = aes(fill = mapping_quality)`, uses the fill scale, and the
tubes are drawn in their default colours.

Tubes are stacked in the order of the layout’s `shapes` rows, so
reordering them raises a tube over the rest, such as one haplotype in
colour over the others in grey:

``` r

focus <- "HG002#1"
tm$shapes <- tm$shapes[order(tm$shapes$haplotype %in% focus), ]
autoplot(tm, tubes = aes(fill = haplotype %in% focus)) +
  scale_fill_manual(values = c("grey80", "#D55E00"), guide = "none")
```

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
to a gene file for the reference, and the map draws the genes in a lane
under it. Here is a 45 kb region of chr1 from the HPRC graph, first
without genes:

``` r

genome <- "https://jbrowse.org/demos/hprc/hprc-v2.1-mc-grch38-f8.GRCh38.walks.gz"
gstm <- read_gfa(genome, region = "chr1:109,670,000-109,715,000", fold = 1000,
                 haplotypes = c("CHM13#0", "HG002#1"))
key <- scale_fill_tubemap(name = NULL, labels = c(GRCh38 = "GRCh38: has GSTM1",
                                                      "HG002#1" = "HG002#1: has GSTM1",
                                                      CHM13 = "CHM13: skips GSTM1"))
autoplot(tubemap_layout(gstm)) + key
```

![CHM13 skips 18.4 kb that GRCh38 and HG002#1 run through, under the
label skips 18.4 kb, 1
haplotype](../reference/figures/genes-without.png)

CHM13 skips 18.4 kb that GRCh38 and HG002#1 run through, under the label
skips 18.4 kb, 1 haplotype

The map shows that CHM13 skips 18.4 kb. With a gene file, it also shows
that the skipped block holds GSTM1:

``` r

genes <- "https://jbrowse.org/demos/haplotubemap/grch38-refseq-genes.bed.gz"
autoplot(tubemap_layout(gstm, genes = genes)) + key
```

![The same map over a lane with GSTM2, GSTM1 and GSTM5: the skip’s label
now reads skips part of GSTM2 · skips
GSTM1](../reference/figures/genes.png)

The same map over a lane with GSTM2, GSTM1 and GSTM5: the skip’s label
now reads skips part of GSTM2 · skips GSTM1

Genes add two things to a map:

- **A lane under the map.** Each gene is a line along the reference with
  a gold box on each exon and its name above, as pantubemap draws it.
  The line is pale where it crosses the space between two nodes, which
  holds none of the gene, so only an intron reads as a solid line
  between boxes. The arrowhead at the 3’ end points the way the gene
  reads there. GSTM5 runs past the right edge of this map, so a dotted
  stub says it goes on and an arrow beside its name gives the strand.
  The legend names the marks the map has: the pale line is a “spacer (0
  bp)” and a stub “rest not shown”. `+ guides(gene_mark = "none")`
  removes that row, and `+ guides(tube_mark = "none")` the one for pale
  tubes, “no sequence here”: a tube is pale where it passes a node
  without reading it, as over a skip or on its way round an inversion
- **A line for each pass.** Where the reference turns back, as round a
  circular genome or through a repeat it reads twice, each stretch it
  reads in one sweep across the map is a line of its own, named “coxIII
  (1/2)”, “coxIII (2/2)” in the order the reference reads them, with a
  stub where the gene goes on. Passes of one gene share a row where they
  clear each other and take rows of their own where they would meet. The
  lane has 12 rows at most; the caption counts and names the genes it
  had no room for
- **Gene names in the branch labels**, on a graph read with `fold`. A
  branch `skips` or `inverts` a gene it holds whole, and `skips part of`
  or `breaks` one it ends inside. A haplotype that skips the reference’s
  copy of a gene can have the gene elsewhere: give its own genes as
  `haplotype_genes` to see one. A branch that lies inside one gene is
  `in an intron of` or `in an exon of` it. A label lists four genes and
  counts the rest

### Gene files

`genes` takes the path or URL of one GFF3, GTF or BED file, plain or
gzipped. ggtubemap tells the format from the file’s rows, so the
extension can be anything. pantubemap reads the same files, with the
same parser.

- **GFF3 and GTF:** a gene is a top-level feature whose type ends in
  `gene`, `gene_segment`, `RNA` or `transcript`. Its exons are the
  `exon` rows of all its transcripts, merged, or its `CDS` rows where it
  has no `exon` row. A gene with no rows under it draws as one exon
- **BED:** each row is a gene, and the blocks of a BED12 row are its
  exons. Rows that have one name and strand and overlap or touch, such
  as the transcripts of a gene, draw as one gene
- **Names:** a GFF3 or GTF gene is named by its `Name` attribute, then
  `gene_name`, `gene`, `gene_id` and its `ID`, whichever comes first. A
  BED gene is named by column 4, and one without a name by its position,
  such as `chr1:5201-5600`

A whole-genome file is read in one of two ways:

- A bgzipped file with a tabix index beside it, `genes.gff3.gz.tbi` or
  `genes.gff3.gz.csi`, is read for the map’s stretch of the reference
  alone, which takes about a second for the files here
- Any other file is downloaded and read whole each time
  [`tubemap_layout()`](https://gmod.org/ggtubemap/reference/tubemap_layout.md)
  runs, which is slow for a genome’s GFF3

To index a GFF3 file, sort it by contig and start, compress it with
`bgzip` and run `tabix` on it. A GTF file takes the same commands, and a
BED file sorts on `-k1,1 -k2,2n` and indexes with `-p bed`. Add `-C` to
`tabix` for a `.csi`, which a chromosome longer than 512 Mb needs:

``` console
grep -v '^#' genes.gff3 | sort -k1,1 -k4,4n | bgzip > genes.gff3.gz
tabix -p gff genes.gff3.gz
```

Two GRCh38 files are hosted with an index:

- `https://jbrowse.org/demos/haplotubemap/grch38-refseq-genes.bed.gz`,
  the BED12 file above, is the one pantubemap uses. It has one row for
  each NCBI RefSeq protein-coding gene and named lncRNA, and
  pantubemap’s `scripts/make-refseq-genes.sh` builds it
- `https://jbrowse.org/ucsc/hg38/ncbiRefSeq.gff.gz` is UCSC’s NCBI
  RefSeq GFF3 with every transcript, and `genes =` reads it as it is

### Matching the reference

The genes are placed along the ruler’s track, which in a walk-file
region is the reference, by the coordinates of that track.

- The gene file’s contig is matched to the contig in the track’s name,
  the `chr1` of `GRCh38#0#chr1`
- `chr1` and `1` match each other, and so do `chrM`, `M` and `MT`
- When no gene is on the track’s contig,
  [`tubemap_layout()`](https://gmod.org/ggtubemap/reference/tubemap_layout.md)
  warns and lists the contigs the file has
- A graph with no coordinates, where no track has an
  `index_of_first_base`, has no ruler, and `genes` is an error there

### A data frame of genes

`genes` also takes a data frame with a `name`, `start` and `end` for
each gene, 0-based and half-open as BED’s are. Here the two
chymotrypsinogen genes at the ends of the chr16 inversion are typed in:

``` r

ctrb <- data.frame(
  name = c("CTRB2", "CTRB1"),
  start = c(75204102, 75218987),
  end = c(75207161, 75224924),
  strand = c("-", "+")
)
inv <- read_gfa(genome, region = "chr16:75,204,000-75,225,000", fold = 1000,
                haplotypes = c("CHM13#0", "HG00097#1"))
ctrb_map <- tubemap_layout(inv, genes = ctrb)
autoplot(ctrb_map)
```

![The chr16 inversion over a lane with CTRB2 and CTRB1, one at each end
of the inverted block: the label reads inversion 16.6 kb, 1 haplotype:
breaks CTRB2, CTRB1](../reference/figures/genes-data-frame.png)

The chr16 inversion over a lane with CTRB2 and CTRB1, one at each end of
the inverted block: the label reads inversion 16.6 kb, 1 haplotype:
breaks CTRB2, CTRB1

- `strand` is optional, and a gene without one has no arrowhead
- `contig` is optional, and a gene without one is taken to be on the
  ruler’s contig
- `exons` is an optional list column with a two-column matrix of `start`
  and `end` for each gene. Without it a gene is one exon, as in this
  figure
- The row order does not matter, and rows outside the map are dropped

### Genes on a haplotype’s own sequence

A gene file of the reference has no genes on sequence the reference
lacks. HG01978#2 has three C4 genes and GRCh38 has two, and the HPRC
graph has the third as 32.7 kb of added sequence. Pass the haplotype’s
own genes as `haplotype_genes` to draw them there:

``` r

own <- system.file("extdata", "HG01978_2.C4.bed", package = "ggtubemap")
third <- read_gfa(genome, region = "chr6:31,972,047-32,055,647", fold = 1000,
                  haplotypes = "HG01978#2")
autoplot(tubemap_layout(third, genes = genes, haplotype_genes = own))
```

![HG01978#2 takes a 32.7 kb detour inside GRCh38’s C4A. Under GRCh38’s
genes a row has C4A, C4B and C4B of HG01978#2: its C4A starts on the
shared node to the left and ends inside the
detour](../reference/figures/haplotype-genes.png)

HG01978#2 takes a 32.7 kb detour inside GRCh38’s C4A. Under GRCh38’s
genes a row has C4A, C4B and C4B of HG01978#2: its C4A starts on the
shared node to the left and ends inside the detour

- **A line follows the haplotype’s walk.** The added sequence starts
  inside C4A, so the first 2.7 kb of HG01978#2’s C4A are on a node it
  shares with GRCh38 and the rest are in the added sequence. The gene is
  one line across both, pale between the nodes
- **Every gene in the file is drawn**, in rows under the reference’s.
  HG01978#2’s first C4B starts in the added sequence and ends on the
  nodes of GRCh38’s C4A. The three lines show that HG01978#2 has one C4A
  and two C4B
- **The branch label gives the share of each gene in the added
  sequence**, here `holds 87% of C4A and 13% of C4B in HG01978#2`, and
  says `GRCh38's C4A` of the gene the added sequence is in. A branch
  that many haplotypes have is counted as before, and the genes are
  given for the haplotypes in `haplotype_genes` alone
- `haplotype_genes` takes a GFF3, GTF or BED file, which is read whole,
  or a data frame with a `contig`, `name`, `start` and `end` for each
  gene, and optionally `strand` and `exons`
- A contig is named as its walk, `HG01978#2#CM089273.1`, or alone,
  `CM089273.1`. One such as `chr6` that several walks have needs the
  full name
- A gene in sequence that `fold` merged away is not drawn, and a message
  names it
- The file here is a BED12 made by aligning the RefSeq mRNAs of C4A and
  C4B to the haplotype’s GenBank sequence with minimap2.
  [Liftoff](https://github.com/agshumate/Liftoff) lifts a reference’s
  genes onto an assembly

### Genes in a custom plot

[`autoplot()`](https://ggplot2.tidyverse.org/reference/autoplot.html)
adds
[`geom_tubemap_genes()`](https://gmod.org/ggtubemap/reference/tubemap_layers.md)
for a layout made with genes. In a plot built from layers, add it
yourself. `colour` sets the lines, arrowheads and names, and `exon_fill`
the exon boxes:

``` r

ggplot(ctrb_map) +
  geom_tubemap_tubes() +
  geom_tubemap_nodes() +
  geom_tubemap_genes(colour = "#1d4ed8", exon_fill = "#93c5fd") +
  scale_x_tubemap(ctrb_map) +
  coord_tubemap(ctrb_map) +
  theme_tubemap()
```

![The chr16 map drawn from three layers, with the gene lane and its
legend in blue](../reference/figures/genes-custom.png)

The chr16 map drawn from three layers, with the gene lane and its legend
in blue

The layout has the tables the layer draws from, in layout pixels:

- `ctrb_map$genes` has a row for each gene with its `name`, `start`,
  `end` and `strand`, the `xmin`, `xmax` and `y` of its line, and its
  `label`. Its `haplotype` is `NA` for the reference’s genes
- `ctrb_map$exons` has the `xmin`, `xmax` and `y` of each exon box
- `ctrb_map$branches$genes` has what each branch does to the genes, the
  text after the colon in its label

### Limits

- A haplotype’s genes are drawn in the lane under the map and not along
  its tube, and the lane has 12 rows for all of them. For many strains,
  JBrowse’s [C. elegans pangenome
  tutorial](https://jbrowse.org/jb2/docs/tutorials/pangenome_celegans/#lane-genes)
  lifts the reference’s genes onto each of 39 strains with
  [Liftoff](https://github.com/agshumate/Liftoff) and draws them in the
  strains’ synteny lanes, coloured by each lifted gene’s identity to the
  reference gene: one under 95% is red. A lifted gene is the reference’s
  model placed on the strain, not an annotation of the strain
- Tubes and nodes are not coloured by gene. To colour tubes by what they
  do to a gene, map `fill` to a column of the layout’s `shapes`, such as
  `allele`, as in [Colour by anything](#colour-by-anything)
- `genes` takes one file or one data frame, so two sets of genes go in
  one data frame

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
    encoding = list(strokeWidth = list(field = "count", scale = list(type = "linear")))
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
  `` `reads$colour` is no key here: `reads` takes data, show, stat, filter ``.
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
