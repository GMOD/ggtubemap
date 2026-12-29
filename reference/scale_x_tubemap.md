# A ruler above the tube map

An x axis along the top of the map in the ruler track's coordinates,
1-based as a `region` is, as sequenceTubeMap draws it. Candidate ticks
fall every `interval` bases and, where nodes are drawn neither a base
per character nor to a linear scale, at the start of every node, so
short nodes get a tick too. Ticks closer than `clearance` layout pixels
to the one before are dropped, and so is any label that would overlap
another at the size the plot prints.

## Usage

``` r
scale_x_tubemap(tubemap, interval = NULL, clearance = 80, xlim = NULL, ...)
```

## Arguments

- tubemap:

  A
  [`tubemap_layout()`](https://gmod.org/ggtubemap/reference/tubemap_layout.md).

- interval:

  Bases between candidate ticks; by default 20 where nodes are drawn a
  base per character, a round number that puts about eight on the map at
  a linear width, as a folded graph has, and 100 at other widths.

- clearance:

  Least layout pixels between ticks, by default fewer on a linear map
  zoomed in to less than 1,120 pixels.

- xlim:

  The limits given to
  [`coord_tubemap()`](https://gmod.org/ggtubemap/reference/coord_tubemap.md),
  on a map zoomed in on part of the layout, which the default `interval`
  of a linear width is chosen for.
  [`autoplot.tubemap()`](https://gmod.org/ggtubemap/reference/autoplot.tubemap.md)
  passes its own.

- ...:

  Passed to
  [`ggplot2::scale_x_continuous()`](https://ggplot2.tidyverse.org/reference/scale_continuous.html).
