# ggtubemap

R ggplot2 style plotting of
[sequenceTubeMap](https://github.com/vgteam/sequenceTubeMap)

The layout and algorithms were extracted to
[`@jbrowse/tubemap-core`](https://github.com/GMOD/tubemap-core) and it draws as
ordinary ggplot2 layers, so a tube map takes scales, themes, `patchwork` and
vector output like any other plot.

The package is not on CRAN yet, so install it from GitHub:

```r
pak::pak("GMOD/ggtubemap")
```

## Gallery

<table>
<tr><td width="50%"><b><a href="#usage">Nine assemblies, bases printed</a></b><br><img src="man/figures/example-6.png" alt="Nine assemblies through a 3 kb region, each node's bases printed in it" width="100%"></td>
<td width="50%"><b><a href="docs/walk-files.md">A tandem repeat from the HPRC walk file</a></b><br><img src="man/figures/hprc-str.png" alt="GRCh38, CHM13 and four HPRC haplotypes through the TA repeat near LPA, cut from the hosted walk file, each node's bases printed" width="100%"></td></tr>
<tr><td width="50%"><b><a href="docs/walk-files.md">HLA-A in fourteen haplotypes</a></b><br><img src="man/figures/hprc-hla.png" alt="GRCh38, CHM13 and twelve HPRC haplotypes through 400 bp of HLA-A, a bubble at nearly every node" width="100%"></td>
<td width="50%"><b><a href="docs/plotting.md#colour-by-anything">Sixteen haplotypes by phase</a></b><br><img src="man/figures/hprc-str-phased.png" alt="Eight samples' sixteen haplotypes through the tandem repeat, coloured by haplotype 1 or 2 against GRCh38 in black" width="100%"></td></tr>
<tr><td width="50%"><b><a href="docs/plotting.md#colour-by-anything">91 haplotypes through MICB</a></b><br><img src="man/figures/micb.png" alt="91 HPRC haplotypes through MICB, coloured by haplotype 1 or 2" width="100%"></td>
<td width="50%"><b><a href="docs/plotting.md#reads">Reads under BRCA1</a></b><br><img src="man/figures/brca1.png" alt="Reads stacked under the BRCA1 reference, substitutions printed on them" width="100%"></td></tr>
<tr><td width="50%"><b><a href="docs/plotting.md#facets">43 mitochondria, a panel per sample</a></b><br><img src="man/figures/hprc-chrM-facets.png" alt="43 mitochondrial haplotypes, with each sample's reads in a separate panel" width="100%"></td>
<td width="50%"><b><a href="docs/plotting.md#with-ggbandage">With ggbandage's force layout</a></b><br><img src="man/figures/with-ggbandage.png" alt="The tandem repeat as a tube map over ggbandage's force-directed layout of the same cut, HG00133#2 lifted" width="100%"></td></tr>
<tr><td width="50%"><b><a href="docs/walk-files.md#fold-small-variants">A 45.5 kb deletion, small variants folded</a></b><br><img src="man/figures/fold-deletion.png" alt="51 kb of chr1 in 464 haplotypes folded at 1 kb to eight nodes, the 45.5 kb deletion 306 of them carry labelled" width="100%"></td>
<td width="50%"><b><a href="docs/walk-files.md#fold-small-variants">A 16.6 kb inversion, folded</a></b><br><img src="man/figures/fold-inversion.png" alt="21 kb of chr16 folded at 1 kb to three nodes, 439 haplotypes looping back through the middle one" width="100%"></td></tr>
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

- [From a walk file](docs/walk-files.md): cutting a region from a whole-genome
  pangenome, and folding small variants to show structural ones
- [Plotting](docs/plotting.md): colouring by any column, reads, the ruler,
  facets, ggbandage, custom plots and output size
- [The spec, as R spells it](docs/spec.md): every argument of
  `tubemap_layout()` and `read_gfa()` and how a spec part is written in R
- [DEVELOPMENT.md](DEVELOPMENT.md): the layout bundle, the files shared with
  ggbandage and the update workflows

## How it works

The layout, the cut and the fold are JavaScript libraries, bundled into
`inst/js/tubemap-core.js`, which R runs in the embedded V8 engine:

- [@jbrowse/tubemap-core](https://github.com/GMOD/tubemap-core): sequenceTubeMap's
  layout, without the DOM
- [@jbrowse/graph-walks](https://github.com/GMOD/graph-walks): cuts a region
  from a walk file, by the same rules as the browser readers
- [@jbrowse/graph-fold](https://github.com/GMOD/graph-fold): folds small
  variants into the reference
- [gfa-to-tabix](https://github.com/GMOD/gfa-to-tabix): writes the walk files

## See also

- [ggbandage](https://github.com/GMOD/ggbandage) - Bandage-style graph figures
  as ggplot2 layers
- [jbrowse-plugin-graphgenomeviewer](https://github.com/GMOD/jbrowse-plugin-graphgenomeviewer) -
  JBrowse 2 plugin that browses these graphs by locus
- [haplotubemap](https://github.com/cmdcolin/haplotubemap) - our fork of the
  tube map app

Tutorials on [jbrowse.org](https://jbrowse.org/jb2/docs/tutorials/)

- [HPRC part 1: graph alleles and haplotypes](https://jbrowse.org/jb2/docs/tutorials/pangenome_hprc/)
