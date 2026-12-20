import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { TopicHistory } from '../types/learning'

interface LearningState {
  bookmarks: string[]
  history: TopicHistory[]
  darkMode: boolean
  totalPoints: number
  correctAnswers: number
  quizAwards: Record<string, boolean>
  recordCorrectAnswer: (topicSlug: string, questionId: string) => void
  toggleBookmark: (slug: string) => void
  addHistory: (topic: TopicHistory) => void
  toggleTheme: () => void
}

export const useLearningStore = create<LearningState>()(
  persist(
    (set) => ({
      bookmarks: [],
      history: [],
      darkMode: false,
      totalPoints: 0,
      correctAnswers: 0,
      quizAwards: {},
      recordCorrectAnswer: (topicSlug, questionId) => set((state) => {
        const awardKey = `${topicSlug}:${questionId}`
        if (state.quizAwards[awardKey]) return state
        return {
          quizAwards: { ...state.quizAwards, [awardKey]: true },
          totalPoints: state.totalPoints + 10,
          correctAnswers: state.correctAnswers + 1,
        }
      }),
      toggleBookmark: (slug) => set((state) => ({
        bookmarks: state.bookmarks.includes(slug)
          ? state.bookmarks.filter((item) => item !== slug)
          : [slug, ...state.bookmarks],
      })),
      addHistory: (topic) => set((state) => ({
        history: [topic, ...state.history.filter((item) => item.slug !== topic.slug)].slice(0, 12),
      })),
      toggleTheme: () => set((state) => ({ darkMode: !state.darkMode })),
    }),
    {
      name: 'explainly-library',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        bookmarks: state.bookmarks,
        history: state.history,
        darkMode: state.darkMode,
        totalPoints: state.totalPoints,
        correctAnswers: state.correctAnswers,
        quizAwards: state.quizAwards,
      }),
    },
  ),
)
