/**
 * The diagrams a lesson can use. Each type shows a different kind of relationship, so the
 * picture itself carries meaning. Shared by the React app and the lesson server.
 */
interface Beat {
  text: string
  /** Indexes of the parts this step is about. */
  focus: number[]
  /** Only used by `search`: the value being checked. */
  mark?: number
}

type Shape =
  | { type: 'transform'; stages: { label: string; parts: string[] }[] }
  | { type: 'cycle'; items: string[] }
  | { type: 'map'; points: { label: string; x: number; y: number; group: string }[] }
  | { type: 'graph'; xLabel: string; yLabel: string; points: { x: number; y: number; label: string }[] }
  | { type: 'bars'; unit: string; bars: { label: string; value: number }[] }
  | { type: 'compare'; left: string; right: string; rows: { aspect: string; left: string; right: string }[] }
  | { type: 'layers'; layers: { label: string; note: string }[] }
  | { type: 'orbit'; center: string; bodies: string[]; motion: string; pull: string }
  | { type: 'tree'; nodes: { label: string; parent: number }[] }
  | { type: 'search'; values: number[]; target: number }
  | { type: 'timeline'; events: { when: string; label: string }[] }
  | { type: 'network'; nodes: string[]; edges: [number, number][] }
  | { type: 'forces'; object: string; surface: 'none' | 'ground' | 'water'; arrows: { label: string; direction: 'up' | 'down' | 'left' | 'right'; strength: number }[] }
  | { type: 'reaction'; inputs: string[]; process: string; outputs: string[] }
  | { type: 'sort'; buckets: string[]; items: { label: string; bucket: number }[] }
  | { type: 'share'; parts: { label: string; value: number }[] }

export type DiagramType = Shape['type']
/** `exact` means the numbers are real. Otherwise the diagram is labelled as a sketch. */
export type Diagram = Shape & { beats: Beat[]; exact?: boolean }
export type DiagramOf<T extends DiagramType> = Extract<Diagram, { type: T }>

type Raw = Record<string, unknown>
const isRecord = (value: unknown): value is Raw => Boolean(value) && typeof value === 'object' && !Array.isArray(value)

function text(value: unknown, max: number): string {
  const clean = typeof value === 'string' || typeof value === 'number' ? String(value).replace(/\s+/g, ' ').trim() : ''
  if (clean.length <= max) return clean
  const cut = clean.slice(0, max - 1)
  const space = cut.lastIndexOf(' ')
  return `${(space > max / 2 ? cut.slice(0, space) : cut).replace(/[,;:]$/, '')}…`
}
const records = (value: unknown, max: number) => (Array.isArray(value) ? value.filter(isRecord).slice(0, max) : [])
const strings = (value: unknown, max: number, length: number) => (Array.isArray(value) ? value.map((item) => text(item, length)).filter(Boolean).slice(0, max) : [])
const number = (value: unknown) => (typeof value === 'number' && Number.isFinite(value) ? value : null)
const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value))
const allLabelled = (items: { label: string }[]) => items.every((item) => item.label)

/**
 * Graphs are drawn from 0 to 100, but Gemini sometimes uses real units such as hours or years.
 * Those would be squashed into a corner or cut off, so stretch them to fill the space.
 * Heights keep their zero, so one twice as tall still looks twice as tall.
 */
function fitScale(values: number[], fromLowest: boolean) {
  const high = Math.max(...values)
  const low = fromLowest ? Math.min(...values) : 0
  if ((high > 25 && high <= 100) || high <= low) return (value: number) => clamp(value, 0, 100)
  return (value: number) => clamp(((value - low) / (high - low)) * (fromLowest ? 100 : 90), 0, 100)
}

function searchBeats(values: number[], target: number): Beat[] {
  const range = (low: number, high: number) => Array.from({ length: Math.max(0, high - low + 1) }, (_, index) => low + index)
  const beats: Beat[] = [{ text: `Find ${target} in this sorted list.`, focus: range(0, values.length - 1) }]
  let low = 0
  let high = values.length - 1
  while (low <= high) {
    const mid = Math.floor((low + high) / 2)
    const kept = range(low, high)
    if (values[mid] === target) {
      beats.push({ text: `Check the middle: ${values[mid]}. Found it.`, focus: [mid], mark: mid })
      return beats
    }
    const tooSmall = values[mid] < target
    beats.push({ text: `Check the middle: ${values[mid]}. Too ${tooSmall ? 'small, so drop it and everything left of it' : 'big, so drop it and everything right of it'}.`, focus: kept, mark: mid })
    if (tooSmall) low = mid + 1
    else high = mid - 1
  }
  beats.push({ text: `Nothing left to check, so ${target} isn’t in the list.`, focus: [] })
  return beats
}

/** Builds a search diagram whose steps are worked out from the data, so they are always right. */
export function searchDiagram(values: number[], target: number): Diagram {
  return { type: 'search', values, target, exact: true, beats: searchBeats(values, target) }
}

function parseShape(raw: Raw): { shape: Shape; count: number } | null {
  switch (raw.type) {
    case 'transform': {
      const stages = records(raw.stages, 5).map((stage) => ({ label: text(stage.label, 24), parts: strings(stage.parts, 8, 26) }))
      // One word becoming another, such as Dry to Wet, says nothing the sentence didn't.
      const trivial = stages.length === 2 && stages.every(({ parts }) => parts.length === 1 && !parts[0].includes(' '))
      return stages.length >= 2 && !trivial && stages.every((stage) => stage.label && stage.parts.length) ? { shape: { type: 'transform', stages }, count: stages.length } : null
    }
    case 'cycle': {
      const items = strings(raw.items, 6, 28)
      return items.length >= 3 ? { shape: { type: 'cycle', items }, count: items.length } : null
    }
    case 'map': {
      const points = records(raw.points, 9).flatMap((point) => {
        const x = number(point.x)
        const y = number(point.y)
        const label = text(point.label, 18)
        return x === null || y === null || !label ? [] : [{ label, x: clamp(x, 0, 100), y: clamp(y, 0, 100), group: text(point.group, 20) }]
      })
      return points.length >= 3 ? { shape: { type: 'map', points }, count: points.length } : null
    }
    case 'graph': {
      const read = records(raw.points, 7).flatMap((point) => {
        const x = number(point.x)
        const y = number(point.y)
        return x === null || y === null ? [] : [{ x, y, label: text(point.label, 22) }]
      })
      const fitX = fitScale(read.map((point) => point.x), true)
      const fitY = fitScale(read.map((point) => point.y), false)
      const points = read.map((point) => ({ ...point, x: fitX(point.x), y: fitY(point.y) })).sort((a, b) => a.x - b.x)
      const xLabel = text(raw.xLabel, 28)
      const yLabel = text(raw.yLabel, 28)
      const distinct = new Set(points.map((point) => point.x)).size === points.length
      return points.length >= 3 && distinct && xLabel && yLabel ? { shape: { type: 'graph', xLabel, yLabel, points }, count: points.length } : null
    }
    case 'bars': {
      const bars = records(raw.bars, 6).flatMap((bar) => {
        const value = number(bar.value)
        const label = text(bar.label, 26)
        return value === null || value < 0 || !label ? [] : [{ label, value }]
      })
      return bars.length >= 2 && bars.some((bar) => bar.value > 0) ? { shape: { type: 'bars', unit: text(raw.unit, 16), bars }, count: bars.length } : null
    }
    case 'compare': {
      const rows = records(raw.rows, 4).map((row) => ({ aspect: text(row.aspect, 20), left: text(row.left, 42), right: text(row.right, 42) }))
      const left = text(raw.left, 22)
      const right = text(raw.right, 22)
      return rows.length >= 2 && left && right && rows.every((row) => row.aspect && row.left && row.right) ? { shape: { type: 'compare', left, right, rows }, count: rows.length } : null
    }
    case 'layers': {
      const layers = records(raw.layers, 6).map((layer) => ({ label: text(layer.label, 24), note: text(layer.note, 38) }))
      return layers.length >= 3 && allLabelled(layers) ? { shape: { type: 'layers', layers }, count: layers.length } : null
    }
    case 'orbit': {
      const bodies = strings(raw.bodies, 3, 16)
      const center = text(raw.center, 14)
      // The likeliest mistake here is the Sun circling the Earth. The Sun only orbits the galaxy.
      const sunOrbits = bodies.some((body) => /^(the )?sun$/i.test(body)) && !/galaxy|milky|black hole|sagittarius/i.test(center)
      return bodies.length && center && !sunOrbits ? { shape: { type: 'orbit', center, bodies, motion: text(raw.motion, 20), pull: text(raw.pull, 20) }, count: bodies.length + 2 } : null
    }
    case 'tree': {
      const nodes = records(raw.nodes, 9).map((node, index) => ({ label: text(node.label, 24), parent: index === 0 ? -1 : number(node.parent) ?? 0 }))
      const valid = nodes.length >= 3 && allLabelled(nodes) && nodes.every((node, index) => index === 0 || (Number.isInteger(node.parent) && node.parent >= 0 && node.parent < index))
      return valid ? { shape: { type: 'tree', nodes }, count: nodes.length } : null
    }
    case 'search': {
      const values = (Array.isArray(raw.values) ? raw.values.map(number).filter((value): value is number => value !== null) : []).slice(0, 11).sort((a, b) => a - b)
      const target = number(raw.target)
      return values.length >= 5 && target !== null ? { shape: { type: 'search', values, target }, count: values.length } : null
    }
    case 'timeline': {
      const events = records(raw.events, 6).map((event) => ({ when: text(event.when, 16), label: text(event.label, 40) }))
      return events.length >= 3 && allLabelled(events) && events.every((event) => event.when) ? { shape: { type: 'timeline', events }, count: events.length } : null
    }
    case 'network': {
      const nodes = strings(raw.nodes, 7, 20)
      const edges = (Array.isArray(raw.edges) ? raw.edges : []).flatMap((edge): [number, number][] => {
        if (!Array.isArray(edge)) return []
        const [from, to] = edge as unknown[]
        const inRange = (value: unknown): value is number => Number.isInteger(value) && (value as number) >= 0 && (value as number) < nodes.length
        return inRange(from) && inRange(to) && from !== to ? [[from, to]] : []
      })
      return nodes.length >= 3 && edges.length >= 2 ? { shape: { type: 'network', nodes, edges }, count: nodes.length } : null
    }
    case 'forces': {
      const directions = ['up', 'down', 'left', 'right'] as const
      const arrows = records(raw.arrows, 4).flatMap((arrow) => {
        const direction = directions.find((item) => item === arrow.direction)
        const label = text(arrow.label, 22)
        return direction && label ? [{ label, direction, strength: clamp(number(arrow.strength) ?? 3, 1, 5) }] : []
      })
      const object = text(raw.object, 18)
      return arrows.length && object ? { shape: { type: 'forces', object, surface: raw.surface === 'ground' || raw.surface === 'water' ? raw.surface : 'none', arrows }, count: arrows.length } : null
    }
    case 'reaction': {
      const inputs = strings(raw.inputs, 4, 22)
      const outputs = strings(raw.outputs, 3, 22)
      const process = text(raw.process, 22)
      return inputs.length && outputs.length && process ? { shape: { type: 'reaction', inputs, process, outputs }, count: inputs.length + outputs.length + 1 } : null
    }
    case 'sort': {
      const buckets = strings(raw.buckets, 3, 20)
      const items = records(raw.items, 9).map((item) => ({ label: text(item.label, 18), bucket: number(item.bucket) ?? -1 })).filter((item) => item.label && Number.isInteger(item.bucket) && item.bucket >= 0 && item.bucket < buckets.length)
      return buckets.length >= 2 && items.length >= 3 ? { shape: { type: 'sort', buckets, items }, count: items.length } : null
    }
    case 'share': {
      const parts = records(raw.parts, 4).flatMap((part) => {
        const value = number(part.value)
        const label = text(part.label, 26)
        return value === null || value <= 0 || !label ? [] : [{ label, value }]
      })
      return parts.length >= 2 ? { shape: { type: 'share', parts }, count: parts.length } : null
    }
    default:
      return null
  }
}

/** Accepts only diagrams that can be drawn properly. No picture is better than a meaningless one. */
export function parseDiagram(raw: unknown): Diagram | null {
  if (!isRecord(raw)) return null
  const parsed = parseShape(raw)
  if (!parsed) return null
  // Bars and percentages read as facts, so invented numbers are not allowed there.
  if ((parsed.shape.type === 'bars' || parsed.shape.type === 'share') && raw.exact !== true) return null
  if (parsed.shape.type === 'search') return searchDiagram(parsed.shape.values, parsed.shape.target)
  const beats = records(raw.beats, 6).flatMap((beat) => {
    const caption = text(beat.text, 120)
    const focus = Array.isArray(beat.focus) ? beat.focus.filter((index): index is number => Number.isInteger(index) && index >= 0 && index < parsed.count) : []
    return caption && focus.length ? [{ text: caption, focus }] : []
  })
  return beats.length ? { ...parsed.shape, beats, exact: raw.exact === true } : null
}
