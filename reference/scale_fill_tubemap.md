# Haplotype colours

The reference, which the layout always takes as the first haplotype, in
near-black, and the rest from a qualitative palette.

## Usage

``` r
scale_fill_tubemap(
  reference = "grey15",
  palette = function(n) grDevices::hcl.colors(n, "Dark 3"),
  ...
)
```

## Arguments

- reference:

  Colour of the first level.

- palette:

  A function of `n` giving the other colours.

- ...:

  Passed to
  [`ggplot2::discrete_scale()`](https://ggplot2.tidyverse.org/reference/discrete_scale.html).
