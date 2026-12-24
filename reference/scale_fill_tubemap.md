# Haplotype colours

The reference, which the layout always takes as the first haplotype, in
near-black, and the rest from a qualitative palette: by default
[`tubemap_hues()`](https://gmod.org/ggtubemap/reference/tubemap_hues.md),
each haplotype's hue far round the wheel from the one before it, as
neighbouring haplotypes are often neighbouring tubes. Every level keeps
its colour whether or not it is drawn, so reads filled by `follows`
match the tubes they follow, and a read that follows no one haplotype is
grey.

## Usage

``` r
scale_fill_tubemap(
  reference = "grey15",
  palette = tubemap_hues,
  na.value = "grey80",
  name = "haplotype",
  labels = function(x) ifelse(is.na(x), "no one haplotype", x),
  drop = FALSE,
  guide = guide_legend(order = 1),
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

- name:

  The legend's title.

- labels:

  The legend's labels, by default the levels with `NA` as "no one
  haplotype", which is what an `NA` in a read's `follows` means. A
  function of the levels; a character vector named by haplotype, which
  relabels each level named whole, by its PanSN `sample#haplotype` or by
  its sample, as `c(GRCh38 = "reference", "HG002#1" = "has GSTM1")`, and
  leaves the rest; an unnamed character vector, a label per level in
  order, as in
  [`ggplot2::discrete_scale()`](https://ggplot2.tidyverse.org/reference/discrete_scale.html);
  or `NULL` for none.

- drop:

  Drop levels with no data; by default every level keeps its key and its
  colour.

- guide:

  The legend, by default above any other the map has. A fill scale from
  elsewhere, such as
  [`ggplot2::scale_fill_manual()`](https://ggplot2.tidyverse.org/reference/scale_manual.html),
  goes above them with `guide = guide_legend(order = 1)`.

- ...:

  Passed to
  [`ggplot2::discrete_scale()`](https://ggplot2.tidyverse.org/reference/discrete_scale.html).

## Examples

``` r
hla <- tubemap_layout(tubemap_example("hla-a"))
ggplot2::autoplot(hla, reads = ggplot2::aes(fill = follows))

ggplot2::autoplot(hla) +
  scale_fill_tubemap(name = NULL, labels = c(GRCh38 = "reference", CHM13 = "telomere to telomere"))
#> Scale for fill is already present.
#> Adding another scale for fill, which will replace the existing scale.
```
