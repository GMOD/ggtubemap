# Development

## How ggtubemap works

The layout, the cut and the fold are JavaScript libraries, bundled into
`inst/js/tubemap-core.js`, which R runs in the embedded V8 engine:

- [@jbrowse/tubemap-core](https://github.com/GMOD/tubemap-core):
  sequenceTubeMap’s layout, without the DOM
- [@gmod/gfa-tabix](https://github.com/GMOD/gfa-tabix-js): cuts a region
  from a walk file, by the same rules as the browser readers
- [@jbrowse/graph-fold](https://github.com/GMOD/graph-fold): folds small
  variants into the reference
- [gfa-to-tabix](https://github.com/GMOD/gfa-to-tabix): writes the walk
  files

[`read_gfa()`](https://gmod.org/ggtubemap/reference/read_gfa.md) reads a
GFA file’s `P` and `W` lines, or cuts a region from a walk file and,
with `fold`, folds the small variants in it.
[`tubemap_layout()`](https://gmod.org/ggtubemap/reference/tubemap_layout.md)
hands the graph and the spec to tubemap-core, which returns the map as
tables in layout pixels, and R turns them into data frames for the
`geom_tubemap_*()` layers.

Git tracks the layout bundle `inst/js/tubemap-core.js`. `pnpm bundle`
builds it from `tools/bridge.js` and the `@jbrowse/tubemap-core` release
pinned in `package.json`, and writes that version into its header. The
bundle also holds `tools/walks.js`, the walk-file cut, with
`@gmod/gfa-tabix`, and `tools/v8-host.mjs` for the web globals R’s V8
lacks, and `@jbrowse/graph-fold`, which folds a cut for
[`read_gfa()`](https://gmod.org/ggtubemap/reference/read_gfa.md)’s
`fold`. R serves the cut every byte range and file size it asks for,
through `fetch_range()` and `fetch_size()`.

ggtubemap copies some files from
[ggbandage](https://github.com/GMOD/ggbandage):
`R/import-standalone-*.R`, its byte-range, locus and V8 helpers, and
`tools/v8-host.mjs`. Each copy’s header names the ggbandage commit it
came from. ggbandage’s
[developing.md](https://github.com/GMOD/ggbandage/blob/main/docs/developing.md)
says why the bytes come from R and how it reads walk files.

The walk-file fixtures in `tests/testthat/testdata` are ggbandage’s, in
walk format 8; its `tests/testthat/testdata/build.sh` rebuilds them with
gfa-to-tabix. `ownends.R.walks.gz`, whose region `c:1-30` has five
abridged walks, is gfa-tabix’s `test_data` fixture of that name.

[`read_gfa()`](https://gmod.org/ggtubemap/reference/read_gfa.md)’s
`unabridged` reaches the cut as gfa-tabix’s option of the same name,
under its figure preset. `unabridged_option()` in `R/walks.R` is the one
place that turns R’s values into the reader’s: `TRUE` is `"all"`,
`FALSE` is `"none"`, a character vector is a list of names and
`list(only = )` is `{ only }`. A walk left abridged steps a placeholder
node for each stretch it has off the reference: `abridged` in the
graph’s and the layout’s `nodes`, drawn as a hollow box by
[`geom_tubemap_nodes()`](https://gmod.org/ggtubemap/reference/tubemap_layers.md).
`fold` passes each to graph-fold as a node of its length, not as
`lengthOnly`, which would keep it on its own walk’s track and out of the
counts.

- The reader returns a cut whether or not it read the walks asked for,
  so `refusal()` in `tools/walks.js` throws for the figure: gfa-tabix’s
  `missedErrorText` where `missedWalks` lists a walk asked for that
  stayed hollow, `tooLarge`, `crowded` or `failed`, and its
  `unmatchedText` for the names in `abridged.unmatched`, which match no
  walk of the cut

- `lengthOnly()` in `tools/walks.js` is the one place that reads the
  cut’s `abridged.walks`, and the message R prints is
  `hollowMessageText` of `@gmod/gfa-tabix/text`, with
  `sequenceUnreadText` for a walk whose status is `failed`.
  `cut_walks()` leaves it unsaid under `unabridged = FALSE` and
  `list(only = )`. It keeps the walks whose `fragmentBp` is above 0,
  with that as their `bp`: the reader also counts a placeholder a walk
  has only on a departure between two of its fragments, and a tube map
  draws fragments

- `cutWalks` spreads a request’s `limits` over the preset’s budgets. R
  never sends one; the tests do, as a figure’s cut has no budget for a
  walk to be too large for or crowded out of: `local_step_limit()` in
  `tests/testthat/test-walks.R` sets `unabridgedStepBudget`, and
  `local_unreadable_rest()` fails the byte ranges of the haplotypes’ own
  sequence

- `tools/genes.js` reads a gene file for `tubemap_layout(genes = )`:
  `tools/geneFiles.ts` is a copy of pantubemap’s
  `src/genes/geneFiles.ts`, whose header names the commit and which
  `tools/check-standalone.sh` holds to it, and `@gmod/tabix` reads a
  bgzipped file by range through the byte-range handles the walk reader
  uses. The fixtures `tests/testthat/testdata/genes.*` are one set of
  genes as GFF3, GTF and BED, the `.gz` files made with `bgzip` and
  `tabix`

- With `fold`, `cutWalks` folds from `getRunsForRange`, which gives the
  stretches of reference each walk reads and the bp of its own between
  them. `foldedFromRuns()` in `tools/walks.js` answers with nothing, and
  the window is cut and its steps folded, where the file’s reference
  passes a node twice, where the window has sequence not read, whose bp
  only a cut counts, and where `foldedRuns()` cannot place a walk’s
  bases. `tests/testthat/test-fold-runs.R` holds the two to the same
  answer

- `tools/foldedWalks.js` places each walk’s bases on the folded nodes,
  for `haplotype_genes`. graph-fold’s `walks` give the bp of a walk on
  each node of its folded track, the node’s length with `insertedBp`,
  `skippedBp` and `clippedBp`, so `cutSteps()` cuts the walk there. A
  stretch not read is a node of its own, which graph-fold counts apart
  from the sequence on either side of it, so a walk with one is aligned
  to its folded track by `members` in `alignSteps()`, which is slower.
  If graph-fold comes to return the steps on each node, read those and
  delete both

- `haplotype_genes` is handled here and not in tubemap-core, which has
  no genes and is given folded tracks without the walks they stand for.
  `R/haplotype-genes.R` makes a ruler of each haplotype’s walk, and
  `place_genes()` draws a gene along its own ruler. The bridge’s
  `places` is where the layout put each node it was given, merged and
  turned

- `tools/bridge.js` sizes a hollow box to its words and takes them, and
  the key’s text and count, from `hollowMarkText`, `hollowKeyText` and
  `hollowCountText` of `@gmod/gfa-tabix/text`, as pantubemap does

- `tools/check-standalone.sh` fails where a copy differs from that
  commit, and with `--latest`, where ggbandage’s main has changed the
  file since

- `tools/check-standalone.sh --update <sha>` copies every file again
  from that ggbandage commit

- `tools/geneFiles.ts` is held to
  [pantubemap](https://github.com/GMOD/pantubemap) the same way, and
  `tools/check-standalone.sh --update <sha> GMOD/pantubemap` copies it
  again

- The `Standalone files` workflow runs the check on every push, and with
  `--latest` weekly

`pnpm update-core [version]` pins a tubemap-core release, the latest by
default, rebuilds the bundle, and copies that release’s goldens into
`tests/testthat/golden` and its example graphs into `inst/extdata`.
`hla-a.json` and `hla-a-grch38.json` there are not tubemap-core’s:
`tools/hla-a-example.R` builds them. `devtools::test()` then checks that
V8 lays out exactly as Node does.

`pnpm update-deps [version]` runs `update-core`, then moves the other
bundled packages to their latest releases and the packages they depend
on to the newest their ranges allow, and lists what changed.

- The `Update bundled packages` workflow runs `update-deps` daily,
  committing to main when R CMD check passes
- `@jbrowse` releases and gfa-tabix’s go in the day they come out.
  Others wait three days, the `minimumReleaseAge` in
  `pnpm-workspace.yaml`
- The `Check` workflow runs R CMD check on every other push, and fails
  if `pnpm bundle` would change the tracked bundle
- The `Hosted files` workflow cuts the README’s tandem repeat weekly
  from every jbrowse.org walk file the README, `docs/`, `R/data.R` and
  `tools/readme-figures.R` name, since R CMD check never touches the
  network. Run it locally with
  `GGTUBEMAP_HOSTED=true Rscript -e 'testthat::test_local(filter = "hosted")'`

To try unreleased core changes, bundle from a checkout’s source instead:

``` sh
pnpm install
tools/bundle.sh ../tubemap-core
```

The header then holds the checkout’s commit; `pnpm bundle` puts the
release back.

`.github/workflows/pkgdown.yaml` builds the pkgdown site on each push to
main and publishes it to the `gh-pages` branch, served at
<https://gmod.org/ggtubemap/>. The articles in `vignettes/articles/` are
left out of the package build. `Rscript -e 'pkgdown::build_site()'`
builds the site into `site/`.

## Releasing

- Set `Version:` in DESCRIPTION to the release, such as `0.2.0`, and
  rename NEWS.md’s `# ggtubemap (development version)` heading to
  `# ggtubemap 0.2.0`
- Commit, then tag `v0.2.0` and push the tag. `release.yaml` runs R CMD
  check, builds the source tarball and publishes a GitHub release with
  that NEWS.md section as its notes
- Then set the version to `0.2.0.9000` and start a new
  `# ggtubemap (development version)` section
