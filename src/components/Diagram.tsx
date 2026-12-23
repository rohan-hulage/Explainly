import { useEffect, useRef, useState, type ReactNode } from 'react'
import { MotionConfig, motion, useInView, useReducedMotion } from 'motion/react'
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react'
import type { Diagram as DiagramData, DiagramOf, DiagramType } from '../lib/diagrams'

type State = 'active' | 'seen' | 'idle'
interface View { width: number; narrow: boolean; state: (index: number) => State; focus: number[]; mark?: number; step: number; last: boolean; moving: boolean }
type Props<T extends DiagramType> = { d: DiagramOf<T>; v: View }

const HUES = ['var(--d1)', 'var(--d2)', 'var(--d3)', 'var(--d4)']
const ease = { duration: 0.55, ease: [0.22, 1, 0.36, 1] as const }
const fade = (state: State, idle = 0.2) => ({ opacity: state === 'idle' ? idle : 1 })

function wrap(value: string, width: number, size: number) {
  const limit = Math.max(5, Math.floor(width / (size * 0.54)))
  const lines: string[] = []
  for (const word of value.split(' ')) {
    const current = lines.at(-1)
    if (current !== undefined && `${current} ${word}`.length <= limit) lines[lines.length - 1] = `${current} ${word}`
    else lines.push(word)
  }
  return lines
}

/** SVG text doesn't wrap by itself. `y` is the vertical middle of the whole block. */
function Label({ x, y, width, children, size: wanted = 13, anchor = 'middle', bold, muted, halo }: { x: number; y: number; width: number; children: string; size?: number; anchor?: 'start' | 'middle' | 'end'; bold?: boolean; muted?: boolean; halo?: boolean }) {
  // Shrink rather than clip when a single word is wider than its space.
  const longest = Math.max(...children.split(' ').map((word) => word.length))
  const size = Math.max(9, Math.min(wanted, width / (longest * 0.58)))
  const lines = wrap(children, width, size)
  const lineHeight = size * 1.22
  return (
    <text textAnchor={anchor} fontSize={size} fontWeight={bold ? 700 : 500} fill={muted ? 'var(--muted)' : 'var(--ink)'} stroke={halo ? 'var(--stage)' : undefined} strokeWidth={halo ? 5 : undefined} strokeLinejoin="round" paintOrder="stroke">
      {lines.map((line, index) => <tspan key={index} x={x} y={y + (index - (lines.length - 1) / 2) * lineHeight + size * 0.35}>{line}</tspan>)}
    </text>
  )
}

function Arrow({ x1, y1, x2, y2, color, width = 2.5 }: { x1: number; y1: number; x2: number; y2: number; color: string; width?: number }) {
  const angle = Math.atan2(y2 - y1, x2 - x1)
  const head = 5 + width * 1.6
  const wing = (turn: number) => `${x2 - head * Math.cos(angle + turn)},${y2 - head * Math.sin(angle + turn)}`
  return (
    <g>
      <line x1={x1} y1={y1} x2={x2 - Math.cos(angle) * head * 0.7} y2={y2 - Math.sin(angle) * head * 0.7} stroke={color} strokeWidth={width} strokeLinecap="round" />
      <polygon points={`${x2},${y2} ${wing(0.5)} ${wing(-0.5)}`} fill={color} />
    </g>
  )
}

function Transform({ d, v }: Props<'transform'>) {
  const rowHeight = v.narrow ? 74 : 62
  const left = v.narrow ? 12 : 138
  const room = v.width - left - 12
  return d.stages.map((stage, row) => {
    const state = v.state(row)
    const y = 14 + row * rowHeight + (v.narrow ? 40 : 24)
    const widths = stage.parts.map((part) => Math.max(34, part.length * 8 + 20))
    const total = widths.reduce((sum, width) => sum + width + 6, -6)
    const scale = Math.min(1, room / total)
    let x = left
    return (
      <motion.g key={row} initial={false} animate={fade(state)} transition={ease}>
        {v.narrow
          ? <Label x={12} y={y - 27} width={room} size={12} anchor="start" muted>{stage.label}</Label>
          : <Label x={12} y={y} width={112} size={13} anchor="start" muted>{stage.label}</Label>}
        {stage.parts.map((part, index) => {
          const width = widths[index] * scale
          const at = x
          x += (widths[index] + 6) * scale
          return (
            <motion.g key={index} initial={false} animate={state === 'idle' ? { y: -20 } : { y: 0 }} transition={{ ...ease, delay: state === 'active' ? index * 0.07 : 0 }}>
              <rect x={at} y={y - 17} width={width} height={34} rx={8} fill={state === 'active' ? 'var(--d1-soft)' : 'var(--surface)'} stroke={state === 'active' ? 'var(--d1)' : 'var(--line-strong)'} strokeWidth={1.5} />
              <text x={at + width / 2} y={y + 5} textAnchor="middle" fontSize={Math.max(9, 14 * Math.min(1, scale * 1.1))} fontWeight={700} fill="var(--ink)">{part}</text>
            </motion.g>
          )
        })}
      </motion.g>
    )
  })
}

function Cycle({ d, v }: Props<'cycle'>) {
  const count = d.items.length
  const radius = v.narrow ? 56 : 92
  const cx = v.width / 2
  const cy = 150
  const at = (index: number, r = radius) => {
    const angle = (index / count) * Math.PI * 2 - Math.PI / 2
    return { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle), cos: Math.cos(angle), sin: Math.sin(angle) }
  }
  // Always travel forwards, so finishing the loop doesn't look like rewinding it.
  const position = d.beats.slice(0, v.step + 1).reduce((total, beat) => {
    const next = beat.focus.at(-1) ?? 0
    return total + ((next - (total % count) + count) % count)
  }, 0)
  return (
    <>
      {d.items.map((_, index) => {
        const from = at(index + 0.13)
        const to = at(index + 0.87)
        const lit = v.state(index) !== 'idle'
        const tip = at(index + 0.87)
        const turn = ((index + 0.87) / count) * 360
        return (
          <motion.g key={index} initial={false} animate={{ opacity: lit ? 1 : 0.3 }}>
            <path d={`M${from.x} ${from.y}A${radius} ${radius} 0 0 1 ${to.x} ${to.y}`} fill="none" stroke={lit ? 'var(--d1)' : 'var(--line-strong)'} strokeWidth={2.5} />
            <polygon points="-5,-5 5,0 -5,5" fill={lit ? 'var(--d1)' : 'var(--line-strong)'} transform={`translate(${tip.x} ${tip.y}) rotate(${turn})`} />
          </motion.g>
        )
      })}
      <g transform={`translate(${cx} ${cy})`}>
        <motion.g initial={false} animate={{ rotate: (position / count) * 360 }} transition={{ duration: 0.9, ease: 'easeInOut' }}>
          <circle r={radius + 16} fill="none" stroke="transparent" />
          <circle cy={-radius} r={15} fill="var(--d2)" opacity={0.25} />
          <circle cy={-radius} r={8} fill="var(--d2)" />
        </motion.g>
      </g>
      {d.items.map((item, index) => {
        const point = at(index, radius + 22)
        const corner = v.narrow && Math.abs(point.cos) > 0.3
        if (corner) {
          // Phones have little room beside the ring, so these labels go above or below it.
          return (
            <motion.g key={item} initial={false} animate={fade(v.state(index), 0.4)}>
              <circle cx={at(index).x} cy={at(index).y} r={4.5} fill="var(--ink)" />
              <Label x={cx + Math.sign(point.cos) * (v.width / 4)} y={point.y + (point.sin < -0.3 ? -16 : 20)} width={v.width / 2 - 14} bold={v.state(index) === 'active'} halo>{item}</Label>
            </motion.g>
          )
        }
        const side = Math.abs(point.cos) > 0.3
        const width = side ? v.width / 2 - radius * Math.abs(point.cos) - 30 : 170
        return (
          <motion.g key={item} initial={false} animate={fade(v.state(index), 0.4)}>
            <circle cx={at(index).x} cy={at(index).y} r={4.5} fill="var(--ink)" />
            <Label x={point.x} y={point.y + (side ? 0 : point.sin * 6)} width={width} anchor={side ? (point.cos > 0 ? 'start' : 'end') : 'middle'} bold={v.state(index) === 'active'}>{item}</Label>
          </motion.g>
        )
      })}
    </>
  )
}

function MapDiagram({ d, v }: Props<'map'>) {
  const px = (x: number) => 40 + (x / 100) * (v.width - 80)
  const py = (y: number) => 256 - (y / 100) * 212
  const groups = [...new Set(d.points.map((point) => point.group))]
  const hue = (group: string) => HUES[groups.indexOf(group) % HUES.length]
  const placed: { x: number; y: number; w: number }[] = []
  const links = v.focus.slice(1).map((to, index) => [d.points[v.focus[index]], d.points[to]] as const)
  return (
    <>
      {[1, 2, 3, 4].map((line) => <g key={line} stroke="var(--line)"><line x1={12 + (line * (v.width - 24)) / 5} x2={12 + (line * (v.width - 24)) / 5} y1={12} y2={288} /><line x1={12} x2={v.width - 12} y1={12 + (line * 276) / 5} y2={12 + (line * 276) / 5} /></g>)}
      {groups.map((group) => {
        const members = d.points.filter((point) => point.group === group)
        if (!group || members.length < 2) return null
        const xs = members.map((point) => px(point.x))
        const ys = members.map((point) => py(point.y))
        const lit = d.points.some((point, index) => point.group === group && v.state(index) !== 'idle')
        return <motion.ellipse key={group} initial={false} animate={{ opacity: lit ? 0.14 : 0 }} cx={(Math.min(...xs) + Math.max(...xs)) / 2} cy={(Math.min(...ys) + Math.max(...ys)) / 2} rx={(Math.max(...xs) - Math.min(...xs)) / 2 + 26} ry={(Math.max(...ys) - Math.min(...ys)) / 2 + 24} fill={hue(group)} />
      })}
      {links.map(([from, to]) => <motion.line key={`${v.step}-${from.label}-${to.label}`} x1={px(from.x)} y1={py(from.y)} x2={px(to.x)} y2={py(to.y)} stroke="var(--ink)" strokeWidth={1.5} strokeDasharray="4 4" initial={{ opacity: 0 }} animate={{ opacity: 0.55 }} transition={{ delay: 0.3 }} />)}
      {d.points.map((point, index) => {
        const x = px(point.x)
        const width = point.label.length * 7.4
        const flip = x + 12 + width > v.width - 8
        let y = py(point.y)
        const left = flip ? x - 12 - width : x + 12
        while (placed.some((other) => Math.abs(other.y - y) < 15 && left < other.x + other.w && other.x < left + width)) y += 15
        placed.push({ x: left, y, w: width })
        const state = v.state(index)
        return (
          <motion.g key={index} initial={false} animate={fade(state)} transition={ease}>
            <motion.circle initial={false} animate={{ r: state === 'active' ? 8 : 6 }} cx={x} cy={py(point.y)} fill={hue(point.group)} stroke="var(--stage)" strokeWidth={2} />
            <Label x={flip ? x - 13 : x + 13} y={y} width={200} anchor={flip ? 'end' : 'start'} bold={state === 'active'} halo>{point.label}</Label>
          </motion.g>
        )
      })}
    </>
  )
}

function curve(points: { x: number; y: number }[]) {
  // Monotone cubic: smooth, but never invents peaks or dips between the points.
  const slopes = points.slice(1).map((point, index) => (point.y - points[index].y) / (point.x - points[index].x))
  const tangents = points.map((_, index) => {
    if (index === 0) return slopes[0]
    if (index === points.length - 1) return slopes[index - 1]
    const [a, b] = [slopes[index - 1], slopes[index]]
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b)
  })
  return points.slice(1).reduce((path, point, index) => {
    const from = points[index]
    const third = (point.x - from.x) / 3
    return `${path}C${from.x + third} ${from.y + tangents[index] * third} ${point.x - third} ${point.y - tangents[index + 1] * third} ${point.x} ${point.y}`
  }, `M${points[0].x} ${points[0].y}`)
}

function Graph({ d, v }: Props<'graph'>) {
  const left = 26
  const right = v.width - 26
  const points = d.points.map((point) => ({ x: left + 14 + (point.x / 100) * (right - left - 34), y: 228 - (point.y / 100) * 168 }))
  const reached = Math.max(left, ...points.filter((_, index) => v.state(index) !== 'idle').map((point) => point.x))
  const id = `clip-${d.xLabel}-${d.yLabel}-${v.width}`.replace(/[^a-z0-9]/gi, '')
  const path = curve(points)
  return (
    <>
      <Label x={left} y={18} width={v.width - 40} size={12} anchor="start" muted>{`↑ ${d.yLabel}`}</Label>
      <Label x={right} y={278} width={v.width - 40} size={12} anchor="end" muted>{`${d.xLabel} →`}</Label>
      <path d={`M${left} 34V256H${right}`} fill="none" stroke="var(--line-strong)" strokeWidth={1.5} />
      <clipPath id={id}><motion.rect x={0} y={0} height={300} initial={{ width: 0 }} animate={{ width: reached + 1 }} transition={{ duration: 1, ease: 'easeInOut' }} /></clipPath>
      <path d={path} fill="none" stroke="var(--line-strong)" strokeWidth={1.5} strokeDasharray="3 6" />
      <path d={path} fill="none" stroke="var(--d1)" strokeWidth={3} strokeLinecap="round" clipPath={`url(#${id})`} />
      {points.map((point, index) => {
        const state = v.state(index)
        // Put each label on the side of the point that the curve doesn't pass through.
        const before = points[index - 1] ?? point
        const after = points[index + 1] ?? point
        const falling = after.y > before.y
        const peak = before.y >= point.y && after.y >= point.y && index > 0 && index < points.length - 1
        const valley = before.y < point.y && after.y < point.y
        const atEdge = falling ? point.x > v.width - 110 : point.x < 100
        const above = peak || (!valley && !atEdge)
        const anchor = peak || valley ? 'middle' : falling === atEdge ? 'end' : 'start'
        return (
          <motion.g key={index} initial={false} animate={{ opacity: state === 'idle' ? 0 : 1 }} transition={{ delay: state === 'active' ? 0.6 : 0 }}>
            <circle cx={point.x} cy={point.y} r={state === 'active' ? 7 : 4.5} fill={state === 'active' ? 'var(--d2)' : 'var(--d1)'} stroke="var(--stage)" strokeWidth={2} />
            {d.points[index].label && <Label x={point.x} y={point.y + (above ? -17 : 19)} width={130} size={12} anchor={anchor} bold={state === 'active'} halo>{d.points[index].label}</Label>}
          </motion.g>
        )
      })}
    </>
  )
}

function Bars({ d, v }: Props<'bars'>) {
  const max = Math.max(...d.bars.map((bar) => bar.value))
  const room = v.width - 24 - 96
  return d.bars.map((bar, index) => {
    const state = v.state(index)
    const y = 18 + index * 50
    const width = Math.max(3, (bar.value / max) * room)
    return (
      <motion.g key={index} initial={false} animate={fade(state, 0.35)}>
        <Label x={12} y={y + 4} width={v.width} anchor="start" bold={state === 'active'}>{bar.label}</Label>
        <motion.rect x={12} y={y + 15} height={16} rx={4} initial={{ width: 0 }} animate={{ width: state === 'idle' ? 0 : width }} transition={{ duration: 0.9, ease: 'easeOut' }} fill={state === 'active' ? 'var(--d1)' : 'var(--d1-mid)'} />
        <motion.g initial={{ x: 0, opacity: 0 }} animate={state === 'idle' ? { x: 0, opacity: 0 } : { x: width, opacity: 1 }} transition={{ duration: 0.9, ease: 'easeOut' }}>
          <text x={20} y={y + 28} fontSize={13} fontWeight={700} fill="var(--ink)">{`${bar.value.toLocaleString()} ${d.unit}`}</text>
        </motion.g>
      </motion.g>
    )
  })
}

// Phones wrap to more lines, so each row needs more height there.
const compareRow = (narrow: boolean) => (narrow ? 92 : 72)

function Compare({ d, v }: Props<'compare'>) {
  const row = compareRow(v.narrow)
  const textAt = v.narrow ? 40 : 30
  const mid = v.width / 2
  const column = mid - 18
  return (
    <>
      <rect x={6} y={6} width={mid - 9} height={42 + d.rows.length * row} rx={14} fill="var(--d1)" opacity={0.1} />
      <rect x={mid + 3} y={6} width={mid - 9} height={42 + d.rows.length * row} rx={14} fill="var(--d3)" opacity={0.12} />
      <Label x={mid / 2} y={26} width={column} size={14} bold>{d.left}</Label>
      <Label x={mid * 1.5} y={26} width={column} size={14} bold>{d.right}</Label>
      {d.rows.map((item, index) => {
        const state = v.state(index)
        const y = 58 + index * row
        const hidden = state === 'idle'
        return (
          <g key={index}>
            <motion.g initial={false} animate={fade(state, 0.35)}><Label x={mid} y={y} width={180} size={11} muted halo>{item.aspect}</Label></motion.g>
            <motion.g initial={false} animate={{ x: hidden ? -24 : 0, opacity: hidden ? 0 : 1 }} transition={ease}><Label x={mid / 2} y={y + textAt} width={column - 14} bold={state === 'active'}>{item.left}</Label></motion.g>
            <motion.g initial={false} animate={{ x: hidden ? 24 : 0, opacity: hidden ? 0 : 1 }} transition={{ ...ease, delay: hidden ? 0 : 0.35 }}><Label x={mid * 1.5} y={y + textAt} width={column - 14} bold={state === 'active'}>{item.right}</Label></motion.g>
          </g>
        )
      })}
    </>
  )
}

const layerGap = (narrow: boolean) => (narrow ? 60 : 46)

function Layers({ d, v }: Props<'layers'>) {
  const slab = v.narrow ? Math.min(116, v.width * 0.3) : 220
  const skew = v.narrow ? 18 : 44
  const textWidth = v.narrow ? v.width - 10 - slab - skew - 26 : 400
  const gap = layerGap(v.narrow)
  const x = v.narrow ? 10 : Math.max(16, v.width / 2 - 270)
  const y = (index: number) => 14 + index * gap
  const face = (top: number) => `${x + skew},${top} ${x + slab + skew},${top} ${x + slab},${top + 30} ${x},${top + 30}`
  const active = v.focus.at(-1) ?? 0
  return (
    <>
      {d.layers.map((_, reversed) => {
        const index = d.layers.length - 1 - reversed
        const state = v.state(index)
        const layer = d.layers[index]
        const top = y(index)
        const color = state === 'active' ? 'var(--d1)' : 'var(--d1-mid)'
        return (
          <motion.g key={index} initial={false} animate={{ opacity: state === 'idle' ? 0.25 : 1, x: state === 'active' ? 10 : 0 }} transition={ease}>
            <polygon points={`${x},${top + 30} ${x + slab},${top + 30} ${x + slab},${top + 39} ${x},${top + 39}`} fill={color} />
            <polygon points={`${x + slab},${top + 30} ${x + slab + skew},${top} ${x + slab + skew},${top + 9} ${x + slab},${top + 39}`} fill={color} opacity={0.75} />
            <polygon points={face(top)} fill={state === 'active' ? 'var(--d1-soft)' : 'var(--surface)'} stroke={color} strokeWidth={1.5} strokeLinejoin="round" />
            <Label x={x + slab + skew + 14} y={layer.note ? top + 9 : top + 18} width={v.width - x - slab - skew - 26} anchor="start" bold>{layer.label}</Label>
            {layer.note && <Label x={x + slab + skew + 14} y={v.narrow ? top + 9 + wrap(layer.label, textWidth, 13).length * 8 + wrap(layer.note, textWidth, 10.5).length * 6.5 : top + 26} width={textWidth} size={v.narrow ? 10.5 : 12} anchor="start" muted>{layer.note}</Label>}
          </motion.g>
        )
      })}
      <motion.circle cx={x + (slab + skew) / 2 + 10} r={7} fill="var(--d2)" stroke="var(--stage)" strokeWidth={2} initial={false} animate={{ cy: y(active) + 15 }} transition={{ duration: 0.8, ease: 'easeInOut' }} />
    </>
  )
}

function Orbit({ d, v }: Props<'orbit'>) {
  const cx = v.width / 2
  const cy = 148
  const count = d.bodies.length
  const outer = Math.min(count === 1 ? 96 : 128, v.width / 2 - 14)
  const radius = (index: number) => (count === 1 ? outer : 62 + (index * (outer - 62)) / (count - 1))
  const [motionState, pullState] = [v.state(count), v.state(count + 1)]
  return (
    <>
      <circle cx={cx} cy={cy} r={34} fill="var(--d2)" opacity={0.18} />
      <circle cx={cx} cy={cy} r={24} fill="var(--d2)" />
      {d.bodies.map((body, index) => {
        const r = radius(index)
        const state = v.state(index)
        return (
          <g key={body}>
            <circle cx={cx} cy={cy} r={r} fill="none" stroke="var(--line-strong)" strokeDasharray="3 5" />
            <g transform={`translate(${cx} ${cy})`}>
              <motion.g initial={{ rotate: 40 + index * 110 }} animate={v.moving ? { rotate: 400 + index * 110 } : {}} transition={{ duration: 9 + index * 7, repeat: Infinity, ease: 'linear' }}>
                {/* Invisible, but keeps the rotation centred on the middle of the orbit. */}
                <circle r={r + 60} fill="none" stroke="transparent" />
                {index === 0 && d.motion && motionState !== 'idle' && <Arrow x1={11} y1={-r} x2={50} y2={-r} color="var(--d3)" width={3} />}
                {index === 0 && d.pull && pullState !== 'idle' && <Arrow x1={0} y1={-r + 11} x2={0} y2={-r + 34} color="var(--d4)" width={3} />}
                <circle cy={-r} r={state === 'active' ? 10 : 8} fill="var(--d1)" stroke="var(--stage)" strokeWidth={2} />
              </motion.g>
            </g>
            <Label x={cx} y={cy + r} width={140} size={12} bold={state === 'active'} halo>{body}</Label>
          </g>
        )
      })}
      <Label x={cx} y={cy + 36} width={120} size={12} bold halo>{d.center}</Label>
      {[[d.motion, 'var(--d3)', motionState], [d.pull, 'var(--d4)', pullState]].map(([label, color, state], index) => label && (
        <motion.g key={label} initial={false} animate={fade(state as State)}>
          <Arrow x1={12} x2={34} y1={18 + index * 22} y2={18 + index * 22} color={color} width={3} />
          <Label x={42} y={18 + index * 22} width={130} size={12} anchor="start">{label}</Label>
        </motion.g>
      ))}
    </>
  )
}

function treeLayout(nodes: { parent: number }[], narrow: boolean, width: number) {
  const depth: number[] = []
  nodes.forEach((node, index) => { depth[index] = index === 0 ? 0 : depth[node.parent] + 1 })
  const children = (index: number) => nodes.flatMap((node, child) => (child > 0 && node.parent === index ? [child] : []))
  const spots: { x: number; y: number }[] = []
  const levels = Math.max(...depth) + 1
  if (narrow) {
    let row = 0
    const visit = (index: number) => {
      spots[index] = { x: 16 + depth[index] * 30, y: 24 + row++ * 38 }
      children(index).forEach(visit)
    }
    visit(0)
    return { spots, height: row * 38 + 12, slot: 0 }
  }
  const leaves = nodes.filter((_, index) => !children(index).length).length
  const slot = (width - 24) / leaves
  let leaf = 0
  const visit = (index: number): number => {
    const kids = children(index).map(visit)
    const x = kids.length ? (kids[0] + kids[kids.length - 1]) / 2 : 12 + slot * (leaf++ + 0.5)
    spots[index] = { x, y: 32 + depth[index] * 92 }
    return x
  }
  visit(0)
  return { spots, height: levels * 92 - 28, slot }
}

function Tree({ d, v }: Props<'tree'>) {
  const { spots, slot } = treeLayout(d.nodes, v.narrow, v.width)
  const box = Math.min(150, slot - 10)
  return (
    <>
      {d.nodes.map((node, index) => {
        if (index === 0) return null
        const from = spots[node.parent]
        const to = spots[index]
        const path = v.narrow ? `M${from.x + 6} ${from.y + 14}V${to.y}H${to.x}` : `M${from.x} ${from.y + 20}C${from.x} ${from.y + 52} ${to.x} ${to.y - 52} ${to.x} ${to.y - 20}`
        return <motion.path key={index} d={path} fill="none" stroke="var(--d1)" strokeWidth={2} initial={{ pathLength: 0 }} animate={{ pathLength: v.state(index) === 'idle' ? 0 : 1 }} transition={ease} />
      })}
      {d.nodes.map((node, index) => {
        const state = v.state(index)
        const { x, y } = spots[index]
        const active = state === 'active'
        const width = v.narrow ? Math.min(v.width - x - 8, node.label.length * 7.6 + 22) : box
        return (
          <motion.g key={index} initial={false} animate={fade(state)} transition={{ ...ease, delay: active ? 0.2 : 0 }}>
            <rect x={v.narrow ? x : x - width / 2} y={y - (v.narrow ? 14 : 20)} width={width} height={v.narrow ? 28 : 40} rx={10} fill={active ? 'var(--d1-soft)' : 'var(--surface)'} stroke={active ? 'var(--d1)' : 'var(--line-strong)'} strokeWidth={1.5} />
            <Label x={v.narrow ? x + width / 2 : x} y={y} width={v.narrow ? 400 : width - 8} size={12.5} bold={active}>{node.label}</Label>
          </motion.g>
        )
      })}
    </>
  )
}

function SearchDiagram({ d, v }: Props<'search'>) {
  const gap = 5
  const cell = Math.min(54, (v.width - 24 + gap) / d.values.length - gap)
  const start = (v.width - d.values.length * (cell + gap) + gap) / 2
  const pointer = v.mark
  return (
    <>
      <Label x={v.width / 2} y={24} width={300} size={14} bold>{`Looking for ${d.target}`}</Label>
      {pointer !== undefined && <motion.g initial={false} animate={{ x: start + pointer * (cell + gap) + cell / 2 }} transition={{ duration: 0.6, ease: 'easeInOut' }}><Arrow x1={0} y1={46} x2={0} y2={70} color="var(--d2)" width={3} /></motion.g>}
      {d.values.map((value, index) => {
        const inPlay = v.focus.includes(index)
        const checked = pointer === index
        const found = checked && value === d.target
        return (
          <motion.g key={index} initial={false} animate={{ opacity: inPlay ? 1 : 0.22, y: inPlay ? 0 : 26 }} transition={ease}>
            <rect x={start + index * (cell + gap)} y={78} width={cell} height={48} rx={9} fill={found ? 'var(--d1)' : checked ? 'var(--d2-soft)' : 'var(--surface)'} stroke={found ? 'var(--d1)' : checked ? 'var(--d2)' : 'var(--line-strong)'} strokeWidth={checked ? 2.5 : 1.5} />
            <text x={start + index * (cell + gap) + cell / 2} y={107} textAnchor="middle" fontSize={cell < 30 ? 11 : 15} fontWeight={700} fill={found ? 'var(--surface)' : 'var(--ink)'}>{value}</text>
          </motion.g>
        )
      })}
    </>
  )
}

function Timeline({ d, v }: Props<'timeline'>) {
  const count = d.events.length
  const active = Math.max(...v.focus, 0)
  const slot = (v.width - 24) / count
  const x = (index: number) => 12 + slot * (index + 0.5)
  const y = (index: number) => 30 + index * 58
  return (
    <>
      <line {...(v.narrow ? { x1: 22, x2: 22, y1: y(0), y2: y(count - 1) } : { x1: x(0), x2: x(count - 1), y1: 110, y2: 110 })} stroke="var(--line-strong)" strokeWidth={3} />
      {v.narrow
        ? <motion.line x1={22} x2={22} y1={y(0)} initial={false} animate={{ y2: y(active) }} transition={{ duration: 0.8 }} stroke="var(--d1)" strokeWidth={4} />
        : <motion.line y1={110} y2={110} x1={x(0)} initial={false} animate={{ x2: x(active) }} transition={{ duration: 0.8 }} stroke="var(--d1)" strokeWidth={4} />}
      {d.events.map((event, index) => {
        const state = v.state(index)
        const above = index % 2 === 0
        return (
          <motion.g key={index} initial={false} animate={fade(state, 0.3)} transition={{ ...ease, delay: state === 'active' ? 0.4 : 0 }}>
            <circle cx={v.narrow ? 22 : x(index)} cy={v.narrow ? y(index) : 110} r={state === 'active' ? 10 : 7} fill={state === 'active' ? 'var(--d2)' : state === 'seen' ? 'var(--d1)' : 'var(--line-strong)'} stroke="var(--stage)" strokeWidth={3} />
            {v.narrow ? (
              <><Label x={46} y={y(index) - 9} width={260} size={12} anchor="start" muted>{event.when}</Label><Label x={46} y={y(index) + 10 + (wrap(event.label, v.width - 56, 13).length - 1) * 8} width={v.width - 56} anchor="start" bold={state === 'active'}>{event.label}</Label></>
            ) : (
              <><Label x={x(index)} y={above ? 134 : 86} width={slot} size={12} muted>{event.when}</Label><Label x={x(index)} y={above ? 62 : 162} width={Math.min(slot * 1.5, 190, 2 * Math.min(x(index), v.width - x(index)) - 12)} bold={state === 'active'}>{event.label}</Label></>
            )}
          </motion.g>
        )
      })}
    </>
  )
}

function networkLayout(d: DiagramOf<'network'>, narrow: boolean, width: number) {
  const depth = d.nodes.map(() => -1)
  depth[0] = 0
  const queue = [0]
  while (queue.length) {
    const node = queue.shift() as number
    for (const [a, b] of d.edges) {
      const other = a === node ? b : b === node ? a : -1
      if (other >= 0 && depth[other] < 0) { depth[other] = depth[node] + 1; queue.push(other) }
    }
  }
  const levels = Math.max(...depth) + 1
  const columns = Array.from({ length: levels }, (_, level) => depth.flatMap((value, index) => (Math.max(value, 0) === level ? [index] : [])))
  const height = narrow ? levels * 82 + 4 : 260
  const spots: { x: number; y: number }[] = []
  columns.forEach((column, level) => column.forEach((node, row) => {
    const along = (level + 0.5) / levels
    const across = (row + 0.5) / column.length
    spots[node] = narrow ? { x: across * width, y: along * height } : { x: along * width, y: across * height }
  }))
  const crowd = Math.max(...columns.map((column) => column.length))
  return { spots, height, box: Math.min(118, width / (narrow ? crowd : levels) - 14) }
}

function Network({ d, v }: Props<'network'>) {
  const { spots, box } = networkLayout(d, v.narrow, v.width)
  const route = v.focus.map((index) => spots[index])
  const onRoute = (a: number, b: number) => v.focus.some((node, index) => index > 0 && ((v.focus[index - 1] === a && node === b) || (v.focus[index - 1] === b && node === a)))
  return (
    <>
      {d.edges.map(([a, b], index) => <line key={index} x1={spots[a].x} y1={spots[a].y} x2={spots[b].x} y2={spots[b].y} stroke={onRoute(a, b) ? 'var(--d1)' : 'var(--line-strong)'} strokeWidth={onRoute(a, b) ? 3 : 2} />)}
      {route.length > 1 && v.moving && [0, 1, 2].map((packet) => (
        <motion.circle key={`${v.step}-${packet}`} r={6} fill="var(--d2)" stroke="var(--stage)" strokeWidth={2} initial={{ cx: route[0].x, cy: route[0].y, opacity: 0 }} animate={{ cx: route.map((spot) => spot.x), cy: route.map((spot) => spot.y), opacity: 1 }} transition={{ duration: route.length * 0.6, delay: packet * 0.22, repeat: Infinity, repeatDelay: 0.9, ease: 'linear', opacity: { duration: 0.1, delay: packet * 0.22 } }} />
      ))}
      {d.nodes.map((node, index) => {
        const active = v.state(index) === 'active'
        return (
          <motion.g key={index} initial={false} animate={fade(v.state(index), 1)}>
            <rect x={spots[index].x - box / 2} y={spots[index].y - 24} width={box} height={48} rx={12} fill={active ? 'var(--d1-soft)' : 'var(--surface)'} stroke={active ? 'var(--d1)' : 'var(--line-strong)'} strokeWidth={1.5} />
            <Label x={spots[index].x} y={spots[index].y} width={box - 8} size={12.5} bold={active}>{node}</Label>
          </motion.g>
        )
      })}
    </>
  )
}

function Forces({ d, v }: Props<'forces'>) {
  const cx = v.width / 2
  const cy = 145
  const unit = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] } as const
  const net = d.arrows.reduce((sum, arrow) => [sum[0] + unit[arrow.direction][0] * arrow.strength, sum[1] + unit[arrow.direction][1] * arrow.strength], [0, 0])
  const all = d.arrows.every((_, index) => v.state(index) !== 'idle')
  // Once every force is shown, the object moves the way the total push sends it.
  const drift = all && v.last ? { x: Math.sign(net[0]) * 26, y: d.surface === 'ground' && net[1] > 0 ? 0 : Math.sign(net[1]) * 16 } : { x: 0, y: 0 }
  const reach = v.narrow ? 7 : 11
  return (
    <>
      {d.surface === 'water' && <rect x={0} y={cy + 2} width={v.width} height={160} fill="var(--d3)" opacity={0.16} />}
      {d.surface === 'ground' && <line x1={16} x2={v.width - 16} y1={cy + 28} y2={cy + 28} stroke="var(--line-strong)" strokeWidth={4} strokeLinecap="round" />}
      <motion.g initial={false} animate={drift} transition={{ duration: 1.6, delay: 0.5, ease: 'easeInOut' }}>
        {d.arrows.map((arrow, index) => {
          const [ux, uy] = unit[arrow.direction]
          const twins = d.arrows.map((_, other) => other).filter((other) => d.arrows[other].direction === arrow.direction)
          const offset = (twins.indexOf(index) - (twins.length - 1) / 2) * (uy ? 70 : 46)
          const length = 20 + arrow.strength * reach
          const sx = cx + ux * 58 + (uy ? offset : 0)
          const sy = cy + uy * 28 + (ux ? offset : 0)
          const state = v.state(index)
          return (
            <motion.g key={index} initial={false} animate={{ opacity: state === 'idle' ? 0 : 1 }} transition={ease}>
              <Arrow x1={sx} y1={sy} x2={sx + ux * length} y2={sy + uy * length} color={HUES[index]} width={5} />
              {uy
                ? <Label x={sx} y={sy + uy * (length + 14)} width={v.width / 2} bold={state === 'active'} halo>{arrow.label}</Label>
                : <Label x={sx + ux * 4} y={sy - 15} width={v.width / 2 - 66} size={12} anchor={ux < 0 ? 'end' : 'start'} bold={state === 'active'} halo>{arrow.label}</Label>}
            </motion.g>
          )
        })}
        <rect x={cx - 56} y={cy - 26} width={112} height={52} rx={12} fill="var(--surface)" stroke="var(--ink)" strokeWidth={2} />
        <Label x={cx} y={cy} width={104} bold>{d.object}</Label>
      </motion.g>
    </>
  )
}

const reactionHeight = (d: DiagramOf<'reaction'>) => Math.max(170, Math.max(d.inputs.length, d.outputs.length) * 78 + 24)

function Reaction({ d, v }: Props<'reaction'>) {
  const cx = v.width / 2
  const cy = reactionHeight(d) / 2
  const edge = v.narrow ? Math.min(46, v.width * 0.19) : 96
  const ring = v.narrow ? Math.min(38, cx - edge * 2 + 4) : 48
  const core = d.inputs.length
  const spread = (index: number, count: number) => cy + (index - (count - 1) / 2) * (count > 3 ? 64 : 78)
  const coreState = v.state(core)
  const side = (labels: string[], x: number, incoming: boolean) => labels.map((label, index) => {
    const state = v.state(incoming ? index : core + 1 + index)
    const y = spread(index, labels.length)
    const color = incoming ? 'var(--d3)' : 'var(--d2)'
    const [from, to] = incoming ? [{ x: x + 16, y: y - 10 }, { x: cx - ring, y: cy }] : [{ x: cx + ring, y: cy }, { x: x - 16, y: y - 10 }]
    const path = `M${from.x} ${from.y}C${(from.x + to.x) / 2} ${from.y} ${(from.x + to.x) / 2} ${to.y} ${to.x} ${to.y}`
    return (
      <motion.g key={`${incoming}-${label}`} initial={false} animate={fade(state)} transition={{ ...ease, delay: incoming ? 0 : 0.3 }}>
        <motion.path d={path} fill="none" stroke={color} strokeWidth={3} strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: state === 'idle' ? 0 : 1 }} transition={{ duration: 0.8 }} />
        <circle cx={x} cy={y - 10} r={12} fill={color} />
        <Label x={x} y={y + 14} width={edge * 2 - 8} size={12.5} bold={state === 'active'} halo>{label}</Label>
      </motion.g>
    )
  })
  return (
    <>
      {side(d.inputs, edge, true)}
      {side(d.outputs, v.width - edge, false)}
      <motion.g initial={false} animate={{ scale: coreState === 'active' && v.moving ? [1, 1.07, 1] : 1, opacity: coreState === 'idle' ? 0.5 : 1 }} transition={{ duration: 1.1, repeat: coreState === 'active' && v.moving ? Infinity : 0 }}>
        <circle cx={cx} cy={cy} r={ring} fill="var(--d1-soft)" stroke="var(--d1)" strokeWidth={2.5} />
        <Label x={cx} y={cy} width={ring * 2 - 12} bold>{d.process}</Label>
      </motion.g>
    </>
  )
}

function Sort({ d, v }: Props<'sort'>) {
  const slot = (v.width - 24) / d.buckets.length
  const per = v.narrow ? 3 : 5
  const rows = Math.ceil(d.items.length / per)
  const floor = rows * 38 + 24
  const deepest = Math.max(...d.buckets.map((_, bucket) => d.items.filter((item) => item.bucket === bucket).length))
  const depth = deepest * 32 + 16
  const chip = Math.min(130, slot - 22, (v.width - 24) / per - 6)
  return (
    <>
      {d.buckets.map((bucket, index) => {
        const x = 12 + index * slot
        return (
          <g key={bucket}>
            <path d={`M${x + 5} ${floor}V${floor + depth}Q${x + 5} ${floor + depth + 8} ${x + 13} ${floor + depth + 8}H${x + slot - 13}Q${x + slot - 5} ${floor + depth + 8} ${x + slot - 5} ${floor + depth}V${floor}`} fill="none" stroke={HUES[index]} strokeWidth={2.5} strokeLinecap="round" />
            <Label x={x + slot / 2} y={floor + depth + 26} width={slot - 8} bold>{bucket}</Label>
          </g>
        )
      })}
      {d.items.map((item, index) => {
        const row = Math.floor(index / per)
        const inRow = Math.min(per, d.items.length - row * per)
        const waiting = { x: v.width / 2 + ((index % per) - (inRow - 1) / 2) * (chip + 6), y: 20 + row * 38 }
        const depthInBucket = d.items.slice(0, index).filter((other) => other.bucket === item.bucket).length
        const sorted = { x: 12 + (item.bucket + 0.5) * slot, y: floor + depth - 10 - depthInBucket * 32 }
        const state = v.state(index)
        const spot = state === 'idle' ? waiting : sorted
        return (
          <motion.g key={index} initial={{ x: waiting.x, y: waiting.y }} animate={{ x: spot.x, y: spot.y }} transition={{ type: 'spring', stiffness: 90, damping: 15, delay: state === 'active' ? v.focus.indexOf(index) * 0.18 : 0 }}>
            <rect x={-chip / 2} y={-14} width={chip} height={28} rx={8} fill="var(--surface)" stroke={state === 'idle' ? 'var(--line-strong)' : HUES[item.bucket]} strokeWidth={1.5} />
            <Label x={0} y={0} width={400} size={Math.min(12.5, (chip - 6) / (item.label.length * 0.54))}>{item.label}</Label>
          </motion.g>
        )
      })}
    </>
  )
}

function Share({ d, v }: Props<'share'>) {
  const total = d.parts.reduce((sum, part) => sum + part.value, 0)
  const ends = d.parts.map((_, index) => Math.round((d.parts.slice(0, index + 1).reduce((sum, part) => sum + part.value, 0) / total) * 100))
  const size = v.narrow ? 14 : 21
  const left = v.narrow ? 8 : Math.max(16, v.width / 2 - 230)
  const legend = left + size * 10 + (v.narrow ? 12 : 40)
  return (
    <>
      {Array.from({ length: 100 }, (_, dot) => {
        const part = ends.findIndex((end) => dot < end)
        const state = v.state(part)
        const offset = dot - (ends[part - 1] ?? 0)
        return <motion.circle key={dot} cx={left + (dot % 10) * size + size / 2} cy={16 + Math.floor(dot / 10) * size + size / 2} r={size * 0.38} initial={false} animate={{ fill: state === 'idle' ? 'var(--line)' : HUES[part], opacity: state === 'seen' && !v.last ? 0.55 : 1 }} transition={{ duration: 0.25, delay: state === 'active' ? Math.min(offset * 0.012, 0.9) : 0 }} />
      })}
      {d.parts.map((part, index) => (
        <motion.g key={index} initial={false} animate={fade(v.state(index), 0.3)}>
          <circle cx={legend + 6} cy={28 + index * 46} r={6} fill={HUES[index]} />
          <Label x={legend + 20} y={22 + index * 46} width={v.width - legend - 24} size={15} anchor="start" bold>{`${Math.round((part.value / total) * 100)}%`}</Label>
          <Label x={legend + 20} y={v.narrow ? 43 + index * 46 : 40 + index * 46} width={v.width - legend - 24} size={12} anchor="start" muted>{part.label}</Label>
        </motion.g>
      ))}
    </>
  )
}

function draw(d: DiagramData, v: View): { height: number; art: ReactNode } {
  switch (d.type) {
    case 'transform': return { height: 14 + d.stages.length * (v.narrow ? 74 : 62), art: <Transform d={d} v={v} /> }
    case 'cycle': return { height: 300, art: <Cycle d={d} v={v} /> }
    case 'map': return { height: 300, art: <MapDiagram d={d} v={v} /> }
    case 'graph': return { height: 294, art: <Graph d={d} v={v} /> }
    case 'bars': return { height: d.bars.length * 50 + 14, art: <Bars d={d} v={v} /> }
    case 'compare': return { height: 54 + d.rows.length * compareRow(v.narrow), art: <Compare d={d} v={v} /> }
    case 'layers': return { height: d.layers.length * layerGap(v.narrow) + 26, art: <Layers d={d} v={v} /> }
    case 'orbit': return { height: 300, art: <Orbit d={d} v={v} /> }
    case 'tree': return { height: treeLayout(d.nodes, v.narrow, v.width).height, art: <Tree d={d} v={v} /> }
    case 'search': return { height: 164, art: <SearchDiagram d={d} v={v} /> }
    case 'timeline': return { height: v.narrow ? d.events.length * 58 + 6 : 200, art: <Timeline d={d} v={v} /> }
    case 'network': return { height: networkLayout(d, v.narrow, v.width).height, art: <Network d={d} v={v} /> }
    case 'forces': return { height: 290, art: <Forces d={d} v={v} /> }
    case 'reaction': return { height: reactionHeight(d), art: <Reaction d={d} v={v} /> }
    case 'sort': {
      const rows = Math.ceil(d.items.length / (v.narrow ? 3 : 5))
      const deepest = Math.max(...d.buckets.map((_, bucket) => d.items.filter((item) => item.bucket === bucket).length))
      return { height: rows * 38 + 24 + deepest * 32 + 62, art: <Sort d={d} v={v} /> }
    }
    case 'share': return { height: Math.max(v.narrow ? 170 : 240, d.parts.length * 46 + 20), art: <Share d={d} v={v} /> }
  }
}

const showsNumbers = (d: DiagramData) => ['graph', 'bars', 'share', 'map'].includes(d.type)

export function Diagram({ diagram }: { diagram: DiagramData }) {
  const frame = useRef<HTMLDivElement>(null)
  const inView = useInView(frame, { amount: 0.4 })
  const reduced = useReducedMotion() ?? false
  const [width, setWidth] = useState(0)
  const [step, setStep] = useState(0)
  const [wantsPlay, setWantsPlay] = useState(true)
  const beats = diagram.beats
  const last = step === beats.length - 1
  const playing = wantsPlay && !last && !reduced
  const beat = beats[step]

  useEffect(() => {
    const element = frame.current
    if (!element) return
    const observer = new ResizeObserver(([entry]) => setWidth(Math.round(entry.contentRect.width)))
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!playing || !inView) return
    const timer = window.setTimeout(() => setStep(step + 1), 1500 + beat.text.length * 45)
    return () => window.clearTimeout(timer)
  }, [playing, inView, step, beat])

  function go(next: number) {
    setWantsPlay(false)
    setStep(next)
  }

  const seen = new Set(beats.slice(0, step + 1).flatMap((item) => item.focus))
  const mentioned = new Set(beats.flatMap((item) => item.focus))
  const view: View = {
    width,
    narrow: width < 460,
    focus: beat.focus,
    mark: beat.mark,
    step,
    last,
    moving: inView && !reduced,
    state: (index) => (beat.focus.includes(index) ? 'active' : seen.has(index) || !mentioned.has(index) ? 'seen' : 'idle'),
  }
  const picture = width > 0 ? draw(diagram, view) : null

  return (
    <MotionConfig reducedMotion="user">
      <figure className="diagram">
        <div ref={frame} style={{ minHeight: picture ? undefined : 240 }}>
          {picture && <svg width={width} height={picture.height} viewBox={`0 0 ${width} ${picture.height}`} role="img" aria-label={beats.map((item) => item.text).join(' ')} className="block">{picture.art}</svg>}
        </div>
        <figcaption>
          <p className="flex min-h-[40px] flex-[1_1_210px] items-center text-[14px] font-medium leading-snug text-ink">{beat.text}</p>
          {beats.length > 1 && (
            <div className="flex items-center gap-1">
              <button type="button" className="diagram-button" disabled={step === 0} onClick={() => go(step - 1)} aria-label="Previous step"><ChevronLeft size={16} /></button>
              <span className="min-w-[34px] text-center text-[12px] tabular-nums text-muted">{step + 1}/{beats.length}</span>
              <button type="button" className="diagram-button" disabled={last} onClick={() => go(step + 1)} aria-label="Next step"><ChevronRight size={16} /></button>
              {last
                ? <button type="button" className="diagram-button" onClick={() => { setStep(0); setWantsPlay(true) }} aria-label="Replay"><RotateCcw size={14} /></button>
                : !reduced && <button type="button" className="diagram-button" onClick={() => setWantsPlay(!wantsPlay)} aria-label={playing ? 'Pause' : 'Play'}>{playing ? <Pause size={14} /> : <Play size={14} />}</button>}
            </div>
          )}
        </figcaption>
        {showsNumbers(diagram) && !diagram.exact && <p className="mt-1 text-[11px] text-muted">A sketch of the idea, not measured data.</p>}
      </figure>
    </MotionConfig>
  )
}
