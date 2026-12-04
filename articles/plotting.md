# Plotting

These build on [Usage](https://github.com/GMOD/ggtubemap#usage); the
examples that cut a walk file reuse `walks` and `str` from [From a walk
file](https://gmod.org/ggtubemap/articles/walk-files.md).

## Colour by anything

Each shape row has its track’s `name`, `part`, `strand`,
`mapping_quality`, `sample_name`, `read_group`, `freq` and, on a band,
`share`. On a folded graph, each row also has `allele`, which lists the
variants on its track’s path, such as `deletion 45.5 kb`. Map any of
these columns, or a column you add.

With a panel per sample, each panel shows that sample’s genotype. At the
chr1 deletion from [From a walk
file](https://gmod.org/ggtubemap/articles/walk-files.html#fold-small-variants),
both of HG00099’s haplotypes have the 45.5 kb deletion, one of HG002’s
has it and neither of HG00290’s does:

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
autoplot(genotypes, haplotypes = aes(fill = carries)) +
  scale_fill_manual(values = c(GRCh38 = "black", "the deletion" = "#dc2626",
                               "no deletion" = "#60a5fa"), name = NULL)
```

![Three samples at the chr1 deletion, a panel each: HG00099’s two
haplotypes both skip the 45.5 kb, one of HG002’s does, and neither of
HG00290’s](../reference/figures/deletion-genotypes.png)

Three samples at the chr1 deletion, a panel each: HG00099’s two
haplotypes both skip the 45.5 kb, one of HG002’s does, and neither of
HG00290’s

Pass mappings through
[`autoplot()`](https://ggplot2.tidyverse.org/reference/autoplot.html)’s
`haplotypes` and `reads` arguments rather than adding another tube
layer, which would draw over the nodes. A `fill` on the reads alone,
such as `reads = aes(fill = mapping_quality)`, takes the fill scale, and
the haplotypes keep their default colours.

## Reads

Reads come with the graph in sequenceTubeMap’s extracted form, as in the
`brca1` and `hprc-chrM` examples.
[`autoplot()`](https://ggplot2.tidyverse.org/reference/autoplot.html)
colours forward reads red and reverse reads blue, as JBrowse’s
alignments track does, fades them by mapping quality, and marks their
substitutions, deletions and insertions. `xlim` and `ylim` zoom in by
layout pixel:

``` r

br <- tubemap_layout(tubemap_example("brca1"))
autoplot(br, xlim = c(250, 900))
```

![Reads stacked under the BRCA1 reference, substitutions printed on
them](../reference/figures/brca1.png)

Reads stacked under the BRCA1 reference, substitutions printed on them

## Ruler and positions

[`autoplot()`](https://ggplot2.tidyverse.org/reference/autoplot.html)
draws a ruler along the top in the coordinates of the first track with
an `index_of_first_base`.
[`read_gfa()`](https://gmod.org/ggtubemap/reference/read_gfa.md) gives
every track one, taken from a walk’s start or from a path named
`name[start-end]` or `name:start-end`, and 0 for other paths. Draw the
ruler on a custom plot with `scale_x_tubemap(tm)`.

[`tubemap_x()`](https://gmod.org/ggtubemap/reference/tubemap_x.md) turns
positions on that track into layout x, to mark a region:

``` r

micb <- tubemap_layout(tubemap_example("micb-kir3dl1"), nodes = list(encoding = list(width = list(scale = list(type = "log")))))
autoplot(micb) +
  annotate("rect", xmin = tubemap_x(micb, 31500700), xmax = tubemap_x(micb, 31500800),
           ymin = -Inf, ymax = Inf, fill = "gold", alpha = 0.3)
```

## Facets

`facet` stacks one panel per `sample_name`, `read_group` or PanSN
`sample`, every panel sharing the same x. On a folded graph,
`facet = "sample"` draws a separate track for each haplotype, as in the
genotypes above. With the haplotypes drawn grey and the reads in colour,
the panels show which path each sample’s reads follow:

``` r

chrm <- tubemap_layout(tubemap_example("hprc-chrM"),
                       nodes = list(encoding = list(width = list(scale = list(type = "log")))),
                       facet = "sample_name")
autoplot(chrm, haplotypes = aes(fill = I("grey85")), mismatches = FALSE)
```

![43 mitochondrial haplotypes in grey under three samples’ reads, a
panel per sample: HG00735’s reads take a branch near 262 that the other
two samples’ reads do not](../reference/figures/hprc-chrM-facets.png)

43 mitochondrial haplotypes in grey under three samples’ reads, a panel
per sample: HG00735’s reads take a branch near 262 that the other two
samples’ reads do not

## With ggbandage

[ggbandage](https://github.com/GMOD/ggbandage) cuts the same walk file
for its Bandage-style layouts, and patchwork stacks the two. This reuses
`walks` and `str` from [From a walk
file](https://gmod.org/ggtubemap/articles/walk-files.md):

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
builds the plot from these layers, each taking the layout:

``` r

ggplot() +
  geom_tubemap_haplotypes(tm) +
  geom_tubemap_reads(tm) +
  geom_tubemap_nodes(tm) +
  geom_tubemap_sequence(tm) +
  geom_tubemap_mismatches(tm) +
  geom_tubemap_branches(tm) +
  coord_tubemap(tm) +
  theme_tubemap()
```

[`coord_tubemap()`](https://gmod.org/ggtubemap/reference/coord_tubemap.md)
reverses the y scale and fixes the aspect ratio at 1, because the
layout’s y runs downward and its curves assume square pixels.

## Output size

Text and node outlines are sized in layout pixels and scale with the
plot, so a map looks the same at any size. The text layers drop sequence
that would print smaller than 1.5 pt, as the viewer hides it when zoomed
out.

[`tubemap_size()`](https://gmod.org/ggtubemap/reference/tubemap_size.md)
gives the inches at which the map prints at a chosen pixels per inch; at
the default 96 it matches sequenceTubeMap at 100%:

``` r

size <- tubemap_size(tm, legend = 0.5)
ggsave("tubemap.pdf", autoplot(tm), width = size[["width"]],
       height = size[["height"]], device = cairo_pdf)
```

## Writing a part in R

A part is a named [`list()`](https://rdrr.io/r/base/list.html), nested
as the spec nests it, so the spec’s
`{ "encoding": { "width": { "scale": { "type": "log" } } } }` is
`list(encoding = list(width = list(scale = list(type = "log"))))`. Every
key below is one the layout reads:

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

- `transform` takes a character vector of step names, or the spec’s list
  of steps, `list(list(type = "merge"))`. A fold is no step here: it
  runs as the graph is read, `read_gfa(fold = )`
- `facet` takes the field name alone, or `list(field = )`
- `reads$filter` takes one predicate alone or a list of them
- `reads$data` holds the reads themselves, sequenceTubeMap’s extracted
  form, by default the graph’s; the layout takes them beside the spec,
  not in it
- A key the part does not have stops with the keys it takes, such as
  `` `reads` has no `colour`; it takes `data`, `show`, `stat`, `filter` ``,
  as does a value outside what its key takes
- The layout reads JSON, and a vector of length one goes out as a single
  value, not an array. Where the grammar wants an array of one, write
  `list(x)` or `I(x)`
- The defaults differ from the grammar’s in two places: `transform` is
  `"merge"` and nodes are drawn a base per character, `identity`, so the
  map looks as sequenceTubeMap draws it. A folded graph merges nothing
  and draws its nodes at the linear scale that spans its reference
  across about 1,100 pixels

[`tubemap_layout()`](https://gmod.org/ggtubemap/reference/tubemap_layout.md)
returns the spec it laid out as `$spec`. tubemap-core’s [spec
reference](https://github.com/GMOD/tubemap-core/blob/main/docs/spec.md)
lists every key of every part, what it takes and its default.
