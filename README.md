# ggtubemap

R ggplot2 style plotting of
[sequenceTubeMap](https://github.com/vgteam/sequenceTubeMap), the tube map view
of pangenome graphs by Wolfgang Beyer and the vg team
([Beyer et al. 2019](https://doi.org/10.1093/bioinformatics/btz597)).

- The layout comes from
  [`@jbrowse/tubemap-core`](https://github.com/GMOD/tubemap-core),
  sequenceTubeMap's layout extracted into a library
- Figures are ordinary ggplot2 plots, so scales, themes, `patchwork` and vector
  output work as usual
- ggtubemap is a [GMOD](https://gmod.org) project, like
  [JBrowse](https://jbrowse.org)

The package is not on CRAN yet, so install it from GitHub:

```r
pak::pak("GMOD/ggtubemap")
```

## Genes

Give `tubemap_layout()` a gene file for the reference with `genes = `, and the
map shows which genes the variation touches:

```r
genome <- "https://jbrowse.org/demos/hprc/hprc-v2.1-mc-grch38-f8.GRCh38.walks.gz"
gstm <- read_gfa(genome, region = "chr1:109,670,000-109,715,000", fold = 1000,
                 haplotypes = c("CHM13#0", "HG002#1"))
tm <- tubemap_layout(
  gstm,
  genes = "https://jbrowse.org/demos/haplotubemap/grch38-refseq-genes.bed.gz"
)
autoplot(tm)
```

![GRCh38 and HG002#1 run through the block that holds GSTM1, and CHM13 skips it: the skip's label reads skips part of GSTM2 · skips GSTM1, over a lane with GSTM2, GSTM1 and GSTM5](man/figures/genes.png)

- A lane under the map has a line for each gene on the reference, a box for
  each exon, the gene's name and an arrowhead for its strand, as pantubemap
  draws it, with a line for each pass where the reference reads a gene twice
- On a graph read with `fold`, the label of each skip, addition or
  inversion names the genes it hits, such as "skips part of GSTM2 · skips GSTM1"
- `genes` is the path or URL of a GFF3, GTF or BED file, or a data frame. A
  bgzipped file with a tabix index beside it is read for the region alone
- `haplotype_genes` takes genes on the haplotypes' own contigs, to name those on
  sequence the reference lacks, such as a third copy of C4

[Genes](https://gmod.org/ggtubemap/articles/plotting.html#genes) in the
Plotting article has the formats, a data frame of genes and the layer for a
custom plot.

## Gallery

<table>
<tr><td><b><a href="https://gmod.org/ggtubemap/articles/walk-files.html#a-few-haplotypes">C4 copy number differs between haplotypes</a></b><br><img src="man/figures/c4.png" alt="C4 in four haplotypes: one takes a 32.7 kb detour for a third copy, one skips 32.7 kb for one copy, and one skips the 6.4 kb HERV" width="100%"></td></tr>
<tr><td><b><a href="https://gmod.org/ggtubemap/articles/walk-files.html#a-few-haplotypes">16.6 kb of chr16 runs backwards in most haplotypes</a></b><br><img src="man/figures/inversion-haplotypes.png" alt="GRCh38 and CHM13 run the 16.6 kb block forward, and HG00097#1 loops back through it" width="100%"></td></tr>
<tr><td><b><a href="https://gmod.org/ggtubemap/articles/walk-files.html#a-megabase-or-more">1.2 Mb of Arabidopsis chr4 runs the other way in some accessions</a></b><br><img src="man/figures/inversion-megabase.png" alt="Col-0 and KBS-Mac-74 run straight through 1.7 Mb of chr4, and Elh-2 and Nyl-7 loop back through the 1.2 Mb block in the middle" width="100%"></td></tr>
<tr><td><b><a href="https://gmod.org/ggtubemap/articles/walk-files.html#genes-in-the-region">HG01258#2 skips 70.3 kb that holds RHD, the gene of the Rh blood group's D antigen</a></b><br><img src="man/figures/rhd.png" alt="GRCh38 and CHM13 run through the block that holds RHD, and HG01258#2 skips it, over a lane with RSRP1, RHD and TMEM50A" width="100%"></td></tr>
<tr><td><b><a href="https://gmod.org/ggtubemap/articles/walk-files.html">The TA repeat near LPA differs in length between haplotypes</a></b><br><img src="man/figures/hprc-str.png" alt="GRCh38, CHM13 and four HPRC haplotypes through the TA repeat near LPA, cut from the hosted walk file, each node's bases printed" width="100%"></td></tr>
</table>

`tools/readme-figures.R` draws every figure.

## Usage

```r
library(ggtubemap)
library(ggplot2)

tm <- tubemap_layout(tubemap_example("example-6"))
autoplot(tm)
```

![Nine assemblies through a 3 kb region, each node's bases printed in it](man/figures/example-6.png)

- `tubemap_layout()` lays out a graph, from `read_gfa()` or a list of `nodes`
  and `tracks`, and returns the map as data frames in layout pixels, which
  `autoplot()` draws
- `tubemap_example()` loads one of six bundled graphs: `example-6`,
  `brca1`, `hla-a`, `hla-a-grch38`, `micb-kir3dl1` and `hprc-chrM`

`read_gfa()` reads the paths of a GFA file, or one region of a whole-genome walk
file, from disk or a URL:

```r
walks <- "https://jbrowse.org/demos/hprc/hprc-v2.1-mc-grch38-chr6-sequences-f8.GRCh38.walks.gz"
str <- read_gfa(
  walks,
  region = "chr6:160,653,940-160,654,130",
  haplotypes = c("CHM13#0", "HG00097#1", "HG00099#1", "HG00133#2", "HG00140#1")
)
tm <- tubemap_layout(str)
autoplot(tm, xlim = tubemap_x(tm, c(160653972, 160654042)))
```

The arguments `transform`, `nodes`, `tubes`, `reads` and `facet` each set one
part of the graph spec that [bandage-core](https://github.com/GMOD/bandage-core)
and ggbandage also use:

```r
tubemap_layout(
  tubemap_example("brca1"),
  transform = c("merge", "unstrand"),
  nodes = list(encoding = list(width = list(scale = list(type = "log")))),
  reads = list(stat = "band", filter = list(field = "mapping_quality", gte = 20))
)
```

## Docs

- [From a walk file](https://gmod.org/ggtubemap/articles/walk-files.html):
  cutting and folding a region
- [Plotting](https://gmod.org/ggtubemap/articles/plotting.html): colours,
  reads, genes, facets, output size and writing the spec
- [Genes](https://gmod.org/ggtubemap/articles/plotting.html#genes): the gene
  files `genes = ` reads, and what the map draws from them
- [Reference](https://gmod.org/ggtubemap/reference/): every function and its
  arguments

## See also

- [ggbandage](https://github.com/GMOD/ggbandage): Bandage-style graph figures
  in ggplot2
- [jbrowse-plugin-graphgenomeviewer](https://github.com/GMOD/jbrowse-plugin-graphgenomeviewer):
  the same graphs in JBrowse 2
- [pantubemap](https://github.com/GMOD/pantubemap): our fork of the
  tube map app
- [Pangenome tutorials on jbrowse.org](https://jbrowse.org/jb2/docs/tutorials/#pangenomes)
