import { eq } from 'drizzle-orm'
import { db } from '@/db/db.server'
import { planSettings } from '@/db/schema'
import type { PlanSettings } from '@/planner/planner'
import type { PlanningState } from '@/planner/planning-state'
import { replaceSessionChoices } from '@/session-choices/session-choices.server'

export async function findPlanSettings(userId: string): Promise<PlanSettings | null> {
  const [row] = await db
    .select({
      weeklyDurationMinutes: planSettings.weeklyDurationMinutes,
      warmUpMinutes: planSettings.warmUpMinutes,
      coolDownMinutes: planSettings.coolDownMinutes,
      dayPreferences: planSettings.dayPreferences,
      shuffle: planSettings.shuffle,
      easyHeartRateMinPercent: planSettings.easyHeartRateMinPercent,
      easyHeartRateMaxPercent: planSettings.easyHeartRateMaxPercent,
      fiveKSeconds: planSettings.fiveKSeconds,
    })
    .from(planSettings)
    .where(eq(planSettings.userId, userId))
  return row ?? null
}

function upsertPlanSettings(userId: string, settings: PlanSettings) {
  const values = { ...settings, updatedAt: new Date() }
  return db
    .insert(planSettings)
    .values({ userId, ...values })
    .onConflictDoUpdate({ target: planSettings.userId, set: values })
}

export async function savePlanningState(
  userId: string,
  { settings, sessionChoices }: PlanningState,
) {
  await db.batch([
    upsertPlanSettings(userId, settings),
    ...replaceSessionChoices(userId, sessionChoices),
  ])
}
