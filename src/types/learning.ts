import type { Diagram } from '../lib/diagrams.ts'

export const difficulties = ['Beginner', 'Intermediate', 'Advanced'] as const
export type Difficulty = (typeof difficulties)[number]
export type ExplanationLength = 'Short' | 'Detailed'

export interface QuizQuestion {
  id: string
  prompt: string
  options: string[]
  answer: number
  explanation: string
  kind: 'multiple-choice' | 'true-false' | 'scenario'
}

interface TopicInfo {
  slug: string
  title: string
  category: string
  description: string
  readingTime: number
}

/** What a topic card shows. */
export interface TopicSummary extends TopicInfo {
  color: 'mint' | 'lavender' | 'peach' | 'blue'
  icon: 'globe' | 'brain' | 'binary' | 'sun' | 'sparkles'
}

export interface LearningTopic extends TopicInfo {
  explanation: string
  intermediate?: string
  advanced?: string
  story?: string
  steps: string[]
  examples: string[]
  takeaways: string[]
  quiz: QuizQuestion[]
  related: string[]
  diagram?: Diagram
  /** Lines up with `examples`; null where words are enough. */
  exampleDiagrams?: (Diagram | null)[]
}

export interface TopicHistory {
  slug: string
  title: string
}
