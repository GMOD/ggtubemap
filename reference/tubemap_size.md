# Output size for a tube map

The width and height in inches at which the whole map prints at
`px_per_in` layout pixels per inch. Text and outlines scale with the map
at any size; at the default 96 they match sequenceTubeMap at 100% zoom.

## Usage

``` r
tubemap_size(
  tubemap,
  px_per_in = 96,
  pad = 20,
  legend = 0,
  xlim = NULL,
  ylim = NULL,
  ruler = nrow(tubemap$ruler) > 0
)
```

## Arguments

- tubemap:

  A
  [`tubemap_layout()`](https://gmod.org/ggtubemap/reference/tubemap_layout.md).

- px_per_in:

  Layout pixels per inch.

- pad:

  As in
  [`coord_tubemap()`](https://gmod.org/ggtubemap/reference/coord_tubemap.md).

- legend:

  Extra height in inches to leave for a legend.

- xlim, ylim:

  As in
  [`coord_tubemap()`](https://gmod.org/ggtubemap/reference/coord_tubemap.md),
  for a map zoomed in on part of the layout.

- ruler:

  Leave room for
  [`scale_x_tubemap()`](https://gmod.org/ggtubemap/reference/scale_x_tubemap.md)'s
  ruler as
  [`autoplot.tubemap()`](https://gmod.org/ggtubemap/reference/autoplot.tubemap.md)
  draws it: 0.2 inches above, and wider side margins for the labels at
  either end.

## Value

A named vector of `width` and `height`, to pass to
[`ggplot2::ggsave()`](https://ggplot2.tidyverse.org/reference/ggsave.html).

## Examples

``` r
tm <- tubemap_layout(tubemap_example("brca1"), nodes = list(encoding = list(width = list(scale = list(type = "log")))))
tubemap_size(tm)
#>    width   height 
#> 3.679067 4.554167 
```
