// The one function R calls: JSON in, JSON out, every table columnar so
// jsonlite reads it straight into a data frame. Shapes come out as flattened
// polygons in sequenceTubeMap's draw order, panel by panel.
import './v8-host.mjs'
import './walks.js'
import './genes.js'

import { bpReadout, hollowCountText, hollowKeyText, hollowMarkText } from '@gmod/gfa-tabix/text'
import {
  FACET_GAP,
  FACET_LABEL_HEIGHT,
  curvePaths,
  flattenPath,
  isForwardIndex,
  layoutTopology,
  nodeOutlinePath,
  nodePixelCoordinatesInX,
  placeFacets,
  readColor,
  readMismatches,
  readTubeMapSpec,
} from '@jbrowse/tubemap-core'

function columns(names) {
  const table = {}
  for (const name of names) {
    table[name] = []
  }
  return table
}

function pushRow(table, row) {
  for (const key in table) {
    table[key].push(row[key] ?? null)
  }
}

const rectPoints = r => [
  [r.xStart, r.yStart],
  [r.xEnd + 1, r.yStart],
  [r.xEnd + 1, r.yEnd + 1],
  [r.xStart, r.yEnd + 1],
]

function counted(count, noun) {
  return `${count.toLocaleString('en-US')} ${noun}${count === 1 ? '' : 's'}`
}

const READ_FACET_NOUNS = { read_group: 'read group', sample_name: 'sample' }

function facetLabel(facet, panel) {
  if (facet.field === 'sample') {
    if ('reads' in facet) {
      return `Reads · ${counted(panel.readCount, 'read')}`
    }
    const name = facet.key === null ? 'No PanSN sample' : `Sample ${facet.key}`
    return `${name} · ${counted(panel.haplotypeCount, 'haplotype')}`
  }
  const noun = READ_FACET_NOUNS[facet.field]
  const name =
    facet.key === null
      ? `No ${noun}`
      : `${noun.charAt(0).toUpperCase()}${noun.slice(1)} ${facet.key}`
  return `${name} · ${counted(panel.readCount, 'read')}`
}

function pushVertices(table, points, dy) {
  for (const [x, y] of points) {
    table.x.push(x)
    table.y.push(dy(y))
  }
}

function trackShapes(layout, steps, emit) {
  const { rectangles, curves, turns } = layout.shapes
  for (const type of ['haplotype', 'read']) {
    for (const r of rectangles) {
      if (r.type === type) {
        emit(r.id, type, 'rectangle', rectPoints(r), r.reverse === true)
      }
    }
    for (const c of curvePaths(curves, type)) {
      emit(c.id, type, 'curve', flattenPath(c.path, steps))
    }
    for (const t of turns) {
      if (t.type === type) {
        emit(t.id, type, 'turn', flattenPath(t.path, steps))
      }
    }
  }
}

// The ruler track's node visits in ascending coordinate order, as
// sequenceTubeMap's drawRuler walks them
function rulerVisits(layout, emit) {
  if (layout.trackForRuler === undefined) {
    return
  }
  const track = layout.tracks.find(t => t.name === layout.trackForRuler)
  const steps = track.indexSequence
  let start = track.indexOfFirstBase ?? 0
  for (let i = 0; i < steps.length; i += 1) {
    const step = track.isCompletelyReverse ? steps.length - 1 - i : i
    const node = layout.nodes[Math.abs(steps[step])]
    const [left, right] = nodePixelCoordinatesInX(node)
    emit({
      track: track.name,
      node: node.name,
      start,
      length: node.sequenceLength,
      reverse: isForwardIndex(steps[step]) === Boolean(track.isCompletelyReverse),
      left,
      right,
    })
    start += node.sequenceLength
  }
}

const LAYOUT_CHAR_WIDTH = 8.401
const HOLLOW_FONT_SIZE = 12
const HOLLOW_LABELLED_FROM_BP = 1000

function hollowLabel(bp, roomPx) {
  return [hollowMarkText(bp), bpReadout(bp)].find(
    label => label.length * HOLLOW_FONT_SIZE * 0.6 <= roomPx,
  )
}

function hollowPixelWidth(bp) {
  return (
    LAYOUT_CHAR_WIDTH *
    Math.max(
      Math.log2(Math.max(bp, 2)),
      bp >= HOLLOW_LABELLED_FROM_BP ? hollowMarkText(bp).length : 0,
    )
  )
}

// A length-only node is drawn wide enough to say its length, not to scale,
// as pantubemap draws it. Its length stays its own, so the ruler counts it. A
// width by `value` draws it as wide as any other, and it merges with no other
function hollowBoxed(nodes, hollow, width = {}) {
  return nodes.map(node =>
    !hollow.has(node.name)
      ? node
      : 'value' in width
        ? { ...node, merge: false }
        : { ...node, boxWidth: hollowPixelWidth(node.sequenceLength ?? 0) },
  )
}

// Where each node given is drawn, merged into another or not: the x its first
// base starts at and the one its last ends at, `from` above `to` where the
// layout turned it around
function nodePlaces(arranged, nodes) {
  const lengthOf = new Map(nodes.map(n => [n.name, n.sequenceLength ?? n.seq?.length ?? 0]))
  const places = columns(['node', 'from', 'to'])
  for (const node of arranged.nodes) {
    if (node?.x !== undefined) {
      const [left, right] = nodePixelCoordinatesInX(node)
      const members = node.members.map(step => ({
        node: step.replace(/^-/, ''),
        turned: step.startsWith('-'),
      }))
      const total = members.reduce((sum, m) => sum + lengthOf.get(m.node), 0)
      let before = 0
      for (const { node: name, turned } of members) {
        const at = bp => left + (total === 0 ? 0 : (bp / total) * (right - left))
        const ends = [at(before), at(before + lengthOf.get(name))]
        const [from, to] = turned ? ends.reverse() : ends
        pushRow(places, { node: name, from, to })
        before += lengthOf.get(name)
      }
    }
  }
  return places
}

function keyStatus(walks = []) {
  return walks.length > 0 && walks.every(walk => walk.status === 'failed') ? 'failed' : 'tooLarge'
}

// A key's path as R indexes it: `reads.filter[0].gte` is `reads$filter[[1]]$gte`
const inR = path =>
  path.replaceAll('.', '$').replace(/\[(\d+)\]/g, (_, i) => `[[${Number(i) + 1}]]`)

// A refusal of tubemap-core's in R's words. R takes the reads' `data` out of
// their part before it gets here, so the layout does not list that key.
function refusalInR({ path, message }) {
  const part = path.slice(0, path.lastIndexOf('.'))
  const keys = part === 'reads' ? 'data, ' : ''
  return `\`${inR(path)}\` ${message
    .replace(`here: ${part} takes `, () => `here: \`${inR(part)}\` takes ${keys}`)
    .replace(/^takes an object/, 'takes a named list')}`
}

function checkSpec(spec) {
  const { problems } = readTubeMapSpec(spec)
  if (problems) {
    throw new Error(problems.map(refusalInR).join('; '))
  }
}

globalThis.tubemapLayout = function (requestJson) {
  const { nodes, tracks, reads, spec, steps, abridged, places } = JSON.parse(requestJson)
  checkSpec(spec)
  const hollow = new Set(
    nodes.filter(node => node.lengthOnly === true).map(node => node.name),
  )
  const boxed = hollowBoxed(nodes, hollow, spec.nodes?.encoding?.width)
  const arranged = layoutTopology(boxed, tracks, reads, spec)
  if (arranged === undefined) {
    return JSON.stringify(null)
  }
  const faceted = placeFacets(arranged, spec)
  // Unstranded, no read or band says which strand it is on
  const stranded = !(spec.transform ?? []).some(step => step.type === 'unstrand')

  // one row per polygon, its vertices in `x` and `y`, `n` of them each, so
  // R repeats a polygon's fields rather than parsing them once per vertex
  const shapes = columns(['panel', 'group', 'track_id', 'type', 'shape', 'n', 'reverse'])
  const shapeXY = { x: [], y: [] }
  const trackTable = columns([
    'id',
    'name',
    'type',
    'part',
    'source_track_id',
    'count',
    'width',
    'is_reverse',
    'mapping_quality',
    'sample_name',
    'read_group',
    'band_count',
    'band_label',
    'share',
    'read_color',
  ])
  const nodeTable = columns([
    'panel',
    'name',
    'x',
    'y',
    'pixel_width',
    'content_height',
    'left',
    'right',
    'seq',
    'sequence_length',
    'order',
    'abridged',
    'label',
  ])
  const outlines = columns(['panel', 'group', 'name', 'n', 'abridged'])
  const outlineXY = { x: [], y: [] }
  const mismatches = columns([
    'panel',
    'read_id',
    'type',
    'x',
    'x_end',
    'y',
    'height',
    'seq',
    'soft_clip',
  ])
  const panels = columns(['panel', 'label', 'top', 'bottom', 'offset_y', 'rule_y'])
  const ruler = columns(['track', 'node', 'start', 'length', 'reverse', 'left', 'right'])
  rulerVisits(faceted.panels[0].layout, row => pushRow(ruler, row))

  let group = 0
  const seenTracks = new Set()
  faceted.panels.forEach((p, i) => {
    const panel = i + 1
    const { layout, offsetY } = p
    const dy = y => y + offsetY
    trackShapes(layout, steps, (id, type, shape, points, reverse) => {
      group += 1
      pushRow(shapes, { panel, group, track_id: id, type, shape, n: points.length, reverse })
      pushVertices(shapeXY, points, dy)
    })
    for (const t of layout.tracks) {
      if (seenTracks.has(t.id)) {
        continue
      }
      seenTracks.add(t.id)
      const band = layout.bandMeta.get(t.id)
      const type = t.type ?? 'haplotype'
      const share = t.haplotypeShare
      const isReverse =
        type === 'read' && !stranded ? undefined : t.is_reverse
      pushRow(trackTable, {
        id: t.id,
        name: t.name ?? '',
        type,
        // a band of haplotypes is laid out as a read and drawn as a tube
        part: type === 'haplotype' || share !== undefined ? 'tubes' : 'reads',
        source_track_id: t.sourceTrackID,
        count: t.count,
        width: t.width,
        is_reverse: isReverse,
        mapping_quality: t.mapping_quality,
        sample_name: t.sample_name,
        read_group: t.read_group,
        band_count: band?.count,
        band_label: band?.label,
        share: share === undefined ? undefined : share.count / share.total,
        read_color:
          type === 'read' && share === undefined
            ? readColor({ ...t, is_reverse: isReverse })
            : undefined,
      })
    }
    layout.nodes.forEach(n => {
      if (n.x === undefined) {
        return
      }
      const [left, right] = nodePixelCoordinatesInX(n)
      const abridgedNode = hollow.has(n.name)
      pushRow(nodeTable, {
        panel,
        name: n.name,
        x: n.x,
        y: dy(n.y),
        pixel_width: n.pixelWidth,
        content_height: n.contentHeight,
        left,
        right,
        seq: n.seq,
        sequence_length: n.sequenceLength,
        order: n.order,
        abridged: abridgedNode,
        label: abridgedNode
          ? hollowLabel(n.sequenceLength, n.pixelWidth + 10)
          : undefined,
      })
      group += 1
      const points = flattenPath(nodeOutlinePath(n), steps)
      pushRow(outlines, { panel, group, name: n.name, n: points.length, abridged: abridgedNode })
      pushVertices(outlineXY, points, dy)
    })
    for (const m of readMismatches(layout)) {
      pushRow(mismatches, {
        panel,
        read_id: m.readId,
        type: m.type,
        x: m.x,
        x_end: m.xEnd,
        y: dy(m.y),
        height: m.height,
        seq: m.seq,
        soft_clip: m.softClip,
      })
    }
    const top = dy(layout.bounds.minY)
    pushRow(panels, {
      panel,
      label: p.facet === undefined ? null : facetLabel(p.facet, p),
      top,
      bottom: dy(layout.bounds.maxY),
      offset_y: offsetY,
      rule_y: top - FACET_LABEL_HEIGHT - FACET_GAP / 2,
    })
  })

  return JSON.stringify({
    bounds: faceted.bounds,
    shapes: { ...shapes, ...shapeXY },
    tracks: trackTable,
    nodes: nodeTable,
    outlines: { ...outlines, ...outlineXY },
    mismatches,
    panels,
    ruler,
    ...(places ? { places: nodePlaces(arranged, nodes) } : {}),
    length_only:
      hollow.size > 0
        ? {
            key: hollowKeyText('print', keyStatus(abridged?.walks)),
            count: abridged === undefined ? null : hollowCountText(abridged),
          }
        : null,
  })
}
