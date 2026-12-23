import type { Difficulty } from '../src/types/learning.ts'

export const intents = ['overview', 'process', 'reason', 'compare', 'example'] as const

export interface LessonRequest { topic: string; slug: string; level: Difficulty; intent: (typeof intents)[number] }

/** The main diagram another level of the same topic already uses. */
export interface UsedDiagram { level: Difficulty; type: string; beats: string[] }

/** What the main diagram should answer at each level, so moving up a level shows something new. */
const DIAGRAM_GOALS: Record<Difficulty, string> = {
  Beginner: 'WHAT HAPPENS. Show the one core idea with 2-4 familiar parts, everyday words and 2-3 beats. Often transform, cycle, forces, map, sort or reaction.',
  Intermediate: 'HOW IT WORKS INSIDE. Open up the mechanism a beginner would not see: the named parts, the order they act in and how they affect each other, using proper terms and 3-5 beats. Often network, layers, timeline, tree or cycle.',
  Advanced: 'WHAT IT DEPENDS ON. Show how the outcome changes with conditions: a quantitative relationship, trade-off, limit, failure or edge case, using precise terms and 3-5 beats. Often graph, compare, bars or tree. Do not retell the basic process.',
}

const DIAGRAM_RULES = `First decide what kind of relationship the idea is, then pick the matching type.
The shape itself states facts, so every one of them must be true in reality: what circles what, what comes first, what contains what, what is sent where, which way each force points, where a curve rises or falls. Before writing each diagram, say in words what its shape claims. If any part is false or only roughly true, choose another type. A true diagram of a different type always beats a false one of a tempting type.
Fields per type:
- {"type":"transform","stages":[{"label":"Your text","parts":["The cat"]},{"label":"Tokens","parts":["The","cat"]}]} the same thing changing form. parts are the literal content at that stage, never descriptions of it.
- {"type":"cycle","items":["Evaporation","Clouds","Rain"]} something that truly returns to its start, where each item directly leads to the next. A process with an end is a timeline or transform.
- {"type":"map","points":[{"label":"kitten","x":20,"y":70,"group":"animals"}]} closeness means similarity. x and y from 0 to 100, at least 15 apart, 5-8 points in 2-3 groups.
- {"type":"graph","xLabel":"Time","yLabel":"Speed","points":[{"x":0,"y":10,"label":"Start"}]} how one quantity changes with another. x and y from 0 to 100. The rises, falls and peaks must match reality.
- {"type":"bars","unit":"days","bars":[{"label":"Earth","value":365}]} comparing real amounts.
- {"type":"share","parts":[{"label":"Nitrogen","value":78}]} parts of a whole, 2-4 parts.
- {"type":"compare","left":"TCP","right":"UDP","rows":[{"aspect":"Lost data","left":"Sent again","right":"Ignored"}]} two alternatives, 2-4 rows.
- {"type":"layers","layers":[{"label":"Crust","note":"Solid rock"}]} things really stacked or nested, in their true order, top to bottom.
- {"type":"orbit","center":"Sun","bodies":["Earth"],"motion":"Forward motion","pull":"Gravity"} ONLY when every body really travels around the centre. The larger object is the centre: the Earth never goes in the centre with the Sun as a body. Being near, pulling on or affecting the centre is not orbiting it. If only some of the objects orbit, leave the others out or use another type. In beats, focus indexes are the bodies, then motion, then pull.
- {"type":"tree","nodes":[{"label":"Animals","parent":-1},{"label":"Mammals","parent":0}]} one thing splitting into others. A parent always comes before its children.
- {"type":"search","values":[2,5,8,12,16],"target":12} binary search over sorted numbers only.
- {"type":"timeline","events":[{"when":"1969","label":"Moon landing"}]} dated or ordered events.
- {"type":"network","nodes":["Phone","Tower","Server"],"edges":[[0,1],[1,2]]} things sent between connected parts. A beat's focus is the route travelled, in order, and each hop must be an edge.
- {"type":"forces","object":"Ship","surface":"water","arrows":[{"label":"Weight","direction":"down","strength":3}]} real pushes and pulls on one physical object, never on an idea such as a price or supply. Every arrow label names a force, such as Weight, Lift or Friction, never a motion, a shape or a result: "Water bulge" is not a force. If what matters is the result, use another type. surface is none, ground or water. strength is 1-5; balanced forces must be equal.
- {"type":"reaction","inputs":["Water","Light"],"process":"Leaf","outputs":["Sugar"]} ingredients that are really used up or changed, going in, and what really comes out. In beats, focus indexes are the inputs, then process, then outputs.
- {"type":"sort","buckets":["Spam","Inbox"],"items":[{"label":"Free money","bucket":0}]} putting things into 2-3 categories.
Every diagram also needs "beats": 2-5 steps, each {"text": at most 12 words, "focus": [indexes of the parts this step is about]}. Each beat describes exactly the parts in its focus and adds one new idea, in cause-and-effect order, and every part appears in some beat.
Example diagrams use 2-3 beats.
A before and after with one word each teaches nothing: show what changes and why.
Labels are 1-3 words and specific to this topic: never "Input", "Process", "Step 1" or "Key part". Beat text must not repeat the explanation's sentences.
Set "exact": true only when every number is an established fact you are sure of. Otherwise omit it. bars and share are only for real, established numbers and must have "exact": true; never invent scores or percentages for them.`

function describeUsed(used: UsedDiagram[]) {
  return used.length
    ? `\nThe learner can switch levels, and these main diagrams are already taken:\n${used.map((item) => `- ${item.level}: ${item.type} (${item.beats.join(' ')})`).join('\n')}\nYour main diagram must use a different type and show something those do not.`
    : ''
}

export function buildLessonPrompt({ topic, slug, level, intent }: LessonRequest, used: UsedDiagram[]) {
  return `Create an approachable learning guide about "${topic}".
Target learning level: ${level}.
Beginner: plain language, short sentences, familiar situations. Intermediate: proper terms, main parts and how they affect each other. Advanced: precise terminology, trade-offs, limitations and edge cases.
The learner's goal: ${intent}. overview = the central idea; process = sequence and cause; reason = why it matters; compare = similarities and differences; example = one concrete scenario.

Return JSON only, with these fields:
slug ("${slug}"), title, category, description (one sentence), readingTime (number),
explanation (3-5 sentences), intermediate, advanced,
diagramClaim (one sentence: the fact the main diagram's shape shows, such as "The Moon circles the Earth"),
diagram (see below; it must show exactly that claim),
story (2-4 sentences: one real person meets this idea in a concrete situation),
steps (4-6 strings),
examples (3-4 objects: {"text": one sentence, "diagram": see below}),
takeaways (3-5 strings),
quiz (2-3 objects: id, prompt, options, answer (zero-based index), explanation, kind: multiple-choice, true-false or scenario),
related (3 short questions a learner would ask next, in plain words).

DIAGRAMS
A diagram must teach something the words alone don't: show the mechanism, not a list of objects related to the topic. The main diagram must answer the topic's own question, not give background facts about it.
${DIAGRAM_RULES}
For this ${level} lesson, the main diagram answers: ${DIAGRAM_GOALS[level]}${describeUsed(used)}
The main diagram and every example diagram must each use a DIFFERENT type. Every example must have its own diagram, never null, so choose situations that can be drawn well and truthfully.

WRITING
Do not repeat a sentence or idea across explanation, story, examples and takeaways.
Examples must be real situations from different areas of life. Do not start with "Imagine" or "Think of".
Do not invent facts, citations, equations or quotations.
Write formulas as plain text, such as E = mc². Never use LaTeX or backslashes.`
}

/** A diagram that has to be drawn again. `example` is -1 for the main diagram. */
export interface DiagramGap { example: number; about: string; problem: string }

/** Asks for only the diagrams a lesson is missing, which is much quicker than writing it all again. */
export function buildRedrawPrompt({ topic, level }: LessonRequest, gaps: DiagramGap[], taken: string[], used: UsedDiagram[]) {
  return `You are redrawing diagrams for a ${level} lesson about "${topic}".

${gaps.map(({ example, about, problem }, index) => `DIAGRAM ${index}: ${example < 0
    ? `the main diagram. It answers: ${DIAGRAM_GOALS[level]}${describeUsed(used)}`
    : `an example. Its sentence: "${about}"`}
Why it is needed: ${problem}`).join('\n\n')}

${DIAGRAM_RULES}
Use a different type for each diagram${taken.length ? `, and avoid these types, which the lesson already uses: ${taken.join(', ')}` : ''}.
If an example's sentence can't be drawn truthfully, replace it with another real situation about "${topic}" that can.

Return JSON only, with one entry per diagram:
{"diagrams":[{"index":0,"text":"the example's sentence, kept or replaced","diagram":{"type":"...","beats":[]}}]}`
}
