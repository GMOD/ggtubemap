# ggtubemap (development version)

- On a folded graph, `facet = "sample"` draws a separate track for each
  haplotype, so each sample's panel shows its genotype. The shapes' `allele`
  column lists the variants on each track's path, for colouring by

# ggtubemap 0.1.0

The first release.

- `tubemap_layout()` lays out a graph as a tube map with tubemap-core 4.0.0
  and returns it as data frames in layout pixels. `autoplot()` draws them,
  and the `geom_tubemap_*()` layers draw them one part at a time
- `read_gfa()` reads a GFA file's `P` and `W` lines, or cuts a region from a
  gfa-to-tabix walk file, local or a URL. `fold` folds variants smaller than
  a size in bp into the reference, to show the structural ones
- `transform`, `nodes`, `tubes`, `reads` and `facet` are parts of a spec in
  the graph grammar ggbandage and bandage-core share
- `tubemap_example()` loads four bundled graphs: `example-6`, `brca1`,
  `micb-kir3dl1` and `hprc-chrM`
- `scale_x_tubemap()` draws a ruler above the map, `tubemap_x()` gives the
  layout x of sequence positions, and `tubemap_size()` the output size
