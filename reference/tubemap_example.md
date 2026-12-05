# Example graphs

Graphs from sequenceTubeMap's demos and test suite, with nodes,
haplotype tracks and reads as the viewer extracts them from vg.

## Usage

``` r
tubemap_example(
  name = c("example-6", "brca1", "hla-a", "hla-a-grch38", "micb-kir3dl1", "hprc-chrM")
)
```

## Arguments

- name:

  Which graph.

## Value

A list of `nodes`, `tracks` and `reads` for
[`tubemap_layout()`](https://gmod.org/ggtubemap/reference/tubemap_layout.md).

## Details

- `example-6`: a 3 kb region across 9 assemblies, with 5 reads

- `brca1`: one reference path through BRCA1 under 161 reads

- `hla-a`: 171 bp at the end of HLA-A exon 3 in GRCh38, CHM13 and
  HG00408#1, cut from the HPRC chr6 walk file, under 79 NA12878 reads
  that vg giraffe mapped to the graph of the whole gene.
  `tools/hla-a-example.R`, in the package's repository, builds it

- `hla-a-grch38`: the same reads mapped to GRCh38 alone, under its path

- `micb-kir3dl1`: 91 HPRC haplotypes, PanSN-named

- `hprc-chrM`: 43 HPRC mitochondrial haplotypes and 79 reads

## Examples

``` r
g <- tubemap_example("micb-kir3dl1")
length(g$tracks)
#> [1] 91
```
