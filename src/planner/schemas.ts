import * as z from 'zod/mini'
import {
  DAY_PREFERENCES,
  type DayPreference,
  DEFAULT_EASY_HEART_RATE_MAX_PERCENT,
  DEFAULT_EASY_HEART_RATE_MIN_PERCENT,
  WEEKDAYS,
} from './planner'
import { REP_LENGTHS } from './rep-formats'

export const planSettingsSchema = z.object({
  weeklyDurationMinutes: z.number(),
  warmUpMinutes: z.number(),
  coolDownMinutes: z.number(),
  dayPreferences: z.partialRecord(
    z.enum(WEEKDAYS),
    z.enum(DAY_PREFERENCES.filter((p) => p !== 'default') as Exclude<DayPreference, 'default'>[]),
  ),
  shuffle: z.int().check(z.minimum(0), z.maximum(2 ** 31 - 1)),
  // Defaults keep Guest plans saved before Easy Heart Rate existed.
  easyHeartRateMinPercent: z._default(z.number(), DEFAULT_EASY_HEART_RATE_MIN_PERCENT),
  easyHeartRateMaxPercent: z._default(z.number(), DEFAULT_EASY_HEART_RATE_MAX_PERCENT),
  fiveKSeconds: z.nullable(z.number()),
})

const weekdaySchema = z.object({
  weekday: z.enum(WEEKDAYS),
})

const repFormatSchema = z.object({
  repLength: z.enum(REP_LENGTHS),
  reps: z.int(),
  repMinutes: z.int(),
})

const sessionChoiceSchema = z.extend(weekdaySchema, { repFormat: repFormatSchema })

export const chooseSessionSchema = z.extend(weekdaySchema, {
  settings: planSettingsSchema,
  repFormat: z.optional(repFormatSchema),
})

export const planningStateSchema = z.object({
  settings: planSettingsSchema,
  sessionChoices: z.array(sessionChoiceSchema),
})
