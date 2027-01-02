// @gmod/gfa-tabix's runs of a window as graph-fold's foldRuns takes them, each
// walk with where it starts on its contig
import { foldRunsInput } from '@gmod/gfa-tabix'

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

// Undefined where a walk has sequence that was not read, or the reference no
// walk in the window
export function foldInput(runs, anchor) {
  if (runs.walks.names[0] !== anchor || !readWhole(runs)) {
    return undefined
  }
  const { starts } = runs.walks
  const { reference, tracks, ...input } = foldRunsInput(runs)
  return {
    ...input,
    reference: {
      ...reference,
      track: { ...reference.track, indexOfFirstBase: reference.starts[0] ?? starts[0] },
    },
    tracks: tracks.map((track, t) => ({ ...track, indexOfFirstBase: starts[t + 1] })),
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
