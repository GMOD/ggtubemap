# Layout x of sequence positions

Finds where 1-based positions along the ruler track, the first track
with an `index_of_first_base`, fall in layout pixels: the centre of the
base, where
[`geom_tubemap_sequence()`](https://gmod.org/ggtubemap/reference/tubemap_layers.md)
prints it. Use it to place annotations on the map, or to line other
plots up with it.

## Usage

``` r
tubemap_x(tubemap, position)
```

## Arguments

- tubemap:

  A
  [`tubemap_layout()`](https://gmod.org/ggtubemap/reference/tubemap_layout.md).

- position:

  1-based positions in the ruler track's coordinates, as a `region`
  gives them.

## Value

Layout x for each position, `NA` where the track does not reach.

## Examples

``` r
tm <- tubemap_layout(tubemap_example("hprc-chrM"), nodes = list(encoding = list(width = list(scale = list(type = "log")))))
tubemap_x(tm, c(1000, 5000, 10000))
#> [1] NA NA NA
```
