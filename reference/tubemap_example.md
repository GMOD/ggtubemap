# Example graphs

Graphs from sequenceTubeMap's demos and test suite, with nodes,
haplotype tracks and reads as the viewer extracts them from vg.

## Usage

``` r
tubemap_example(name = c("example-6", "brca1", "micb-kir3dl1", "hprc-chrM"))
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

- `micb-kir3dl1`: 91 HPRC haplotypes, PanSN-named

- `hprc-chrM`: 43 HPRC mitochondrial haplotypes and 112 reads

## Examples

``` r
g <- tubemap_example("micb-kir3dl1")
length(g$tracks)
#> [1] 91
```
