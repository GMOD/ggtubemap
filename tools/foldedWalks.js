// Where each haplotype's own bases lie on the nodes a fold drew. graph-fold
// says which folded nodes a walk steps and how many of its bases went to each,
// in order, so a walk is cut there. A stretch not read is the exception, a node
// of its own drawn apart from the sequence round it, and a walk with one is
// aligned to its folded track by the graph's nodes each folded node holds
const nodeName = step => (step.startsWith('-') ? step.slice(1) : step)
const isReversed = step => step.startsWith('-')

// What a bp costs on a folded node that holds it as something else, sequence
// merged into the reference or reference inside an insertion, against 1 on a
// node that does not hold it
const MERGED = 0.001

// The folded node each node of the reference is in, its offset there and the
// strand the reference reads it on
function referencePlaces(reference, backbone, lengthOf, foldedLength) {
  const places = new Map()
  let at = 0
  let start = 0
  let bp = 0
  for (const step of reference.sequence) {
    while (at < backbone.length - 1 && bp >= start + foldedLength.get(backbone[at])) {
      start += foldedLength.get(backbone[at])
      at += 1
    }
    const name = nodeName(step)
    places.set(name, { node: backbone[at], offset: bp - start, reversed: isReversed(step) })
    bp += lengthOf.get(name)
  }
  return places
}

// Steps in a row that can only have gone to one visit together: on one node of
// the reference and strand, or in the same branches, and any after them that
// the fold merged away
function groupSteps(steps, branchesHere) {
  const groups = []
  for (const step of steps) {
    const { place, isBackward, length } = step
    const branches = step.branches?.filter(name => branchesHere.has(name)).join(' ') ?? ''
    const isMerged = place === undefined && branches === ''
    const last = groups.at(-1)
    const isSame = last?.node === place?.node && last?.isBackward === isBackward
    const at = place && (isBackward ? -place.offset : place.offset)
    const goesBack = isSame && place !== undefined && at <= last.at
    const joins = last?.branches === branches && (isMerged || (isSame && !goesBack))
    const group = joins
      ? last
      : {
          steps: [],
          node: place?.node,
          isBackward,
          branches,
          holds: new Set(branches === '' ? [] : step.branches),
          goesBack,
          refBp: 0,
          ownBp: 0,
        }
    if (!joins) {
      groups.push(group)
    }
    group.steps.push(step)
    group.at = at ?? group.at
    group[place === undefined ? 'ownBp' : 'refBp'] += Math.max(length, 1)
  }
  return groups
}

const isOn = (node, isBackward, visit) => node === visit.node && isBackward === visit.reversed

function costOf({ node, isBackward, holds, refBp, ownBp }, visit) {
  return visit.isReference
    ? ownBp * MERGED + (isOn(node, isBackward, visit) ? 0 : refBp)
    : holds.has(visit.node)
      ? refBp * MERGED
      : refBp + ownBp
}

// The steps each visit holds: the least costly way through the visits that
// never goes back. A group that reads its node again is on the next visit where
// there is one, so it costs something to stay
function alignSteps(groups, visits) {
  const m = visits.length
  const cameFrom = new Int32Array(groups.length * m)
  let best = new Float64Array(m)
  let next = new Float64Array(m)
  groups.forEach((group, i) => {
    const toStay = group.goesBack ? group.refBp * MERGED : 0
    let least = 0
    for (let j = 0; j < m; j++) {
      const stays = best[j] + toStay
      const moves = j === 0 ? Infinity : best[least]
      next[j] = Math.min(stays, moves) + costOf(group, visits[j])
      cameFrom[i * m + j] = stays < moves ? j : least
      if (best[j] < best[least]) {
        least = j
      }
    }
    ;[best, next] = [next, best]
  })
  const held = visits.map(() => [])
  let at = best.reduce((least, cost, j) => (cost < best[least] ? j : least), 0)
  for (let i = groups.length - 1; i >= 0; i--) {
    held[at].push(groups[i].steps)
    at = cameFrom[i * m + at]
  }
  return held.map(parts => parts.reverse().flat())
}

// The steps each visit holds, by the bp graph-fold counts on it, or undefined
// where a visit would end inside a step
function cutSteps(steps, visits, counted) {
  const ends = visits.map(visit => visit.length)
  for (const { step, insertedBp, skippedBp, clippedBp } of counted) {
    ends[step] += insertedBp - skippedBp - clippedBp
  }
  const held = visits.map(() => [])
  let j = 0
  let left = ends[0]
  for (const step of steps) {
    while (left === 0 && j < visits.length - 1) {
      j += 1
      left = ends[j]
    }
    if (step.length > left) {
      return undefined
    }
    held[j].push(step)
    left -= step.length
  }
  return held
}

// A branch's node is as long as the allele drawn, which stands in a cluster
// for alleles of other lengths, so the walk's bases spread evenly over it
function branchStretch(steps, { reversed, length }) {
  const bp = steps.reduce((sum, step) => sum + step.length, 0)
  return bp === 0 ? [] : [{ length: bp, from: reversed ? length : 0, to: reversed ? 0 : length }]
}

// The steps on a node of the reference as stretches of it. Those merged away
// take the bases they stand in place of, or none, a point
function referenceStretches(steps, { node, reversed, length }) {
  const ahead = reversed ? -1 : 1
  const out = []
  let at
  let merged = 0
  // one that runs on from the last base for base is part of it
  const add = stretch => {
    const last = out.at(-1)
    const isWhole = s => (s.to - s.from) * ahead === s.length
    if (last?.to === stretch.from && isWhole(last) && isWhole(stretch)) {
      last.length += stretch.length
      last.to = stretch.to
    } else if (stretch.length > 0) {
      out.push(stretch)
    }
  }
  const mergeUpTo = end => {
    add({ length: merged, from: at ?? end, to: end })
    merged = 0
  }
  for (const { place, isBackward, length: bp } of steps) {
    const from = isOn(place?.node, isBackward, { node, reversed })
      ? place.offset + (reversed ? bp : 0)
      : undefined
    // reference the walk reads again is a copy too short to draw
    if (from === undefined || (at !== undefined && (from - at) * ahead < 0)) {
      merged += bp
    } else {
      mergeUpTo(from)
      at = from + ahead * bp
      add({ length: bp, from, to: at })
    }
  }
  mergeUpTo(at ?? (reversed ? length : 0))
  return out
}

function walkStretches(steps, { sequence, counted }, fold) {
  const { onBackbone, foldedLength, lengthOnly, canAlign } = fold
  if (sequence.length === 0) {
    return []
  }
  const visits = sequence.map(step => {
    const node = nodeName(step)
    return {
      node,
      reversed: isReversed(step),
      length: foldedLength.get(node),
      isReference: onBackbone.has(node),
    }
  })
  const cut = visits.some(v => lengthOnly.has(v.node))
    ? undefined
    : cutSteps(steps, visits, counted)
  if (cut === undefined && !canAlign) {
    return undefined
  }
  const branchesHere = new Set(visits.filter(v => !v.isReference).map(v => v.node))
  const held = cut ?? alignSteps(groupSteps(steps, branchesHere), visits)
  return visits.flatMap((visit, j) =>
    (visit.isReference ? referenceStretches : branchStretch)(held[j], visit).map(stretch => ({
      ...stretch,
      node: visit.node,
      reverse: visit.reversed,
    })),
  )
}

// A walk's steps but for those of its own before its first reference step and
// after its last that no folded node holds, and the bp of the first. graph-fold
// counts their bp as `outerBp`, which is on both ends together
function drawnSteps(steps, sequence, outerBp, onBackbone) {
  if (!(outerBp > 0) || sequence.length === 0) {
    return { drawn: steps, before: 0 }
  }
  const isReference = step => onBackbone.has(nodeName(step))
  const first = steps.findIndex(step => step.place !== undefined)
  const last = steps.reduce((at, step, i) => (step.place === undefined ? at : i), -1)
  const from = first > 0 && isReference(sequence[0]) ? first : 0
  const to = last >= 0 && isReference(sequence.at(-1)) ? last + 1 : steps.length
  const bpOf = part => part.reduce((sum, step) => sum + step.length, 0)
  return { drawn: steps.slice(from, to), before: bpOf(steps.slice(0, from)) }
}

// What each step of the graph is, looked up once for all the walks that take
// it: its bp, its place on the reference and the branches that hold its node
function stepReader(lengthOf, places, members, onBackbone) {
  const branchesOf = new Map()
  for (const [branch, held] of Object.entries(members)) {
    if (!onBackbone.has(branch)) {
      for (const name of held) {
        branchesOf.set(name, [...(branchesOf.get(name) ?? []), branch])
      }
    }
  }
  const known = new Map()
  return step => {
    let read = known.get(step)
    if (read === undefined) {
      const name = nodeName(step)
      const place = places.get(name)
      read = {
        length: lengthOf.get(name),
        place,
        isBackward: place && isReversed(step) !== place.reversed,
        branches: branchesOf.get(name),
      }
      known.set(step, read)
    }
    return read
  }
}

// Every walk whose index `isDrawn` takes but the reference, the first, as columns: from `start` on its
// contig, 0-based, `length` bases of `walk` lie on the folded `node` from the
// offset `from` to `to`, which counts down where the walk reads the node in
// `reverse`. A walk's stretches cover it but for sequence of its own past its
// ends that the fold draws nowhere, and one merged away has `from` equal to `to`. Undefined where one cannot be placed. `stepsOf` gives a walk's steps
function placedWalks(walks, result, isDrawn, fold, stepsOf) {
  const table = { walk: [], node: [], start: [], length: [], from: [], to: [], reverse: [] }
  for (const [w, walk] of walks.entries()) {
    if (w > 0 && isDrawn(w)) {
      const { track, steps, outerBp } = result.walks[w]
      const folded = { sequence: result.tracks[track].sequence, counted: steps }
      const { drawn, before } = drawnSteps(stepsOf(w), folded.sequence, outerBp, fold.onBackbone)
      const stretches = walkStretches(drawn, folded, fold)
      if (stretches === undefined) {
        return undefined
      }
      let start = (walk.indexOfFirstBase ?? 0) + before
      for (const stretch of stretches) {
        const row = { walk: walk.name, start, ...stretch }
        for (const key in table) {
          table[key].push(row[key])
        }
        start += stretch.length
      }
    }
  }
  return table
}

function foldedNodes(result) {
  const backbone = result.tracks[0].sequence
  return {
    backbone,
    onBackbone: new Set(backbone),
    foldedLength: new Map(result.nodes.map(n => [n.name, n.sequenceLength])),
    lengthOnly: new Set(result.nodes.filter(n => n.lengthOnly).map(n => n.name)),
  }
}

export function foldedWalks(nodes, walks, result, isDrawn) {
  const lengthOf = new Map(nodes.name.map((name, i) => [name, nodes.sequence_length[i]]))
  const fold = { ...foldedNodes(result), canAlign: true }
  const places = referencePlaces(walks[0], fold.backbone, lengthOf, fold.foldedLength)
  const stepOf = stepReader(lengthOf, places, result.members, fold.onBackbone)
  return placedWalks(walks, result, isDrawn, fold, w => walks[w].sequence.map(stepOf))
}

// The same table of walks folded from runs, `input` as foldRuns took them. A
// stretch of the reference is a step on each folded node it covers, and the bp
// of a walk's own between two stretches one more. The runs do not say which
// branch those went to, so a walk graph-fold's counts do not cut between two of
// them is not placed, and neither is any
export function foldedRuns({ reference, tracks, offsets, stretches, leadBp, tailBp }, result, isDrawn) {
  const fold = { ...foldedNodes(result), canAlign: false }
  const { backbone, foldedLength } = fold
  const starts = []
  let end = reference.starts[0]
  for (const node of backbone) {
    starts.push(end)
    end += foldedLength.get(node)
  }
  const nodeAt = position => {
    let low = 0
    let high = starts.length
    while (high - low > 1) {
      const middle = (low + high) >> 1
      if (starts[middle] <= position) {
        low = middle
      } else {
        high = middle
      }
    }
    return low
  }
  const own = length => (length > 0 ? [{ length }] : [])
  const covered = k => {
    const from = stretches.starts[k]
    const to = from + stretches.bp[k]
    const isBackward = stretches.against[k] !== 0
    const steps = []
    for (let i = nodeAt(from); i < starts.length && starts[i] < to; i++) {
      const start = Math.max(from, starts[i])
      const length = Math.min(to, starts[i] + foldedLength.get(backbone[i])) - start
      steps.push({
        length,
        place: { node: backbone[i], offset: start - starts[i], reversed: false },
        isBackward,
      })
    }
    return isBackward ? steps.reverse() : steps
  }
  const stepsOf = w => {
    const t = w - 1
    const steps = own(leadBp[t])
    for (let k = offsets[t]; k < offsets[t + 1]; k++) {
      steps.push(...own(stretches.offBefore[k]), ...covered(k))
    }
    return [...steps, ...own(tailBp[t])]
  }
  return placedWalks([reference.track, ...tracks], result, isDrawn, fold, stepsOf)
}
