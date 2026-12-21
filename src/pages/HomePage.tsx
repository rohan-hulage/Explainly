import { useMemo, useState, type FormEvent } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, ArrowUpRight, Atom, BookOpen, Brain, ChevronRight, Command, Search, Sparkles, Wifi } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { TopicCard } from '../components/TopicCard'
import { categories, topics } from '../data/topics'
import { useLearningStore } from '../store/useLearningStore'
import type { Difficulty } from '../types/learning'

const popularTopics = ['How does the internet work?', 'What is machine learning?', 'Explain quantum physics', 'How does an aircraft engine work?']
const learningLevels: Difficulty[] = ['Beginner', 'Intermediate', 'Advanced']

function inferSearchIntent(query: string) {
  const text = query.toLowerCase()
  if (/\b(compare|difference|vs\.?|versus)\b/.test(text)) return 'compare'
  if (/\b(example|examples|used in|real world|practical)\b/.test(text)) return 'example'
  if (/\b(why|purpose|reason)\b/.test(text)) return 'reason'
  if (/\b(how|work|works|process|steps)\b/.test(text)) return 'process'
  if (/\b(what is|what are|explain|understand)\b/.test(text)) return 'overview'
  return 'overview'
}

export function HomePage() {
  const [query, setQuery] = useState('')
  const [level, setLevel] = useState<Difficulty>('Beginner')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const navigate = useNavigate()
  const history = useLearningStore((state) => state.history)
  const filteredTopics = useMemo(() => selectedCategory === 'All' ? topics : topics.filter((topic) => topic.category === selectedCategory), [selectedCategory])
  const recentTopics = useMemo(() => history.slice(0, 4).map((item) => topics.find((topic) => topic.slug === item.slug) ?? {
    slug: item.slug,
    title: item.title,
    category: 'Explore',
    description: 'Continue from the idea you were learning.',
    readingTime: 5,
    color: 'mint',
    icon: 'sparkles',
  }), [history])

  function search(event?: FormEvent) {
    event?.preventDefault()
    if (!query.trim()) return
    const intent = inferSearchIntent(query)
    navigate(`/learn/${encodeURIComponent(query.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''))}?level=${level}&intent=${intent}`)
  }

  return (
    <main>
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute -right-36 -top-20 h-[480px] w-[480px] rounded-full bg-[#e9f2e8] opacity-60 blur-[90px] dark:opacity-10" />
        <div className="page-container relative grid min-h-[610px] items-center gap-12 pb-16 pt-16 md:grid-cols-[1.1fr_.9fr] md:pb-24 md:pt-20">
          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .5 }}>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#dce9dd] bg-[#f0f7f0] px-3 py-1.5 text-[11px] font-semibold text-[#477454] dark:border-line dark:bg-green-soft dark:text-forest">
              <Sparkles size={13} /> A little clarity goes a long way
            </div>
            <h1 className="max-w-[620px] text-[45px] font-extrabold leading-[1.08] tracking-[-.065em] md:text-[64px]">Anything can be <span className="text-forest">easy to understand.</span></h1>
            <p className="mt-6 max-w-[500px] text-[15px] leading-[1.8] text-muted">Explore any topic, break down complex ideas, and learn through simple explanations, real-world examples, and interactive visuals.</p>

            <form onSubmit={search} className="soft-shadow mt-8 flex min-h-[62px] items-center gap-3 rounded-[16px] border border-line bg-surface p-2 pl-4">
              <Search size={19} className="shrink-0 text-muted" />
              <input value={query} onChange={(event) => setQuery(event.target.value)} className="search-input text-[13px]" placeholder="What would you like to understand today?" aria-label="Search a topic" />
              <span className="hidden items-center gap-1 rounded-md border border-line px-1.5 py-1 text-[10px] text-muted sm:flex"><Command size={11} /> K</span>
              <button type="submit" className="primary-button min-h-[44px] shrink-0 px-4">Explore <ArrowRight size={15} /></button>
            </form>
            <div className="mt-3 flex items-center gap-2 text-[10px] text-muted">
              <span className="mr-1 font-semibold">My level</span>
              {learningLevels.map((item) => (
                <button
                  type="button"
                  key={item}
                  onClick={() => setLevel(item)}
                  className={`rounded-full border px-2.5 py-1.5 font-semibold transition ${level === item ? 'border-[#2f6d50] bg-green-soft text-forest' : 'border-line bg-surface hover:border-[#bfd3c0]'}`}
                >
                  {item}
                </button>
              ))}
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-x-2 gap-y-2 text-[11px]">
              <span className="mr-1 font-semibold text-muted">Try</span>
              {popularTopics.slice(0, 3).map((topic) => <button key={topic} onClick={() => { setQuery(topic); navigate(`/learn/${topic.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')}?level=${level}&intent=${inferSearchIntent(topic)}`) }} className="rounded-full border border-line bg-surface px-2.5 py-1.5 text-muted transition hover:border-[#bfd3c0] hover:text-forest">{topic}</button>)}
            </div>

            <div className="mt-10 flex items-center gap-3">
              <div className="flex -space-x-2">
                {['#d9e8d8', '#f4dfd1', '#e3dcf4', '#d6e5f1'].map((color, i) => <span key={color} className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-paper text-[10px] font-bold text-[#385a43]" style={{ backgroundColor: color }}>{['M', 'J', 'A', 'S'][i]}</span>)}
              </div>
              <p className="text-[11px] text-muted"><span className="font-bold text-ink">A calmer way to learn</span><br />One curious question at a time</p>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: .12, duration: .55 }} className="relative mx-auto w-full max-w-[440px]">
            <div className="absolute -left-7 top-16 z-10 rounded-2xl border border-line bg-surface p-3.5 shadow-xl shadow-[#213c2810] md:-left-10">
              <div className="mb-2 flex items-center gap-2 text-[10px] font-bold"><span className="h-2 w-2 rounded-full bg-[#74af7d]" /> A simple idea</div>
              <p className="max-w-[150px] text-[11px] leading-[1.55] text-muted">Big ideas are just small ideas connected together.</p>
            </div>
            <div className="relative overflow-hidden rounded-[26px] border border-[#e4e9e1] bg-[#f1f5ee] p-5 dark:border-line dark:bg-[#1c271e]">
              <div className="flex items-center justify-between pb-5">
                <div><p className="text-[10px] font-semibold uppercase tracking-[.13em] text-[#718071]">Your next aha moment</p><p className="mt-1 text-[15px] font-bold">The internet, simply</p></div>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-forest shadow-sm"><Wifi size={18} /></span>
              </div>
              <div className="relative flex h-[250px] items-center justify-center rounded-[20px] bg-white/70 dark:bg-black/10">
                <div className="absolute left-[12%] top-[25%] flex h-[54px] w-[54px] items-center justify-center rounded-[17px] bg-[#edf4ee] text-[#467753]"><BookOpen size={24} /></div>
                <div className="absolute right-[12%] top-[25%] flex h-[54px] w-[54px] items-center justify-center rounded-[17px] bg-[#f2effc] text-[#7868ae]"><Command size={24} /></div>
                <div className="absolute bottom-[22%] left-[42%] flex h-[54px] w-[54px] items-center justify-center rounded-[17px] bg-[#fff1e9] text-[#b77d57]"><Atom size={24} /></div>
                <svg className="absolute inset-0 h-full w-full" viewBox="0 0 360 250" fill="none" aria-hidden="true">
                  <path d="M75 85C115 85 120 125 176 175M285 85C242 85 231 130 184 175" stroke="#bfd3c0" strokeWidth="2" strokeDasharray="5 6" />
                  <circle cx="127" cy="106" r="4" fill="#6ba47a"><animate attributeName="cx" values="75;176;75" dur="3s" repeatCount="indefinite" /></circle>
                  <circle cx="235" cy="105" r="4" fill="#8277bb"><animate attributeName="cx" values="285;184;285" dur="3.5s" repeatCount="indefinite" /></circle>
                </svg>
                <div className="absolute bottom-4 rounded-full border border-line bg-surface px-3 py-1.5 text-[10px] font-medium text-muted">Everything is connected</div>
              </div>
              <div className="mt-4 flex items-center justify-between rounded-xl bg-surface px-3.5 py-3">
                <span className="flex items-center gap-2 text-[11px] font-semibold"><span className="flex h-7 w-7 items-center justify-center rounded-lg bg-green-soft text-forest"><Brain size={14} /></span> Made for the way you think</span>
                <ArrowUpRight size={15} className="text-muted" />
              </div>
            </div>
            <div className="absolute -bottom-5 -right-3 flex items-center gap-2 rounded-xl border border-line bg-surface px-3 py-2.5 shadow-lg md:-right-6">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#fff5dd] text-[#bb8d34]"><Sparkles size={15} /></span>
              <span className="text-[10px] font-semibold">Built around your curiosity</span>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="border-y border-line bg-surface/60 py-5">
        <div className="page-container flex flex-wrap items-center justify-center gap-x-7 gap-y-3 md:justify-between">
          <span className="text-[11px] font-bold text-muted">A world of ideas, one clear path</span>
          {categories.map((category) => <button key={category} onClick={() => { setSelectedCategory(category); document.getElementById('explore')?.scrollIntoView({ behavior: 'smooth' }) }} className="text-[11px] font-medium text-muted transition hover:text-forest">{category}</button>).slice(0, 6)}
        </div>
      </section>

      <section id="explore" className="page-container py-16 md:py-20">
        {history.length > 0 ? (
          <>
            <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
              <div><p className="eyebrow mb-2">Pick up where you left off</p><h2 className="section-title text-[26px]">Continue your learning.</h2><p className="mt-2 text-[13px] text-muted">Return to an idea, or keep following your curiosity.</p></div>
              <button onClick={() => navigate('/library')} className="flex items-center gap-1.5 text-xs font-bold text-forest">View your learning <ChevronRight size={14} /></button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {recentTopics.map((topic, index) => <TopicCard topic={topic} index={index} key={topic.slug} />)}
            </div>
          </>
        ) : (
          <>
            <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
              <div><p className="eyebrow mb-2">A good place to start</p><h2 className="section-title text-[26px]">Curiosity looks good on you.</h2><p className="mt-2 text-[13px] text-muted">Pick a topic, or make up your own question.</p></div>
              <button onClick={() => { setSelectedCategory('All'); document.getElementById('explore')?.scrollIntoView({ behavior: 'smooth' }) }} className="flex items-center gap-1.5 text-xs font-bold text-forest">Explore all ideas <ArrowRight size={14} /></button>
            </div>
            <div className="mb-6 flex gap-2 overflow-x-auto pb-2">
              {['All', ...categories].map((category) => <button key={category} onClick={() => setSelectedCategory(category)} className={`shrink-0 rounded-full border px-3.5 py-2 text-[11px] font-semibold transition ${selectedCategory === category ? 'border-[#2f6d50] bg-[#2f6d50] text-white' : 'border-line bg-surface text-muted hover:border-[#bfd3c0] hover:text-forest'}`}>{category}</button>)}
            </div>
            {filteredTopics.length ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{filteredTopics.map((topic, index) => <TopicCard topic={topic} index={index} key={topic.slug} />)}</div> : <div className="card-surface rounded-2xl p-8 text-center"><p className="text-sm font-bold">More ideas are on the way.</p><p className="mt-2 text-xs text-muted">Try asking us about any topic using the search above.</p></div>}
          </>
        )}
      </section>

      <section className="page-container pb-20">
        <div className="relative overflow-hidden rounded-[24px] bg-[#244c37] px-7 py-9 text-white md:flex md:items-center md:justify-between md:px-12 md:py-11">
          <div className="absolute -right-10 -top-28 h-[250px] w-[250px] rounded-full border border-white/10" /><div className="absolute -right-2 -top-20 h-[200px] w-[200px] rounded-full border border-white/10" />
          <div className="relative"><p className="mb-2 text-[10px] font-bold uppercase tracking-[.15em] text-[#b6d7bd]">Learning, at your pace</p><h2 className="max-w-[570px] text-[25px] font-bold leading-tight md:text-[30px]">Big questions deserve simple, thoughtful answers.</h2><p className="mt-3 text-[12px] text-white/65">No jargon. No pressure. Just that satisfying feeling of finally getting it.</p></div>
          <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="relative mt-6 inline-flex min-h-11 items-center gap-2 rounded-xl bg-white px-4 text-xs font-bold text-[#244c37] md:mt-0">Ask a question <ArrowRight size={15} /></button>
        </div>
      </section>
    </main>
  )
}
