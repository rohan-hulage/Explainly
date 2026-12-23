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

export type AnimationKind = 'process' | 'network' | 'comparison' | 'timeline' | 'hierarchy' | 'cycle' | 'parts' | 'cards'

export interface AnimationNode {
  label: string
  detail?: string
}

export interface AnimationPlan {
  kind: AnimationKind
  title: string
  nodes: AnimationNode[]
  phases: string[]
}

export interface NarrativeScene {
  caption: string
  character?: 'person' | 'student' | 'teacher' | 'customer' | 'worker' | 'none'
  setting?: 'home' | 'school' | 'office' | 'street' | 'studio' | 'network' | 'generic'
  prop?: 'phone' | 'box' | 'letter' | 'computer' | 'map' | 'data' | 'lightbulb' | 'none'
  action?: 'walk' | 'think' | 'look' | 'open' | 'send' | 'receive' | 'compare' | 'point' | 'wait'
  camera?: 'wide' | 'close' | 'follow' | 'pan'
  visual?: string
  objects?: string[]
  palette?: string[]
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
  explanationScenes?: NarrativeScene[]
  storyScenes?: NarrativeScene[]
  analogyScenes?: NarrativeScene[]
  exampleScenes?: NarrativeScene[]
  steps: string[]
  examples: string[]
  takeaways: string[]
  quiz: QuizQuestion[]
  related: string[]
  intermediate?: string
  advanced?: string
  learningLevel?: Difficulty
  learningIntent?: 'overview' | 'process' | 'reason' | 'compare' | 'example'
  animation?: AnimationPlan
}

export interface TopicHistory {
  slug: string
  title: string
  visitedAt: number
}
