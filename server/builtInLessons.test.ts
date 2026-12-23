import assert from 'node:assert/strict'
import { test } from 'node:test'
import { builtInDiagrams } from '../src/data/diagrams.ts'
import { levelExamples } from '../src/data/levelExamples.ts'
import { parseDiagram, type Diagram } from '../src/lib/diagrams.ts'

const plain = (diagram: Diagram | null) => {
  const { exact, ...rest } = diagram ?? {} as Partial<Diagram>
  return { ...rest, exact: Boolean(exact) }
}

/** Built-in diagrams must pass the same rules as Gemini's, with nothing cut short or dropped. */
function check(diagram: Diagram, where: string) {
  assert.deepEqual(JSON.parse(JSON.stringify(plain(parseDiagram(diagram)))), JSON.parse(JSON.stringify(plain(diagram))), where)
}

test('every built-in lesson has examples for each level', () => {
  assert.deepEqual(Object.keys(levelExamples).sort(), Object.keys(builtInDiagrams).sort())
})

for (const [slug, lesson] of Object.entries(builtInDiagrams)) {
  test(`${slug}: diagrams are valid and vary within and between levels`, () => {
    const mains = Object.values(lesson.main)
    assert.equal(new Set(mains.map((diagram) => diagram.type)).size, 3, 'main diagrams repeat a type')
    mains.forEach((diagram) => check(diagram, `${slug} main`))
    lesson.examples.forEach((diagram, index) => check(diagram, `${slug} Beginner ${index}`))
    const beginner = [lesson.main.Beginner, ...lesson.examples].map((diagram) => diagram.type)
    assert.equal(new Set(beginner).size, beginner.length, `Beginner repeats a type: ${beginner.join(', ')}`)

    for (const level of ['Intermediate', 'Advanced'] as const) {
      const examples = levelExamples[slug][level]
      assert.equal(examples.length, 3)
      examples.forEach((example, index) => check(example.diagram, `${slug} ${level} ${index}`))
      const types = [lesson.main[level], ...examples.map((example) => example.diagram)].map((diagram) => diagram.type)
      assert.equal(new Set(types).size, types.length, `${level} repeats a type: ${types.join(', ')}`)
    }
  })
}
