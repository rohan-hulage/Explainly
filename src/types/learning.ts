import type { Diagram } from '../lib/diagrams.ts'

export type VisualizationKind = 'http' | 'tcpip' | 'neural' | 'binary' | 'solar' | 'tokenization' | 'pcf' | 'spfx' | 'generic'
export type Difficulty = 'Beginner' | 'Intermediate' | 'Advanced'
export type ExplanationLength = 'Short' | 'Detailed'

export interface QuizQuestion {
  id: string
  prompt: string
  options: string[]
  answer: number
  explanation: string
  kind: 'multiple-choice' | 'true-false' | 'scenario'
}

export interface LearningTopic {
  slug: string
  title: string
  category: string
  description: string
  readingTime: number
  color: string
  icon: string
  visualization: VisualizationKind
  explanation: string
  analogy: string
  story?: string
  steps: string[]
  examples: string[]
  takeaways: string[]
  quiz: QuizQuestion[]
  related: string[]
  intermediate?: string
  advanced?: string
  learningLevel?: Difficulty
  learningIntent?: 'overview' | 'process' | 'reason' | 'compare' | 'example'
  diagram?: Diagram
  /** Lines up with `examples`; null where words are enough. */
  exampleDiagrams?: (Diagram | null)[]
}

export interface TopicHistory {
  slug: string
  title: string
  visitedAt: number
}
