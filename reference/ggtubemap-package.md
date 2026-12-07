# ggtubemap: Pangenome Tube Maps in 'ggplot2'

Draws pangenome graphs as tube maps, the view of 'sequenceTubeMap', with
'ggplot2'. The layout runs from the '@jbrowse/tubemap-core' JavaScript
library in 'V8', and every tube, node and base comes back as polygons
and text that 'ggplot2' layers draw, so tube maps take scales, themes
and vector output like any other plot. It reads a GFA file, gzipped or
not, local or by URL, or cuts a region out of a 'gfa-to-tabix' walk file
by range requests.

## See also

Useful links:

- <https://gmod.org/ggtubemap/>

- <https://github.com/GMOD/ggtubemap>

## Author

**Maintainer**: Colin Diesh <colin.diesh@gmail.com> \[copyright holder\]

Authors:

- Colin Diesh <colin.diesh@gmail.com> \[copyright holder\]

Other contributors:

- Wolfgang Beyer (sequenceTubeMap layout, bundled in inst/js)
  \[copyright holder\]
