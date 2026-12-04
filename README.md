# ggtubemap

R ggplot2 style plotting of
[sequenceTubeMap](https://github.com/vgteam/sequenceTubeMap), the tube map view
of pangenome graphs by Wolfgang Beyer and the vg team
([Beyer et al. 2019](https://doi.org/10.1093/bioinformatics/btz597)).

The layout and algorithms were extracted to
[`@jbrowse/tubemap-core`](https://github.com/GMOD/tubemap-core) and it draws as
ordinary ggplot2 layers, so a tube map takes scales, themes, `patchwork` and
vector output like any other plot. ggtubemap is part of
[GMOD](https://gmod.org), with [JBrowse](https://jbrowse.org) and its graph
genome viewer.

The package is not on CRAN yet, so install it from GitHub:

```r
pak::pak("GMOD/ggtubemap")
```

## Gallery

<table>
<tr><td width="50%"><b><a href="https://gmod.org/ggtubemap/articles/walk-files.html#fold-small-variants">A 45.5 kb deletion in 306 of 464 haplotypes</a></b><br><img src="man/figures/fold-deletion.png" alt="51 kb of chr1 in 464 haplotypes folded at 1 kb to eight nodes, the 45.5 kb deletion 306 of them carry labelled" width="100%"></td>
<td width="50%"><b><a href="https://gmod.org/ggtubemap/articles/walk-files.html#fold-small-variants">A 16.6 kb inversion in 439 of 464 haplotypes</a></b><br><img src="man/figures/fold-inversion.png" alt="21 kb of chr16 folded at 1 kb to three nodes: 439 haplotypes loop back through the middle one, inverted, while GRCh38 and 24 others run it forward" width="100%"></td></tr>
<tr><td width="50%"><b><a href="https://gmod.org/ggtubemap/articles/plotting.html#colour-by-anything">The deletion's genotype, a panel per sample</a></b><br><img src="man/figures/deletion-genotypes.png" alt="Three samples at the chr1 deletion, a panel each: HG00099's two haplotypes both skip the 45.5 kb, one of HG002's does, and neither of HG00290's" width="100%"></td>
<td width="50%"><b><a href="https://gmod.org/ggtubemap/articles/plotting.html#facets">Which mitochondrial path each sample's reads take</a></b><br><img src="man/figures/hprc-chrM-facets.png" alt="43 mitochondrial haplotypes in grey under three samples' reads, a panel per sample: HG00735's reads take a branch near 262 that the other two samples' reads do not" width="100%"></td></tr>
<tr><td width="50%"><b><a href="https://gmod.org/ggtubemap/articles/walk-files.html">A tandem repeat, bases printed</a></b><br><img src="man/figures/hprc-str.png" alt="GRCh38, CHM13 and four HPRC haplotypes through the TA repeat near LPA, cut from the hosted walk file, each node's bases printed" width="100%"></td>
<td width="50%"><b><a href="https://gmod.org/ggtubemap/articles/plotting.html#reads">Reads under BRCA1</a></b><br><img src="man/figures/brca1.png" alt="Reads stacked under the BRCA1 reference, substitutions printed on them" width="100%"></td></tr>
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


`tubemap_layout()` takes a graph, from `read_gfa()` or as a list of `nodes` and
`tracks`, and returns the map as data frames in layout pixels; `autoplot()`
draws them. `tubemap_example()` loads one of four bundled graphs: `example-6`,
`brca1`, `micb-kir3dl1` and `hprc-chrM`.

`read_gfa()` reads a GFA file's `P` and `W` lines, or cuts one region from a
whole-genome walk file, local or a URL:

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

The layout's arguments `transform`, `nodes`, `tubes`, `reads` and `facet` are
the parts of a spec in the graph grammar that
[bandage-core](https://github.com/GMOD/bandage-core) and ggbandage share:

```r
tubemap_layout(
  tubemap_example("brca1"),
  transform = c("merge", "unstrand"),
  nodes = list(encoding = list(width = list(scale = list(type = "log")))),
  reads = list(stat = "band", filter = list(field = "mapping_quality", gte = 20))
)
```

## Docs

The [site](https://gmod.org/ggtubemap/) has the articles and a reference page
for every function.

- [From a walk file](https://gmod.org/ggtubemap/articles/walk-files.html):
  cutting and folding a region
- [Plotting](https://gmod.org/ggtubemap/articles/plotting.html): colours,
  reads, facets, output size and writing the spec
- [Reference](https://gmod.org/ggtubemap/reference/): every function and its
  arguments
- [DEVELOPMENT.md](DEVELOPMENT.md): for contributors, and how it works

## See also

- [ggbandage](https://github.com/GMOD/ggbandage): Bandage-style graph figures
  in ggplot2
- [jbrowse-plugin-graphgenomeviewer](https://github.com/GMOD/jbrowse-plugin-graphgenomeviewer):
  these graphs in JBrowse 2
- [haplotubemap](https://github.com/cmdcolin/haplotubemap): our fork of the
  tube map app
- [Pangenome tutorials on jbrowse.org](https://jbrowse.org/jb2/docs/tutorials/#pangenomes)
