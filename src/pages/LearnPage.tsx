import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { motion } from 'motion/react'
import { ArrowLeft, ArrowRight, Bookmark, Check, ChevronDown, Copy, Lightbulb, LoaderCircle, RefreshCw, Sparkles, WandSparkles } from 'lucide-react'
import { getLearningTopic } from '../services/ai/mockAI'
import { useLearningStore } from '../store/useLearningStore'
import type { Difficulty, ExplanationLength, LearningTopic } from '../types/learning'
import { Diagram } from '../components/Diagram'
import { builtInDiagrams } from '../data/diagrams'
import { levelExamples } from '../data/levelExamples'

const difficulties: Difficulty[] = ['Beginner', 'Intermediate', 'Advanced']

function Quiz({ topic }: { topic: LearningTopic }) {
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const recordCorrectAnswer = useLearningStore((state) => state.recordCorrectAnswer)
  function answerQuestion(questionId: string, optionIndex: number) {
    const question = topic.quiz.find((item) => item.id === questionId)
    setAnswers((current) => ({ ...current, [questionId]: optionIndex }))
    if (question && optionIndex === question.answer) {
      recordCorrectAnswer(topic.slug, questionId)
    }
  }

  return (
    <div className="space-y-5">
      {topic.quiz.map((question, index) => {
        const selected = answers[question.id]
        return (
          <div key={question.id} className="rounded-2xl border border-line bg-paper/50 p-4 md:p-5">
            <div className="mb-3 flex items-center justify-between"><span className="text-[10px] font-bold uppercase tracking-[.12em] text-muted">Question {index + 1} · {question.kind === 'true-false' ? 'True or false' : question.kind === 'scenario' ? 'A quick scenario' : 'Choose one'}</span>{selected !== undefined && <span className={`text-[10px] font-bold ${selected === question.answer ? 'text-[#3e8b52]' : 'text-[#bd635c]'}`}>{selected === question.answer ? 'You got it' : 'Not quite'}</span>}</div>
            <h4 className="mb-4 text-[14px] font-bold leading-relaxed">{question.prompt}</h4>
            <div className="space-y-2">{question.options.map((option, optionIndex) => <button key={option} disabled={selected !== undefined} onClick={() => answerQuestion(question.id, optionIndex)} className={`quiz-option text-[12px] ${selected !== undefined && optionIndex === question.answer ? 'correct' : selected === optionIndex ? 'incorrect' : ''}`}><span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-current text-[9px] font-bold">{String.fromCharCode(65 + optionIndex)}</span><span>{option}</span></button>)}</div>
            {selected !== undefined && <p className={`mt-3 rounded-lg px-3 py-2 text-[11px] leading-relaxed ${selected === question.answer ? 'bg-[#eff7ef] text-[#366643] dark:bg-[#243a2a] dark:text-[#b7e0c0]' : 'bg-[#fff2ef] text-[#8c4d45] dark:bg-[#3a2826] dark:text-[#f2b5ae]'}`}>{question.explanation}</p>}
          </div>
        )
      })}
      {Object.keys(answers).length === topic.quiz.length && <button onClick={() => setAnswers({})} className="flex items-center gap-2 text-xs font-bold text-forest"><RefreshCw size={13} /> Try again</button>}
    </div>
  )
}

export function LearnPage() {
  const { slug = '' } = useParams()
  const [searchParams] = useSearchParams()
  const requestedLevel = searchParams.get('level')
  const searchIntent = searchParams.get('intent') ?? 'overview'
  const navigate = useNavigate()
  const [topicResult, setTopicResult] = useState<{ request: string; level: Difficulty; topic: LearningTopic } | null>(null)
  const [loadError, setLoadError] = useState<{ request: string; message: string } | null>(null)
  const [levelError, setLevelError] = useState<{ request: string; level: Difficulty; message: string } | null>(null)
  const loadedRef = useRef<{ slug: string; level: Difficulty; intent: string } | null>(null)
  const [notice, setNotice] = useState('')
  const initialLevel = difficulties.includes(requestedLevel as Difficulty) ? requestedLevel as Difficulty : 'Beginner'
  const [difficultyState, setDifficultyState] = useState<{ request: string; value: Difficulty }>({ request: '', value: initialLevel })
  const [length, setLength] = useState<ExplanationLength>('Detailed')
  const [exampleIndex, setExampleIndex] = useState(0)
  const [copied, setCopied] = useState(false)
  const bookmarks = useLearningStore((state) => state.bookmarks)
  const toggleBookmark = useLearningStore((state) => state.toggleBookmark)
  const addHistory = useLearningStore((state) => state.addHistory)
  const topic = topicResult?.request === slug ? topicResult.topic : null
  const error = loadError?.request === slug ? loadError.message : ''
  const difficulty = difficultyState.request === slug ? difficultyState.value : initialLevel
  const isBookmarked = topic ? bookmarks.includes(topic.slug) : false

  useEffect(() => {
    const loaded = loadedRef.current
    if (loaded?.slug === slug && loaded.level === difficulty && loaded.intent === searchIntent) return
    let active = true
    getLearningTopic(slug.replaceAll('-', ' '), difficulty, searchIntent).then((result) => {
      if (!active) return
      loadedRef.current = { slug, level: difficulty, intent: searchIntent }
      setTopicResult({ request: slug, level: difficulty, topic: result })
      addHistory({ slug: result.slug, title: result.title, visitedAt: Date.now() })
    }).catch((reason: unknown) => {
      if (!active) return
      const message = reason instanceof Error ? reason.message : 'We could not load this topic. Please try again.'
      const previous = loadedRef.current
      if (previous?.slug === slug) {
        // Keep the lesson that is already open, and put the level control back to match it.
        setLevelError({ request: slug, level: difficulty, message })
        setDifficultyState({ request: slug, value: previous.level })
      } else {
        setLoadError({ request: slug, message })
      }
    })
    return () => { active = false }
  }, [slug, addHistory, difficulty, searchIntent])

  const explanation = useMemo(() => {
    if (!topic) return ''
    const text = difficulty === 'Advanced' ? topic.advanced ?? topic.explanation : difficulty === 'Intermediate' ? topic.intermediate ?? topic.explanation : topic.explanation
    if (length === 'Detailed') return text
    const sentence = text.split(/(?<=[.!?])\s+/).slice(0, 2).join(' ')
    return sentence || text
  }, [difficulty, length, topic])

  async function copyExplanation() {
    if (!topic) return
    try {
      await navigator.clipboard.writeText(`${topic.title}\n\n${explanation}`)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      setNotice('Your browser blocked clipboard access. You can still select and copy the explanation.')
      window.setTimeout(() => setNotice(''), 3500)
    }
  }

  if (!topic) return (
    <main className="page-container flex min-h-[70vh] items-center justify-center">
      {error ? <div className="max-w-sm text-center"><div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#fff0ee] text-[#bc625c]"><Sparkles size={20} /></div><h1 className="text-lg font-bold">We couldn’t open that topic</h1><p className="mt-2 text-sm text-muted">{error}</p><button className="primary-button mt-5" onClick={() => navigate('/')}>Back to explore</button></div> : <div className="flex flex-col items-center gap-4 text-center"><LoaderCircle className="animate-spin text-forest" size={26} /><p className="text-sm font-semibold">Finding a clearer way to explain it…</p><div className="h-2 w-48 overflow-hidden rounded-full bg-[#e8eee8]"><motion.div className="h-full rounded-full bg-forest" animate={{ x: [-110, 190] }} transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut' }} /></div><p className="text-[11px] text-muted">Putting the ideas together</p></div>}
    </main>
  )

  function chooseLevel(level: Difficulty) {
    setLevelError(null)
    setExampleIndex(0)
    setDifficultyState({ request: slug, value: level })
  }

  function scrollTo(id: string) { document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }

  const builtIn = builtInDiagrams[topic.slug]
  // Follow the lesson on screen, not the button, so the picture never changes ahead of its text.
  const shownLevel = topicResult?.level ?? difficulty
  const diagram = topic.diagram ?? builtIn?.main[shownLevel]
  const ownExamples = topic.examples.map((text, index) => ({ text, diagram: (topic.exampleDiagrams ?? builtIn?.examples)?.[index] ?? null }))
  const examples = shownLevel === 'Beginner' ? ownExamples : levelExamples[topic.slug]?.[shownLevel] ?? ownExamples
  const exampleCount = examples.length
  const example = exampleIndex % Math.max(1, exampleCount)
  const exampleDiagram = examples[example]?.diagram

  function showExample(index: number) { setExampleIndex((index + exampleCount) % Math.max(1, exampleCount)) }

  return (
    <main className="page-container pb-20 pt-8 md:pt-12">
      <Link to="/" className="mb-8 inline-flex items-center gap-2 text-[11px] font-semibold text-muted hover:text-forest"><ArrowLeft size={14} /> Explore ideas</Link>
      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_250px]">
        <div className="min-w-0">
          <div className="mb-7">
            <div className="mb-3 flex flex-wrap items-center gap-2"><span className="rounded-full bg-green-soft px-2.5 py-1 text-[10px] font-bold text-forest">{topic.category}</span><span className="text-[10px] text-muted">· {topic.readingTime} min read · Made simple</span></div>
            <h1 className="max-w-[780px] text-[34px] font-extrabold leading-tight md:text-[46px]">{topic.title}</h1>
            <p className="mt-3 max-w-[700px] text-[14px] leading-relaxed text-muted">{topic.description}</p>
          </div>

          <div className="sticky top-[72px] z-20 -mx-4 mb-8 border-y border-line bg-paper/95 px-4 py-3 backdrop-blur-xl md:static md:mx-0 md:rounded-2xl md:border md:px-4">
            <div className="flex items-center gap-2 overflow-x-auto">
              <span className="hidden shrink-0 text-[10px] font-bold text-muted sm:block">LEVEL</span>
              <div className="flex shrink-0 rounded-lg bg-[#eeefeb] p-1 dark:bg-[#293029]">{difficulties.map((level) => <button key={level} onClick={() => chooseLevel(level)} className={`rounded-md px-2.5 py-1.5 text-[10px] font-semibold transition ${difficulty === level ? 'bg-surface text-ink shadow-sm' : 'text-muted'}`}>{level}</button>)}</div>
              <button onClick={() => setLength(length === 'Short' ? 'Detailed' : 'Short')} className="secondary-button !min-h-[34px] shrink-0 !px-2.5 !text-[10px]"><ChevronDown size={12} />{length}</button>
              <span className="mx-1 h-5 w-px shrink-0 bg-line" />
              <button onClick={() => { chooseLevel('Beginner'); setLength('Short') }} className="secondary-button !min-h-[34px] shrink-0 !px-2.5 !text-[10px]"><WandSparkles size={12} />Simplify</button>
              <button onClick={() => { showExample(example + 1); scrollTo('examples') }} className="secondary-button !min-h-[34px] shrink-0 !px-2.5 !text-[10px]"><Lightbulb size={12} />Another example</button>
              <button onClick={() => scrollTo('quiz')} className="secondary-button !min-h-[34px] shrink-0 !px-2.5 !text-[10px]">Quiz</button>
              <button onClick={() => toggleBookmark(topic.slug)} className={`icon-button !h-[34px] !w-[34px] shrink-0 ${isBookmarked ? '!border-[#bed4c1] !text-forest' : ''}`} aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark topic'}><Bookmark size={14} fill={isBookmarked ? 'currentColor' : 'none'} /></button>
            </div>
            {levelError?.request === slug && (
              <div role="alert" className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg bg-[#fff2ef] px-3 py-2 text-[11px] leading-relaxed text-[#8c4d45] dark:bg-[#3a2826] dark:text-[#f2b5ae]">
                <span>We couldn’t load the {levelError.level} version, so you’re still on {difficulty}. {levelError.message}</span>
                <button onClick={() => chooseLevel(levelError.level)} className="font-bold underline">Try again</button>
              </div>
            )}
          </div>

          <div className="space-y-6">
            <section id="simple" className="scroll-mt-36 md:scroll-mt-24 card-surface soft-shadow rounded-[20px] p-5 md:p-7">
              <div className="mb-4 flex items-center justify-between"><div className="flex items-center gap-2.5"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-green-soft text-forest"><Sparkles size={17} /></span><div><h2 className="text-[16px] font-bold">The simple version</h2></div></div><button onClick={copyExplanation} className="icon-button !h-9 !w-9" aria-label="Copy explanation">{copied ? <Check size={15} className="text-forest" /> : <Copy size={15} />}</button></div>
              <p className="lesson-copy">{explanation}</p>
              {diagram && <Diagram key={`main-${topicResult?.level}`} diagram={diagram} />}
            </section>

            {exampleCount > 0 && (
              <section id="examples" className="scroll-mt-36 md:scroll-mt-24 card-surface rounded-[20px] p-5 md:p-7">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <h2 className="text-[16px] font-bold">See it in real life</h2>
                  {exampleCount > 1 && (
                    <div className="flex items-center gap-1">
                      <button className="diagram-button" onClick={() => showExample(example - 1)} aria-label="Previous example"><ArrowLeft size={15} /></button>
                      <span className="text-[12px] tabular-nums text-muted">{example + 1} of {exampleCount}</span>
                      <button className="diagram-button" onClick={() => showExample(example + 1)} aria-label="Next example"><ArrowRight size={15} /></button>
                    </div>
                  )}
                </div>
                <p className="lesson-copy">{examples[example].text}</p>
                {exampleDiagram && <Diagram key={`example-${topicResult?.level}-${example}`} diagram={exampleDiagram} />}
              </section>
            )}

            {topic.story && (
              <section className="card-surface rounded-[20px] p-5 md:p-7">
                <div className="mb-4 flex items-center gap-2.5"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#edf1ff] text-[#6d76ad]"><Sparkles size={17} /></span><div><h2 className="text-[16px] font-bold">A story to make it stick</h2></div></div>
                <p className="lesson-copy">{topic.story}</p>
              </section>
            )}

            <section id="how-it-works" className="scroll-mt-36 md:scroll-mt-24 card-surface rounded-[20px] p-5 md:p-7">
              <div className="mb-5 flex items-center gap-2.5"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#edf1ff] text-[#6d76ad]"><span className="text-sm font-extrabold">↗</span></span><div><h2 className="text-[16px] font-bold">How it works</h2><p className="mt-0.5 text-[10px] text-muted">One step at a time</p></div></div>
              <div className="space-y-0">{topic.steps.map((step, index) => <div key={step} className="flex gap-3"><div className="flex flex-col items-center"><span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#cfe0d1] bg-[#f0f7f0] text-[10px] font-bold text-forest">{index + 1}</span>{index < topic.steps.length - 1 && <span className="my-1 min-h-5 w-px flex-1 bg-line" />}</div><p className="pb-5 pt-1 text-[12px] leading-relaxed text-muted">{step}</p></div>)}</div>
            </section>

            <section className="card-surface rounded-[20px] p-5 md:p-7">
              <div className="mb-4"><p className="eyebrow mb-1">Keep these close</p><h2 className="text-[16px] font-bold">Key takeaways</h2></div>
              <ul className="space-y-3">{topic.takeaways.map((item) => <li key={item} className="flex gap-2.5 text-[12px] leading-relaxed text-muted"><Check size={15} className="mt-0.5 shrink-0 text-forest" />{item}</li>)}</ul>
            </section>

            <section id="quiz" className="scroll-mt-36 md:scroll-mt-24 card-surface rounded-[20px] p-5 md:p-7">
              <div className="mb-5 flex items-start justify-between gap-3"><div><p className="eyebrow mb-1">A quick check-in</p><h2 className="text-[16px] font-bold">Test your understanding</h2><p className="mt-1 text-[11px] text-muted">No pressure. Every answer is a chance to learn.</p></div><span className="shrink-0 rounded-full bg-[#fff3d6] px-2.5 py-1.5 text-[10px] font-bold text-[#9a7427]">+10 points</span></div>
              <Quiz key={topic.slug} topic={topic} />
            </section>

            <section className="card-surface rounded-[20px] p-5 md:p-7">
              <div className="mb-4"><p className="eyebrow mb-1">Keep your curiosity going</p><h2 className="text-[16px] font-bold">You might also like</h2></div>
              <div className="flex flex-wrap gap-2">{topic.related.map((related) => <button key={related} onClick={() => navigate(`/learn/${related.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')}`)} className="flex items-center gap-1.5 rounded-full border border-line px-3 py-2 text-[11px] font-semibold text-muted transition hover:border-[#b8ceb9] hover:text-forest">{related}<ArrowRight size={12} /></button>)}</div>
            </section>
          </div>
        </div>

        <aside className="hidden lg:block">
          <div className="sticky top-28 space-y-4">
            <div className="card-surface rounded-2xl p-4"><p className="mb-3 text-[10px] font-bold uppercase tracking-[.12em] text-muted">In this guide</p>{[['simple', 'The simple version'], ['examples', 'See it in real life'], ['how-it-works', 'How it works'], ['quiz', 'Test yourself']].map(([id, label], index) => <button key={id} onClick={() => scrollTo(id)} className="flex w-full items-center gap-2 py-2 text-left text-[11px] text-muted hover:text-forest"><span className="w-4 text-[9px] text-[#a3aaa1]">0{index + 1}</span>{label}</button>)}</div>
            <div className="rounded-2xl border border-[#dce8dd] bg-[#f0f6f0] p-4 dark:border-line dark:bg-green-soft"><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-surface text-forest"><Sparkles size={15} /></span><p className="mt-3 text-[12px] font-bold">Learn your way</p><p className="mt-1 text-[10px] leading-relaxed text-muted">Adjust the reading level or simplify any explanation, whenever you need.</p></div>
          </div>
        </aside>
      </div>
      {notice && <div role="status" className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-xl bg-[#382725] px-4 py-3 text-xs text-white shadow-xl">{notice}<button onClick={() => setNotice('')} className="ml-3 font-bold">Dismiss</button></div>}
    </main>
  )
}
