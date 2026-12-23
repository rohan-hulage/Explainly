import { HttpError } from './httpError.ts'

export interface LimitOptions {
  /** New lessons one visitor can create per window. */
  perVisitor: number
  windowMs: number
  /** New lessons everyone together can create per day. This caps the Gemini bill. */
  perDay: number
}

const DAY = 24 * 60 * 60 * 1000

/** Counts new lessons only: opening a saved lesson is free. Counts reset when the server restarts. */
export function createLimiter({ perVisitor, windowMs, perDay }: LimitOptions, now: () => number = Date.now) {
  const visitors = new Map<string, { count: number; resetAt: number }>()
  let day = { count: 0, resetAt: 0 }

  return function claim(visitor: string) {
    const time = now()
    if (time >= day.resetAt) day = { count: 0, resetAt: time + DAY }
    for (const [key, entry] of visitors) if (time >= entry.resetAt) visitors.delete(key)

    const entry = visitors.get(visitor) ?? { count: 0, resetAt: time + windowMs }
    const seconds = (until: number) => Math.ceil((until - time) / 1000)
    if (entry.count >= perVisitor) {
      const minutes = Math.ceil((entry.resetAt - time) / 60_000)
      throw new HttpError(429, `You’ve created a lot of new lessons. Please try again in ${minutes} ${minutes === 1 ? 'minute' : 'minutes'}.`, seconds(entry.resetAt))
    }
    if (day.count >= perDay) throw new HttpError(429, 'We’ve reached today’s limit for new lessons. Saved lessons still work.', seconds(day.resetAt))
    entry.count += 1
    day.count += 1
    visitors.set(visitor, entry)
  }
}
