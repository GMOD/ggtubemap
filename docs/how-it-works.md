# How it works

The layout, the cut and the fold are JavaScript libraries, bundled into
`inst/js/tubemap-core.js`, which R runs in the embedded V8 engine:

- [@jbrowse/tubemap-core](https://github.com/GMOD/tubemap-core): sequenceTubeMap's
  layout, without the DOM
- [@jbrowse/graph-walks](https://github.com/GMOD/graph-walks): cuts a region
  from a walk file, by the same rules as the browser readers
- [@jbrowse/graph-fold](https://github.com/GMOD/graph-fold): folds small
  variants into the reference
- [gfa-to-tabix](https://github.com/GMOD/gfa-to-tabix): writes the walk files

`read_gfa()` reads a GFA file's `P` and `W` lines, or cuts a region from a walk
file and, with `fold`, folds the small variants in it. `tubemap_layout()` hands
the graph and the spec to tubemap-core, which returns the map as tables in
layout pixels, and R turns them into data frames for the `geom_tubemap_*()`
layers.

[DEVELOPMENT.md](../DEVELOPMENT.md) covers the bundle, the files shared with
ggbandage and the update workflows.
