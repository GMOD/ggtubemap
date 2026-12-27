// @gmod/gfa-tabix's runs of a window as graph-fold's foldRuns takes them: the
// reference's nodes, and each other walk as the stretches of the reference it
// reads with the bp of its own before each

const PLACED = ['starts', 'bp', 'against', 'offBefore']

// Whether every bp of the walks' own sequence was read. A stretch not read is
// drawn as a node of its own, whose name only a cut gives
function readWhole({ walks, stretches }) {
  const isRead = (loaded, bp) => loaded.every((read, i) => read !== 0 || !(bp[i] > 0))
  return (
    isRead(stretches.loaded, stretches.offBefore) &&
    isRead(walks.leadLoaded, walks.leadBp) &&
    isRead(walks.tailLoaded, walks.tailBp)
  )
}

const haplotypeOf = name => name.split('#', 2).join('#')

// The nodes a walk's stretches cover, of those the reference has
function nodesUnder({ reference, walks, stretches }, p) {
  const nodes = []
  let i = 0
  for (let k = walks.offsets[p]; k < walks.offsets[p + 1]; k++) {
    const end = stretches.starts[k] + stretches.bp[k]
    while (i < reference.names.length && reference.starts[i] < stretches.starts[k]) {
      i += 1
    }
    for (; i < reference.names.length && reference.starts[i] < end; i++) {
      nodes.push({
        name: String(reference.names[i]),
        sequenceLength: reference.lengths[i],
        start: reference.starts[i],
      })
    }
  }
  return nodes
}

// Undefined where a walk has sequence that was not read, or the reference no
// walk in the window
export function foldInput(runs, anchor) {
  const { walks, stretches } = runs
  const first = walks.names.indexOf(anchor)
  if (first < 0 || !readWhole(runs)) {
    return undefined
  }
  const nodes = nodesUnder(runs, first)
  const others = walks.names.map((_, p) => p).filter(p => p !== first)
  const held = []
  const offsets = [0]
  for (const p of others) {
    for (let k = walks.offsets[p]; k < walks.offsets[p + 1]; k++) {
      held.push(k)
    }
    offsets.push(held.length)
  }
  const track = p => ({
    name: walks.names[p],
    haplotype: haplotypeOf(walks.names[p]),
    indexOfFirstBase: walks.starts[p],
  })
  return {
    reference: {
      track: { ...track(first), indexOfFirstBase: nodes[0]?.start ?? walks.starts[first] },
      nodes: nodes.map(({ name, sequenceLength }) => ({ name, sequenceLength })),
      starts: nodes.map(node => node.start),
    },
    tracks: others.map(track),
    offsets,
    stretches: Object.fromEntries(PLACED.map(key => [key, held.map(k => stretches[key][k])])),
    leadBp: others.map(p => walks.leadBp[p]),
    tailBp: others.map(p => walks.tailBp[p]),
  }
}

// The walks with no stretch in the window, by where each leaves the reference
// and rejoins it, as absentDepartures gives a cut's
export function departingRuns({ walks, departing }) {
  const drawn = new Set(walks.names)
  const rows = departing.names.map((_, i) => i).filter(i => !drawn.has(departing.names[i]))
  const { leavePos, rejoinPos, leaveReversed, rejoinReversed } = departing
  return {
    name: rows.map(i => departing.names[i]),
    from: rows.map(i => Math.min(leavePos[i], rejoinPos[i])),
    to: rows.map(i => Math.max(leavePos[i], rejoinPos[i])),
    own_bp: rows.map(i => departing.ownBp[i]),
    missing_bp: rows.map(i => departing.missingBp[i]),
    switch: rows.map(i => leaveReversed[i] !== rejoinReversed[i]),
  }
}
