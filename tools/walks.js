// A region of a gfa-to-tabix --walks file as a tube map's nodes and tracks.
// V8 has no file system or network, so each byte range and file size comes
// from R through console.r.call, and @gmod/gfa-tabix does the cut.
import {
  CUT_PRESETS,
  departureKind,
  foldGraphInput,
  RunsRefusedError,
  hollowByHaplotype,
  hollowWalks,
  missedWalks,
  WalkFile,
  walksKept,
} from '@gmod/gfa-tabix'
import {
  hollowMessageText,
  missedErrorText,
  sequenceUnreadText,
  unmatchedText,
  unreadErrorText,
} from '@gmod/gfa-tabix/text'
import {
  branchGroups,
  branchLabels,
  crossingHaplotypes,
  foldGraph,
  foldRuns,
  haplotypesBesideReference,
  mostCommonTracks,
  variationLabel,
} from '@jbrowse/graph-fold'

import { foldedRuns, foldedWalks } from './foldedWalks.js'
import { departingRuns, foldInput } from './foldInput.js'
import { rangeFile } from './v8-host.mjs'

function openFile(location) {
  return rangeFile('ggtubemap:::fetch_range', 'ggtubemap:::fetch_size', location)
}

// the reference sample's walk first, as a tube map draws its reference on top
function tracksOf({ nodes, walks }, reference) {
  const tracks = []
  for (let p = 0; p < walks.names.length; p++) {
    const sequence = []
    for (let s = walks.offsets[p]; s < walks.offsets[p + 1]; s++) {
      const name = nodes.names[walks.steps[s]]
      sequence.push(walks.reversed[s] ? `-${name}` : name)
    }
    tracks.push({
      name: walks.names[p],
      sequence,
      index_of_first_base: walks.starts[p],
    })
  }
  return tracks.sort((a, b) => (b.name === reference) - (a.name === reference))
}

// The hollow stretches a walk steps, by node index. The reader's tables also
// hold those a walk has only on a departure between two of its fragments,
// which a tube map does not draw
function hollowOnTracks({ nodes, walks }) {
  return new Set(walks.steps.filter(i => nodes.placeholders?.[i] === 1))
}

function couldNotBeReadText({ haplotype, walks }) {
  const why = unreadErrorText(walks.find(walk => walk.error !== undefined)?.error)
  return `${sequenceUnreadText(haplotype)}${why === '' ? '' : ` (${why})`}.`
}

// A figure shows what it was asked for or fails: the reader returns a cut
// whether or not it read the haplotypes `unabridged` names
function refusal(abridged, region) {
  return (
    unmatchedText(abridged, 'print', region) ??
    (missedWalks(abridged).length > 0 ? missedErrorText(abridged) : undefined)
  )
}

// What the reader's cut left length only and the map draws, the hollow bp on
// each walk's fragments, in the words the reader gives for print: the one
// place that reads its `abridged` result
function lengthOnly(abridged, region) {
  const walks = hollowWalks(abridged)
    .filter(walk => walk.fragmentBp > 0)
    .map(walk => ({ ...walk, bp: walk.fragmentBp }))
  const drawn = { walks, haplotypes: abridged.haplotypes }
  const says = [
    ...(walks.length > 0 ? [hollowMessageText(drawn, region)] : []),
    ...hollowByHaplotype(drawn)
      .filter(held => held.status === 'failed')
      .map(couldNotBeReadText),
  ]
  return {
    walk: walks.map(walk => walk.name),
    haplotype: walks.map(walk => walk.haplotype),
    bp: walks.map(walk => walk.bp),
    status: walks.map(walk => walk.status),
    haplotypes: abridged.haplotypes,
    message: says.length > 0 ? says.join('\n') : null,
  }
}

// A figure's cut: the browser readers' rules, so a region draws the graph they
// draw, with the budgets a browser window sets lifted, since R asks for one
// region and waits for it; `unabridged` is the reader's option of that name,
// and `limits` any of its budgets to hold the cut to. `toFold` asks for the cut
// that `fold` folds, as it is before the fold
globalThis.cutWalks = async function ({
  file,
  region,
  refName,
  start,
  end,
  haplotypes,
  unabridged,
  limits,
  context,
  fold,
  cluster,
  minHaplotypes,
  toFold = fold !== undefined,
}) {
  const reader = new WalkFile({
    walksFilehandle: openFile(file),
    idxFilehandle: openFile(file.replace(/(?=$|[?#])/, '.idx')),
  })
  const { references, revisited, holes } = await reader.getHeader()
  const sample = references[0] ?? ''
  const anchor = await reader.getSequenceName(sample, refName)
  if (anchor === undefined) {
    const names = await reader.getReferenceSequences()
    throw new Error(
      `the walk file has no sequence ${refName} on ${sample}; it holds ${names.slice(0, 5).join(', ')}${names.length > 5 ? ', ...' : ''}`,
    )
  }
  const options = {
    ...CUT_PRESETS.figure,
    // a fold takes reference outside the window for sequence the walk adds. It
    // refuses a reference that passes a node twice, and the cut is drawn as it is
    ...(toFold && !(revisited > 0) ? { contained: true } : {}),
    ...limits,
    ...(context === undefined ? {} : { context }),
    unabridged,
  }
  if (fold !== undefined) {
    const folded = await foldedFromRuns(reader, anchor, { start, end, haplotypes, region }, options, {
      threshold: fold,
      cluster,
      minHaplotypes,
    })
    if (folded !== undefined) {
      return JSON.stringify(folded)
    }
  }
  const cutRange = await reader.getCutForRange(anchor, start, end, {
    ...options,
    keep: walksKept(haplotypes, anchor),
    sequences: true,
    links: 'none',
  })
  const refused = refusal(cutRange.abridged, region)
  if (refused !== undefined) {
    throw new Error(refused)
  }
  const { graph, kept, fragments, departures } = cutRange
  const tables = graph.tables(kept, fragments, [])
  const onTrack = hollowOnTracks(tables)
  const drawn = tables.nodes.names
    .map((_, i) => i)
    .filter(i => tables.nodes.placeholders?.[i] !== 1 || onTrack.has(i))
  const nodes = {
    name: drawn.map(i => tables.nodes.names[i]),
    seq: drawn.map(i => graph.sequences.get(Number(tables.nodes.names[i])) ?? null),
    sequence_length: drawn.map(i => tables.nodes.lengths[i]),
    abridged: drawn.map(i => tables.nodes.placeholders?.[i] === 1),
  }
  const cut = {
    nodes,
    tracks: tracksOf(tables, anchor),
    absent: absentDepartures(fragments, departures),
    abridged: lengthOnly(cutRange.abridged, region),
    ...(toFold ? foldEnds(cutRange, anchor, holes) : {}),
  }
  return JSON.stringify(
    fold === undefined
      ? cut
      : foldedCut(cut, {
          threshold: fold,
          cluster,
          minHaplotypes,
          referenceRevisits: tables.revisited,
        }),
  )
}

// What each walk of a cut does past its two ends, by which a fold sizes a variant
// across the edge of the window, or why the cut cannot be folded, as where the
// reference has a hole in it
function foldEnds(cut, refName, holes) {
  const columns = end => Object.fromEntries(Object.entries(end).map(([key, held]) => [key, [...held]]))
  try {
    const { ends } = foldGraphInput({
      tables: cut.tables(),
      refName,
      holes: holes.filter(hole => hole.refName === refName),
    }).options
    return { ends: { before: columns(ends.before), after: columns(ends.after) } }
  } catch (error) {
    return { fold_refused: error.message }
  }
}

// JSON has null for the NaN of an end with no place
const placed = end => ({ ...end, pos: end.pos.map(pos => pos ?? NaN), ownBp: end.ownBp.map(bp => bp ?? NaN) })

// The window folded from its walks' runs, the stretches of reference each reads
// and the bp of its own between them, with no step decoded or node made: a wide
// window folds in a fraction of the time its cut takes. Undefined where only a
// cut can answer, for the caller to make one: a file whose reference passes a
// node twice, a stretch not read, which a cut counts for `abridged`, and a walk
// whose bases the fold's counts do not place
async function foldedFromRuns(reader, anchor, { start, end, haplotypes, region }, options, fold) {
  const runs = await runsOf(reader, anchor, start, end, { ...options, haplotypes })
  if (runs === undefined) {
    return undefined
  }
  const refused = refusal(runs.abridged, region)
  if (refused !== undefined) {
    throw new Error(refused)
  }
  const input = foldInput(runs, anchor)
  if (input === undefined) {
    return undefined
  }
  const { minHaplotypes, ...foldOptions } = fold
  const walks = [input.reference.track, ...input.tracks]
  const result = foldRuns(input, { ...foldOptions, referenceRevisits: 0 })
  if (!result.folded) {
    return undefined
  }
  const drawn = foldedResult(result, walks, minHaplotypes, foldOptions, isDrawn =>
    foldedRuns(input, result, isDrawn),
  )
  return drawn === undefined
    ? undefined
    : {
        ...drawn,
        drawn: walks.map(w => w.name),
        absent: departingRuns(runs),
        abridged: lengthOnly(runs.abridged, region),
      }
}

async function runsOf(reader, anchor, start, end, options) {
  try {
    return await reader.getRunsForRange(anchor, start, end, options)
  } catch (error) {
    if (error instanceof RunsRefusedError) {
      return undefined
    }
    throw error
  }
}

// A cut as cutWalks returns it, with graph-fold's options beside its fields,
// folded: for a caller that has the cut already
globalThis.foldCut = function (requestJson) {
  const { threshold, cluster, minHaplotypes, referenceRevisits, ...cut } = JSON.parse(requestJson)
  return JSON.stringify(
    foldedCut(cut, { threshold, cluster, minHaplotypes, referenceRevisits }),
  )
}

// A folded map has no box for a stretch not read, as it folds by its length
const foldedByLength = abridged => ({
  ...abridged,
  message: abridged.message?.replace('drawn as length only', 'folded by length alone') ?? null,
})

function foldedCut({ nodes, tracks, absent, abridged, ends, fold_refused: refused }, options) {
  const window = foldedWindow(nodes, tracks, {
    ...options,
    refused,
    ...(ends === undefined ? {} : { ends: { before: placed(ends.before), after: placed(ends.after) } }),
  })
  return {
    ...window,
    drawn: tracks.map(t => t.name),
    absent,
    abridged: window.fold.folded && abridged ? foldedByLength(abridged) : abridged,
  }
}

// graph-fold's label for a track, `439 haplotypes` or the one walk's name,
// which the legend prints. Two tracks of one count share a label, so those
// also name their first walk
function legendNames(tracks) {
  const count = new Map()
  for (const t of tracks) {
    count.set(t.label, (count.get(t.label) ?? 0) + 1)
  }
  return tracks.map(t => (count.get(t.label) > 1 ? `${t.label}: ${t.names[0]}, ...` : t.label))
}

// graph-fold's label in words for what the walk does. The graph has a haplotype
// skip a stretch of the reference, and the haplotype can have a copy of it
// elsewhere, so no label calls a skip a deletion
function asPath(label) {
  return label.replace(/^deletion\b/, 'skips').replace(/^insertion\b/, 'adds')
}

// `labels` and `crossing` are graph-fold's, one per branch of the result and
// in its order; `crossing` is the haplotypes with a walk across the site where
// fewer than the fold took cross it, and NA, null, where all do or none is known.
// `groups` are its branchGroups, which number the branches that share a label,
// and `rowOf` the place of each track drawn among them, by its id
function branchTable(branches, labels, crossing, groups, rowOf = new Map()) {
  const here = new Set(branches)
  const grouped = new Map(groups.flatMap((g, i) => g.branches.map(b => [b, i])))
  return {
    kind: branches.map(b => b.kind),
    form: branches.map(b => b.form),
    inserted_bp: branches.map(b => b.insertedBp),
    deleted_bp: branches.map(b => b.deletedBp),
    ref_start: branches.map(b => b.refStart + 1),
    ref_end: branches.map(b => b.refEnd),
    haplotypes: branches.map(b => b.haplotypes),
    anchored: branches.map(b => b.anchored),
    open: branches.map(b => b.open === true),
    beyond: branches.map(b => b.beyond ?? null),
    from: branches.map(b => b.from ?? null),
    to: branches.map(b => b.to ?? null),
    nodes: branches.map(b => b.nodes),
    tracks: branches.map(b => b.tracks.flatMap(id => (rowOf.has(id) ? [rowOf.get(id) + 1] : []))),
    cluster_members: branches.map(b => b.cluster?.members ?? null),
    cluster_min_length: branches.map(b => b.cluster?.minLength ?? null),
    cluster_max_length: branches.map(b => b.cluster?.maxLength ?? null),
    crossing: crossing,
    label: labels.map(asPath),
    group: branches.map(b => grouped.get(b) + 1),
    group_label: branches.map(b => asPath(groups[grouped.get(b)].label)),
    // those of its group on no track drawn, which its label counts too
    group_hidden: branches.map(
      b => groups[grouped.get(b)].branches.filter(near => !here.has(near)).length,
    ),
  }
}

// What each folded tube stands for and hides, as graph-fold counts it
function tubeTable(tracks, names) {
  const spread = (amount, stat) => tracks.map(t => t.variation[amount][stat])
  return {
    name: names,
    track: tracks.map((_, i) => i + 1),
    haplotypes: tracks.map(t => t.haplotypes),
    folded_away_bp_min: spread('foldedAwayBp', 'min'),
    folded_away_bp_median: spread('foldedAwayBp', 'median'),
    folded_away_bp_max: spread('foldedAwayBp', 'max'),
    inserted_bp_min: spread('insertedBp', 'min'),
    inserted_bp_median: spread('insertedBp', 'median'),
    inserted_bp_max: spread('insertedBp', 'max'),
    skipped_bp_min: spread('skippedBp', 'min'),
    skipped_bp_median: spread('skippedBp', 'median'),
    skipped_bp_max: spread('skippedBp', 'max'),
    label: tracks.map(t => variationLabel(t)),
  }
}

// The tracks of a fold that `minHaplotypes` or more take, with the reference's,
// in the fold's order, the nodes and branches they have, and what that leaves
// out, or null where it leaves out nothing. mostCommonTracks takes a number of
// tracks, the most carried first, so those of a count or more are its first few
function drawnPart(result, walks, minHaplotypes = 1) {
  const most = result.tracks.slice(1).filter(t => t.haplotypes >= minHaplotypes).length
  const { nodes, tracks, branches, hidden } = mostCommonTracks(result, walks, most)
  const ids = new Set(tracks.map(t => t.id))
  // a length-only stretch is a branch with no label, so not counted as a variant
  const variants = list => list.filter(b => b.form !== 'length-only').length
  // two fragments of one walk have its name, and either can be drawn
  const isDrawn = i => ids.has(result.walks[i].track)
  const drawn = new Set(walks.filter((_, i) => isDrawn(i)).map(w => w.name))
  return hidden.tracks === 0
    ? { ...result, isDrawn, hidden: null }
    : {
        nodes,
        tracks: result.tracks.filter(t => ids.has(t.id)),
        branches,
        isDrawn,
        hidden: {
          tracks: hidden.tracks,
          haplotypes: hidden.haplotypes,
          branches: variants(result.branches) - variants(branches),
          of_haplotypes: haplotypesBesideReference(result, walks) ?? 0,
          of_branches: variants(result.branches),
          walks: [...new Set(walks.map(w => w.name))].filter(name => !drawn.has(name)),
        },
      }
}

// A length-only box says its own length, so a branch made of them has no
// label over it. The labels count every haplotype of the fold, drawn or not
function branchesRead(result, walks, part) {
  const crossing = crossingHaplotypes(result, walks)
  const labels = branchLabels(result, walks, crossing)
  // crossingHaplotypes leaves the reference out, as a VCF's AN does
  const beside = haplotypesBesideReference(result, walks) ?? 0
  const here = new Set(part.branches)
  const drawn = branch => here.has(branch) && branch.form !== 'length-only'
  const kept = result.branches.map((branch, i) => i).filter(i => drawn(result.branches[i]))
  return branchTable(
    kept.map(i => result.branches[i]),
    kept.map(i => labels[i]),
    kept.map(i =>
      crossing[i] !== undefined && crossing[i] < beside ? crossing[i] : null,
    ),
    branchGroups(result, walks).filter(({ branches }) => branches.some(drawn)),
    new Map(part.tracks.map((t, i) => [t.id, i])),
  )
}

// The window with its small variation merged into the reference by
// @jbrowse/graph-fold, or as it came with the reason it cannot be folded. A
// stretch not read folds by its length as read sequence does, so its haplotype
// counts among those with a variant at its place
function foldedWindow(nodes, tracks, { minHaplotypes, refused, ...options }) {
  const walks = tracks.map(t => ({
    name: t.name,
    sequence: t.sequence,
    indexOfFirstBase: t.index_of_first_base,
    ...(t.name === undefined ? {} : { haplotype: t.name.split('#', 2).join('#') }),
  }))
  const result = refused === undefined ? foldGraph(
    nodes.name.map((name, i) => ({
      name,
      sequenceLength: nodes.sequence_length[i],
    })),
    walks,
    options,
  ) : {
    folded: false,
    reason: refused,
    threshold: options.threshold,
    haplotypes: new Set(walks.map((walk, i) => walk.haplotype ?? i)).size,
  }
  return result.folded
    ? foldedResult(result, walks, minHaplotypes, options, isDrawn =>
        foldedWalks(nodes, walks, result, isDrawn),
      )
    : {
        nodes,
        tracks,
        fold: foldFields(result, options),
        branches: branchTable([], [], [], []),
        tubes: tubeTable([], []),
      }
}

const foldFields = (result, options) => ({
  folded: result.folded,
  reason: result.folded ? null : result.reason,
  threshold: result.threshold,
  cluster: options.cluster === true,
  haplotypes: result.haplotypes,
})

// What R takes of a fold of `walks`, the reference's first, read as steps or as
// runs. `placesOf` gives the table of where the bases of the walks drawn lie, or
// undefined where it cannot say, and so is this
function foldedResult(result, walks, minHaplotypes, options, placesOf) {
  const part = drawnPart(result, walks, minHaplotypes)
  const places = placesOf(part.isDrawn)
  if (places === undefined) {
    return undefined
  }
  const names = legendNames(part.tracks)
  return {
    nodes: {
      name: part.nodes.map(n => n.name),
      seq: part.nodes.map(() => null),
      sequence_length: part.nodes.map(n => n.sequenceLength),
      abridged: part.nodes.map(() => false),
    },
    tracks: part.tracks.map((t, i) => ({
      name: names[i],
      sequence: t.sequence,
      ...(t.indexOfFirstBase === undefined
        ? {}
        : { index_of_first_base: t.indexOfFirstBase }),
      count: t.haplotypes,
      haplotypes: t.names,
    })),
    fold: {
      ...foldFields(result, options),
      min_haplotypes: minHaplotypes ?? null,
      hidden: part.hidden,
    },
    branches: branchesRead(result, walks, part),
    tubes: tubeTable(part.tracks, names),
    // as text, which R reads into vectors at once
    walks: JSON.stringify(places),
  }
}

// where each walk the cut drew no track for leaves the reference and rejoins
// it, for R to say what it does over the window
function absentDepartures(fragments, departures) {
  const drawn = new Set(fragments.map(f => f.name))
  const absent = departures.filter(d => !drawn.has(d.name))
  return {
    name: absent.map(d => d.name),
    from: absent.map(d => Math.min(d.leavePos, d.rejoinPos)),
    to: absent.map(d => Math.max(d.leavePos, d.rejoinPos)),
    own_bp: absent.map(d => d.ownBp),
    missing_bp: absent.map(d => d.missingBp),
    switch: absent.map(d => departureKind(d) === 'switch'),
  }
}
