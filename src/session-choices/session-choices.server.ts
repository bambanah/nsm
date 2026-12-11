import { eq } from 'drizzle-orm'
import { db } from '@/db/db.server'
import { sessionChoices } from '@/db/schema'
import type { SessionChoice } from '@/planner/planner'

export async function findSessionChoices(userId: string): Promise<SessionChoice[]> {
  const rows = await db.select().from(sessionChoices).where(eq(sessionChoices.userId, userId))
  return rows.map(({ weekday, repLength, reps, repMinutes }) => ({
    weekday,
    repFormat: { repLength, reps, repMinutes },
  }))
}

export function replaceSessionChoices(userId: string, choices: SessionChoice[]) {
  const remove = db.delete(sessionChoices).where(eq(sessionChoices.userId, userId))
  if (choices.length === 0) return [remove]
  return [
    remove,
    db
      .insert(sessionChoices)
      .values(choices.map(({ weekday, repFormat }) => ({ userId, weekday, ...repFormat }))),
  ]
}
