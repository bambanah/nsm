import { createServerFn } from '@tanstack/react-start'
import { requireUserId } from '@/auth/auth.server'
import { planningState } from '@/planner/planning-state'
import { planningStateSchema, planSettingsSchema } from '@/planner/schemas'
import { findSessionChoices } from '@/session-choices/session-choices.server'
import { findPlanSettings, savePlanningState } from './plan-settings.server'

export const getPlanSettings = createServerFn({ method: 'GET' }).handler(async () =>
  findPlanSettings(await requireUserId()),
)

export const savePlanSettings = createServerFn({ method: 'POST' })
  .validator(planSettingsSchema)
  .handler(async ({ data }) => {
    const userId = await requireUserId()
    await savePlanningState(userId, planningState(data, await findSessionChoices(userId)))
  })

export const adoptGuestPlanningState = createServerFn({ method: 'POST' })
  .validator(planningStateSchema)
  .handler(async ({ data: { settings, sessionChoices } }) => {
    const userId = await requireUserId()
    let state
    try {
      state = planningState(settings, sessionChoices)
    } catch {
      return
    }
    if (await findPlanSettings(userId)) return
    await savePlanningState(userId, state)
  })
