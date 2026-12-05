# Haplotype colours

The reference, which the layout always takes as the first haplotype, in
near-black, and the rest from a qualitative palette. Every level keeps
its colour whether or not it is drawn, so reads filled by `follows`
match the tubes they follow, and a read that follows no one haplotype is
grey.

## Usage

``` r
scale_fill_tubemap(
  reference = "grey15",
  palette = function(n) grDevices::hcl.colors(n, "Dark 3"),
  na.value = "grey80",
  labels = function(x) ifelse(is.na(x), "no one haplotype", x),
  drop = FALSE,
  ...
)
```

## Arguments

- reference:

  Colour of the first level.

- palette:

  A function of `n` giving the other colours.

- na.value:

  Colour of a missing value, such as a read's `follows` when no one
  haplotype holds it.

- labels:

  The legend's labels, by default the levels with `NA` as "no one
  haplotype", which is what an `NA` in a read's `follows` means. Give
  your own when the `NA`s come from another column.

- drop:

  Drop levels with no data; by default every level keeps its key and its
  colour.

- ...:

  Passed to
  [`ggplot2::discrete_scale()`](https://ggplot2.tidyverse.org/reference/discrete_scale.html).

## Examples

``` r
hla <- tubemap_layout(tubemap_example("hla-a"))
ggplot2::autoplot(hla, reads = ggplot2::aes(fill = follows)) + scale_fill_tubemap()
```
