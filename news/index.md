# Changelog

## ggtubemap (development version)

- [`read_gfa()`](https://gmod.org/ggtubemap/reference/read_gfa.md) takes
  `unabridged`, which abridged walks of a walk file to read in full:
  `"auto"`, the default, reads every one where the cut then stays within
  the size a browser draws and none where it does not; `TRUE` reads
  every one, as
  [`read_gfa()`](https://gmod.org/ggtubemap/reference/read_gfa.md)
  always did before; `FALSE` reads none; and a character vector reads
  the walks of the samples, haplotypes or walks it names. It comes
  straight after `haplotypes`, so `context`, `fold` and `cluster` given
  by position move one place
- A stretch of a walk not read in full is one node of its length:
  `abridged` is `TRUE` for it in the graph’s `nodes` and the layout’s
  `nodes` and `outlines`,
  [`geom_tubemap_nodes()`](https://gmod.org/ggtubemap/reference/tubemap_layers.md)
  draws it hollow with a dashed grey edge and the key “length only:
  sequence not read yet”, and
  [`read_gfa()`](https://gmod.org/ggtubemap/reference/read_gfa.md) lists
  the walks that have one in a message and in the graph’s `abridged`. A
  folded map does not mark one
- The walk-file cut is
  [@gmod/gfa-tabix](https://github.com/GMOD/gfa-tabix-js)’s, the new
  name of [@jbrowse](https://github.com/jbrowse)/graph-walks
- A read’s shapes carry `follows`, the one haplotype laid out whose path
  takes every node and edge of the read, and `read`, its place among the
  reads given, which mismatches carry too.
  `autoplot(tm, reads = aes(fill = follows)) + scale_fill_tubemap()`
  colours each read as the haplotype it follows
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
