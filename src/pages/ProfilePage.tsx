import { Link } from 'react-router-dom'
import { ArrowRight, CheckCircle2, Crown, Sparkles, Trophy } from 'lucide-react'
import type { ReactNode } from 'react'
import { useLearningStore } from '../store/useLearningStore'

const communityLearners = [
  { name: 'Aanya K.', points: 480, initials: 'AK', color: '#e6efe6' },
  { name: 'Marcus T.', points: 430, initials: 'MT', color: '#e7e5f4' },
  { name: 'Sofia R.', points: 390, initials: 'SR', color: '#f6e8df' },
  { name: 'Leo M.', points: 320, initials: 'LM', color: '#ddeaf4' },
  { name: 'Priya S.', points: 280, initials: 'PS', color: '#f4ead4' },
  { name: 'Noah B.', points: 240, initials: 'NB', color: '#e5eee2' },
]

export function ProfilePage({ leaderboardOnly = false }: { leaderboardOnly?: boolean }) {
  const totalPoints = useLearningStore((state) => state.totalPoints)
  const correctAnswers = useLearningStore((state) => state.correctAnswers)
  const history = useLearningStore((state) => state.history)

  const leaders = [
    ...communityLearners.map((learner) => ({ ...learner, isUser: false })),
    { name: 'You', points: totalPoints, initials: 'YO', color: '#dcecdf', isUser: true },
  ].sort((a, b) => b.points - a.points)
  const rank = leaders.findIndex((learner) => learner.isUser) + 1

  return (
    <main className="page-container min-h-[calc(100vh-72px)] pb-20 pt-12">
      {!leaderboardOnly && (
        <section className="mb-8 grid gap-4 md:grid-cols-[1.4fr_.6fr]">
          <div className="card-surface soft-shadow relative overflow-hidden rounded-[24px] p-6 md:p-8">
            <div className="absolute -right-16 -top-20 h-48 w-48 rounded-full bg-green-soft opacity-70" />
            <div className="relative flex items-center gap-4">
              <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-[20px] bg-[#2f6d50] text-lg font-extrabold text-white">YO</span>
              <div>
                <p className="eyebrow mb-1">Your learning profile</p>
                <h1 className="text-[28px] font-extrabold md:text-[34px]">Curious Learner</h1>
                <p className="mt-1 text-[12px] text-muted">Every clear answer builds your momentum.</p>
              </div>
            </div>
          </div>
          <div className="rounded-[24px] bg-[#244c37] p-6 text-white">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-[.14em] text-[#b6d7bd]">Global rank</span>
              <Crown size={18} className="text-[#dcca86]" />
            </div>
            <p className="mt-4 text-[38px] font-extrabold">#{rank}</p>
            <p className="mt-1 text-[11px] text-white/70">{totalPoints} learning points</p>
          </div>
        </section>
      )}

      {!leaderboardOnly && (
        <section className="mb-8 grid grid-cols-2 gap-3 md:grid-cols-3">
          <StatCard icon={<Sparkles size={17} />} label="Total points" value={totalPoints.toString()} copy="10 per correct answer" />
          <StatCard icon={<CheckCircle2 size={17} />} label="Correct answers" value={correctAnswers.toString()} copy="Answers you have mastered" />
          <StatCard icon={<Trophy size={17} />} label="Topics explored" value={history.length.toString()} copy="Curiosity kept moving" />
        </section>
      )}

      <section className="card-surface rounded-[24px] p-5 md:p-7">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow mb-1">Community</p>
            <h2 className="text-[22px] font-extrabold">{leaderboardOnly ? 'Leaderboard' : 'Weekly leaderboard'}</h2>
            <p className="mt-1 text-[11px] text-muted">Earn 10 points for every correct quiz answer.</p>
          </div>
          {!leaderboardOnly && <Link to="/leaderboard" className="flex shrink-0 items-center gap-1 text-[11px] font-bold text-forest">Full board <ArrowRight size={13} /></Link>}
        </div>
        <div className="space-y-2">
          {leaders.map((learner, index) => (
            <div key={learner.name} className={`flex items-center gap-3 rounded-2xl border px-3 py-3 ${learner.isUser ? 'border-[#b8cfbb] bg-green-soft' : 'border-line bg-surface'}`}>
              <span className={`w-7 text-center text-[12px] font-extrabold ${index < 3 ? 'text-[#a47b29]' : 'text-muted'}`}>{index + 1}</span>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[10px] font-extrabold text-ink" style={{ backgroundColor: learner.color }}>{learner.initials}</span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[12px] font-bold">{learner.name}{learner.isUser && <span className="ml-2 rounded-full border border-[#b8cfbb] px-1.5 py-0.5 text-[8px] text-forest">You</span>}</p>
                {index < 3 && <p className="mt-0.5 text-[9px] text-muted">{index === 0 ? 'Top learner' : 'Strong streak'}</p>}
              </div>
              <span className="text-[12px] font-extrabold text-forest">{learner.points} pts</span>
            </div>
          ))}
        </div>
      </section>
    </main>
  )
}

function StatCard({ icon, label, value, copy }: { icon: ReactNode; label: string; value: string; copy: string }) {
  return (
    <div className="card-surface rounded-[18px] p-4">
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-green-soft text-forest">{icon}</span>
      <p className="mt-4 text-[24px] font-extrabold">{value}</p>
      <p className="mt-1 text-[11px] font-bold">{label}</p>
      <p className="mt-1 hidden text-[9px] text-muted sm:block">{copy}</p>
    </div>
  )
}
