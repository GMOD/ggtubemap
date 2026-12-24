# Lay out a pangenome graph as a tube map

Runs the sequenceTubeMap layout from `@jbrowse/tubemap-core` and returns
every shape it draws as polygons in layout pixels, ready for the
`geom_tubemap_*()` layers. How it lays out is a spec in the graph
grammar bandage-core, ggbandage and the tube map viewers share: each
argument below is one part of it, spelled as in
`@jbrowse/tubemap-core`'s `TubeMapSpec`.

## Usage

``` r
tubemap_layout(
  graph,
  transform = "merge",
  nodes = list(encoding = list(width = list(scale = list(type = "identity")))),
  tubes = NULL,
  reads = NULL,
  facet = NULL,
  genes = NULL,
  curve_steps = 16,
  haplotype_genes = NULL
)
```

## Arguments

- graph:

  A list with `nodes` and `tracks`, as
  [`read_gfa()`](https://gmod.org/ggtubemap/reference/read_gfa.md) or
  [`tubemap_example()`](https://gmod.org/ggtubemap/reference/tubemap_example.md)
  return. `nodes` is a data frame or list with `name` and `seq` (or
  `sequence_length`); `tracks` is a list, or a data frame with a list
  column, each with a `name` and a `sequence` of node names, `-name` for
  a reverse visit. The first track is the reference.

- transform:

  The steps run on the graph before layout, each once and in this order:
  `"merge"` joins each chain of nodes with no branch between, and
  `"unstrand"` drops strand, so a read or band of either strand draws as
  forward and the two strands of an edge band together. A character
  vector or a list of steps, as `list(list(type = "merge"))`. A folded
  graph merges nothing by default, since its branches name its nodes;
  the fold itself is
  [`read_gfa()`](https://gmod.org/ggtubemap/reference/read_gfa.md)'s
  `fold`.

- nodes:

  The nodes part: `list(encoding = list(width = ))`, ggplot2's `width`
  aesthetic, a node's length along the map.
  `list(scale = list(type = "identity"))`, the default here, draws a
  base per character, the only width at which bases print;
  `list(scale = list(type = "log"))`, the grammar's default where no
  width is stated, the log of its length;
  `list(scale = list(type = "linear", domain = c(0, 100), range = c(0, 1)))`
  100 bases to the layout pixel; `list(value = 84)` every node 84
  pixels. A width naming its `field`, `"length"`, is linear with no
  `type`. A folded graph is drawn by default at the linear scale that
  spans its reference across about 1,100 pixels, so a variant's size
  reads off the map. A linear scale with no `domain` or `range` draws
  100 bases a character.

- tubes:

  The haplotypes part: `stat = "band"` draws one band per edge in place
  of the haplotypes beside the reference, each shaded by its `share` of
  them, on any graph but a folded one, whose tracks each stand for
  `count` haplotypes; `encoding = list(strokeWidth = )` sets a tube's
  width in layout pixels, as `list(value = 6)`, or by `count`, a track's
  `count`, its count of identical haplotypes: `list(field = "count")`,
  or `list(scale = list(type = "linear"))`, draws n haplotypes n tubes
  wide, and the default `"log"` scale,
  `list(scale = list(type = "log"))`, grows slowly, drawing a tube with
  none at its `invalid` width, 15.

- reads:

  The reads part: `data`, reads in sequenceTubeMap's extracted form, by
  default the graph's; `show = FALSE` draws none; `stat = "band"` one
  band per edge; and `filter`, the predicates a read must meet, as
  `list(list(field = "mapping_quality", gte = 20))`: `gte`, `gt`, `lte`
  and `lt` bound `mapping_quality` or `score`, a read with none counting
  as 0, and `equal`, `oneOf` or `noneOf` tests `read_group`,
  `sample_name` and `name`, `NA` for a read with none, and `is_reverse`.
  A graph
  [`read_gfa()`](https://gmod.org/ggtubemap/reference/read_gfa.md)
  folded draws no reads, with a warning: reads map to the graph's own
  nodes, which the fold merged.

- facet:

  One panel per value of a field, stacked: `"sample_name"` or
  `"read_group"` splits the reads, and `"sample"` the haplotypes, by the
  sample in their PanSN names; on a folded graph, `"sample"` draws a
  separate track for each haplotype. A string, or `list(field = )`.

- genes:

  Genes to draw in a lane under the map, placed along the ruler track by
  its coordinates: the path or URL of a GFF3, GTF or BED file, plain or
  gzipped, or a data frame with `name`, `start` and `end`, 0-based and
  half-open as BED's are, and optionally `contig`, `strand` and `exons`,
  a list column of two-column matrices of `start` and `end`. A bgzipped
  file with a tabix `.tbi` or `.csi` index beside it is read over the
  map's stretch of the reference alone, and any other file whole. The
  format is told from the file's rows. A GFF3 or GTF gene is a top-level
  feature with the `exon` rows of its transcripts, named by its `Name`,
  `gene_name`, `gene` or `gene_id`. A BED12 row's blocks are its exons.
  A gene with no exons is one exon, and rows of one name and strand that
  overlap or touch, a gene's transcripts, are one gene. The contig may
  be spelled with or without `chr`, the mitochondrion as `M` or `MT`,
  and a gene with none is taken to be on the ruler's. On a folded graph
  each branch's label also says what it does to the genes, as "deletes
  GSTM1".

- curve_steps:

  Straight pieces per Bézier when curves are flattened.

- haplotype_genes:

  Genes on the haplotypes' own contigs, for sequence the reference
  lacks, such as a further copy of a gene: a file or a data frame as
  `genes` takes, with a `contig` for every gene, and a file is read
  whole. A contig is named as in the walk, `"HG01978#2#CM089273.1"`, or
  alone, `"CM089273.1"`; one alone that several walks have is an error.
  Positions are on the contig, also where the walk is of part of it.
  Every gene the map reaches is drawn in the lane along its haplotype's
  walk, on the reference's nodes and off them, in rows for each
  haplotype under the reference's, and labelled as "C4A · HG01978#2". A
  message names a gene that lies in sequence `fold` merged away, which
  is not drawn. On a folded graph the label of a branch says how much of
  each gene its inserted nodes hold and in which haplotype, as "holds
  87% of C4A and 13% of C4B in HG01978#2", and names the reference's
  genes as "GRCh38's C4A". The label counts every haplotype with the
  branch, and says what it holds for those with genes in
  `haplotype_genes` alone.

## Value

A `tubemap` object: a list of data frames (`shapes`, `tracks`, `nodes`,
`outlines`, `bases`, `mismatches`, `panels`, `ruler`), the `bounds` and
the `spec` laid out. A track's `part` is `"tubes"` or `"reads"`, the
part it draws, so a band of haplotypes is a tube; a band's `share` is
the fraction of the banded haplotypes taking it. A read's shapes and
mismatches carry `read`, its place among the reads given, so a value per
read joins as `values[shapes$read]`; its shapes also carry `follows`,
the one haplotype laid out whose path takes every node of the read and
every edge between them, in either direction, or `NA` when several or
none do. `follows` does not look at the read's mismatches. A band of
reads has neither. For a folded graph, the shapes' `allele` lists the
variants on each track's path, as the branch labels name them, or
`"as GRCh38"` for none; `branches` is the graph's `branches` with where
each is drawn (`xmin`, `xmax`, `x` and `y`, `NA` for one with no box or
tube of its own) and where its label goes (`label_x`, `label_y`), the
same for every branch of a `group`, and the `bounds` hold the labels;
`tubes` is the graph's `tubes`; and `pieces` has a row for each straight
piece of a tube in each `panel`, cut where it enters and leaves the
nodes its walk steps on: whether it `reads` a node or passes outside
one, and its `direction`, 1 left to right and -1 right to left. `ruler`
holds each node visit of the ruler track, the first track with an
`index_of_first_base`, in coordinate order, with the 1-based `start` of
each; it is empty when no track has one. With `genes` or
`haplotype_genes`, `genes` has a row for each pass over a gene of the
walk it is on, the reference's or a haplotype's, a run of nodes it reads
in one sweep across the map: the gene's `name`, `start` and `end`,
1-based and closed, on its `contig`, and `strand`; its `haplotype`, `NA`
for the reference's genes, which the other gene tables have too; which
`pass` it is of how many `passes`, in the order the walk reads them;
where it is drawn (`xmin`, `xmax`, `y`), its `label` and the `label_y`
of its row; whether it holds the gene's 3' end (`three_prime`) and at
what x (`three_prime_x`); the way the gene reads in it (`direction`, 1
left to right and -1 right to left, `NA` with no strand); and an `id`
the other gene tables carry. `gene_labels` has a row for each name
drawn, at `label_x`, once every 800 layout pixels along a long pass;
`gene_lines` a row for each straight stretch of a pass's line, of `kind`
`"node"`, `"gap"` between two nodes, or `"stub"` where the gene goes on
past the pass; and `exons` a row for each piece of an exon. The lane has
12 rows at most, and `unplaced_genes` names the genes it had no room
for, which
[`autoplot.tubemap()`](https://gmod.org/ggtubemap/reference/autoplot.tubemap.md)
counts under the map. A folded graph's `branches` gain `genes`, what
each does to the reference's genes, and `haplotype_genes`, what each
holds of the haplotypes', `NA` for none; and the `bounds` hold the lane.
`left_out` is the graph's `left_out`, the haplotypes
[`read_gfa()`](https://gmod.org/ggtubemap/reference/read_gfa.md) drew no
track for, which
[`autoplot.tubemap()`](https://gmod.org/ggtubemap/reference/autoplot.tubemap.md)
names under the map. `nodes` and `outlines` have `abridged`, `TRUE` for
a stretch of a haplotype whose sequence
[`read_gfa()`](https://gmod.org/ggtubemap/reference/read_gfa.md) did not
read, which is drawn as a hollow box: its `sequence_length` is the
stretch's, its width that of the words it carries, in `label`, not to
scale. `length_only` holds the text of the key for such boxes and its
count of haplotypes, and is `NULL` where the map has none.

## Examples

``` r
tm <- tubemap_layout(tubemap_example("example-6"))
tm
#> <tubemap> 28 nodes, 9 haplotypes, 5 reads in 1 panel; 4018 x 235 layout px (a base per character)

# one band per edge, as thick as the reads taking it, at least 20 MAPQ
tubemap_layout(
  tubemap_example("brca1"),
  nodes = list(encoding = list(width = list(scale = list(type = "log")))),
  reads = list(stat = "band", filter = list(list(field = "mapping_quality", gte = 20)))
)
#> <tubemap> 3 nodes, 1 haplotypes, 0 reads, 3 bands in 1 panel; 218 x 148 layout px (log widths)
```
