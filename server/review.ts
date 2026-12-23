import type { Diagram } from '../src/lib/diagrams.ts'

const pairs = <T>(items: T[]) => items.slice(1).map((item, index) => [items[index], item] as const)

/** Says in words what a diagram's shape claims, because false claims are easier to spot in words. */
export function describeDiagram(d: Diagram): string {
  switch (d.type) {
    case 'transform': return `One thing changes form in this order: ${d.stages.map((stage) => `${stage.label} (${stage.parts.join(', ')})`).join(' → ')}.`
    case 'cycle': return `A repeating loop: ${[...d.items, d.items[0]].join(' leads to ')}.`
    case 'map': return `Similar things sit close together. Groups: ${d.points.map((point) => `${point.label} is in "${point.group}"`).join('; ')}.`
    case 'graph': return `As "${d.xLabel}" increases from 0 to 100, "${d.yLabel}" goes: ${d.points.map((point) => `${point.y} at ${point.x}${point.label && ` (${point.label})`}`).join(', ')}. The numbers are only a sketch; judge the rises and falls.`
    case 'bars': return `Real amounts in ${d.unit || 'plain numbers'}: ${d.bars.map((bar) => `${bar.label} = ${bar.value}`).join('; ')}.`
    case 'share': return `Real shares of a whole: ${d.parts.map((part) => `${part.label} = ${part.value}`).join('; ')}.`
    case 'compare': return `${d.left} compared with ${d.right}. ${d.rows.map((row) => `${row.aspect}: ${d.left} = ${row.left}, ${d.right} = ${row.right}`).join('. ')}.`
    case 'layers': return `Stacked or nested from top to bottom: ${d.layers.map((layer) => (layer.note ? `${layer.label} (${layer.note})` : layer.label)).join(', then ')}.`
    case 'orbit': return `${d.bodies.map((body) => `${body} travels in a circle around ${d.center}`).join('. ')}. From nearest to farthest: ${d.bodies.join(', ')}.${d.motion && ` An arrow along the path is labelled "${d.motion}".`}${d.pull && ` An arrow towards ${d.center} is labelled "${d.pull}".`}`
    case 'tree': return `${d.nodes.slice(1).map((node) => `${node.label} is a part, kind or result of ${d.nodes[node.parent].label}`).join('. ')}.`
    case 'search': return `Binary search for ${d.target} in ${d.values.join(', ')}.`
    case 'timeline': return `Events in this order: ${d.events.map((event) => `${event.when}: ${event.label}`).join('; then ')}.`
    case 'network': return `Direct connections: ${d.edges.map(([from, to]) => `${d.nodes[from]} – ${d.nodes[to]}`).join('; ')}. Things travel: ${d.beats.filter((beat) => beat.focus.length > 1).map((beat) => pairs(beat.focus).map(([from, to]) => `${d.nodes[from]} to ${d.nodes[to]}`).join(', ')).join('; ')}.`
    case 'forces': return `Forces acting on ${d.object}: ${d.arrows.map((arrow) => `"${arrow.label}" pushes or pulls it ${arrow.direction} with strength ${arrow.strength} of 5`).join('; ')}.`
    case 'reaction': return `${d.inputs.join(' and ')} go into "${d.process}", and ${d.outputs.join(' and ')} come out.`
    case 'sort': return `Categories: ${d.items.map((item) => `${item.label} belongs in "${d.buckets[item.bucket]}"`).join('; ')}.`
  }
}

/** Asks for a fact check of a lesson's diagrams, kept separate from the request that drew them. */
export function buildReviewPrompt(items: { about: string; diagram: Diagram }[]) {
  return `You are a careful fact-checker for a learning app. Check what each diagram below tells a learner.

${items.map(({ about, diagram }, index) => `DIAGRAM ${index}
About: ${about}
Shape: ${describeDiagram(diagram)}
Captions: ${diagram.beats.map((beat) => beat.text).join(' ')}`).join('\n\n')}

For each diagram, first recall how this really works, without looking at the diagram. Then compare every part of the shape and captions with that.
A diagram is false if a learner would come away believing something untrue: the wrong thing circling the wrong centre, a wrong cause, steps in an impossible order, a curve going the wrong way, an incorrect number, or things in the wrong group.
In force diagrams, check every arrow: it must be a real force on that object, not a motion, a result or a thing, and it must point the way that force really acts.
Being simplified for learners does not excuse an untrue claim. But leaving details out, and using made-up example values, is fine.

Return JSON only, with one entry per diagram:
{"reviews":[{"diagram":0,"fact":"how it really works","conflict":"what in the diagram contradicts the fact, or none","verdict":"true or false"}]}
verdict is "false" when there is a conflict and "true" when there is none.`
}
