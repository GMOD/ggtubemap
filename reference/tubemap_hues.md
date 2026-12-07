# Haplotype hues, apart

`n` colours of
[`grDevices::hcl.colors()`](https://rdrr.io/r/grDevices/palettes.html)'
"Dark 3", one hue each at one lightness, dealt out by the golden ratio
so each is far round the wheel from the one before: from five colours
up, at least 100 degrees. The default palette of
[`scale_fill_tubemap()`](https://gmod.org/ggtubemap/reference/scale_fill_tubemap.md)
for the haplotypes after the reference.

## Usage

``` r
tubemap_hues(n)
```

## Arguments

- n:

  How many colours.

## Examples

``` r
tubemap_hues(6)
#> [1] "#E16A86" "#009ADE" "#50A315" "#C86DD7" "#00AD9A" "#B88A00"
```
