# Coordinates for a tube map

The layout's y runs downward and its curves assume square pixels, so a
tube map needs a reversed y scale and a fixed aspect ratio of 1.

## Usage

``` r
coord_tubemap(tubemap = NULL, xlim = NULL, ylim = NULL, pad = 20)
```

## Arguments

- tubemap:

  A
  [`tubemap_layout()`](https://gmod.org/ggtubemap/reference/tubemap_layout.md),
  whose bounds set the limits when `xlim` or `ylim` is not given.

- xlim, ylim:

  Limits in layout pixels, to zoom in on part of the map.

- pad:

  Margin around the bounds, in layout pixels.
