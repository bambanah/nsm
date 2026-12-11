import { createServerFn } from '@tanstack/react-start'
import { requireUserId } from '@/auth/auth.server'
import { savePlanningState } from '@/plan-settings/plan-settings.server'
import { planningState, withSessionChoice } from '@/planner/planning-state'
import { chooseSessionSchema } from '@/planner/schemas'
import { findSessionChoices } from './session-choices.server'

export const getSessionChoices = createServerFn({ method: 'GET' }).handler(async () =>
  findSessionChoices(await requireUserId()),
)

export const chooseSession = createServerFn({ method: 'POST' })
  .validator(chooseSessionSchema)
  .handler(async ({ data: { settings, weekday, repFormat } }) => {
    const userId = await requireUserId()
    const stored = await findSessionChoices(userId)
    await savePlanningState(
      userId,
      withSessionChoice(planningState(settings, stored), weekday, repFormat),
    )
  })
