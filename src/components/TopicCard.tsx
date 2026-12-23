import { motion } from 'motion/react'
import { ArrowUpRight, Binary, Brain, Clock3, Globe2, Sparkles, Sun } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { LearningTopic } from '../types/learning'

type TopicSummary = Pick<LearningTopic, 'title' | 'slug' | 'category' | 'description' | 'readingTime' | 'icon' | 'color'>

const iconMap = { globe: Globe2, brain: Brain, binary: Binary, sun: Sun, sparkles: Sparkles }

export function TopicCard({ topic, index = 0 }: { topic: TopicSummary; index?: number }) {
  const Icon = iconMap[topic.icon as keyof typeof iconMap] ?? Sparkles
  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, duration: 0.35 }}
      whileHover={{ y: -3 }}
      className="card-surface group flex min-h-[245px] flex-col rounded-[18px] p-5 transition-shadow hover:shadow-[0_16px_40px_rgba(27,44,32,.08)]"
    >
      <div className={`mb-5 flex h-11 w-11 items-center justify-center rounded-[14px] ${topic.color === 'lavender' ? 'bg-[#f0edff] text-[#7063b5]' : topic.color === 'peach' ? 'bg-[#fff0e7] text-[#bd7047]' : topic.color === 'blue' ? 'bg-[#e9f2ff] text-[#5077ac]' : 'bg-[#e9f4ec] text-[#397652]'}`}>
        <Icon size={20} strokeWidth={1.8} />
      </div>
      <p className="mb-2 text-[10px] font-bold uppercase tracking-[.13em] text-muted">{topic.category}</p>
      <h3 className="mb-2 text-[16px] font-bold leading-snug">{topic.title}</h3>
      <p className="mb-5 text-[12px] leading-[1.65] text-muted">{topic.description}</p>
      <div className="mt-auto flex items-center justify-between border-t border-line pt-4">
        <span className="flex items-center gap-1.5 text-[11px] font-medium text-muted"><Clock3 size={13} />{topic.readingTime} min</span>
        <Link to={`/learn/${topic.slug}`} className="flex items-center gap-1 text-[11px] font-bold text-forest">Explore <ArrowUpRight size={14} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" /></Link>
      </div>
    </motion.article>
  )
}
