import { sql } from 'drizzle-orm'
import { index, integer, primaryKey, sqliteTable, text } from 'drizzle-orm/sqlite-core'
import {
  DEFAULT_EASY_HEART_RATE_MAX_PERCENT,
  DEFAULT_EASY_HEART_RATE_MIN_PERCENT,
  type PlanSettings,
  type Weekday,
} from '@/planner/planner'
import type { RepLength } from '@/planner/rep-formats'
import { user } from './auth-schema'

export * from './auth-schema'

const now = sql`(cast(unixepoch('subsecond') * 1000 as integer))`

export const planSettings = sqliteTable('plan_settings', {
  userId: text('user_id')
    .primaryKey()
    .references(() => user.id, { onDelete: 'cascade' }),
  weeklyDurationMinutes: integer('weekly_duration_minutes').notNull(),
  warmUpMinutes: integer('warm_up_minutes').notNull(),
  coolDownMinutes: integer('cool_down_minutes').notNull(),
  dayPreferences: text('day_preferences', { mode: 'json' })
    .$type<PlanSettings['dayPreferences']>()
    .notNull(),
  shuffle: integer('shuffle').notNull(),
  easyHeartRateMinPercent: integer('easy_heart_rate_min_percent')
    .default(DEFAULT_EASY_HEART_RATE_MIN_PERCENT)
    .notNull(),
  easyHeartRateMaxPercent: integer('easy_heart_rate_max_percent')
    .default(DEFAULT_EASY_HEART_RATE_MAX_PERCENT)
    .notNull(),
  fiveKSeconds: integer('five_k_seconds'),
  updatedAt: integer('updated_at', { mode: 'timestamp_ms' }).default(now).notNull(),
})

export const sessionChoices = sqliteTable(
  'session_choices',
  {
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    weekday: text('weekday').$type<Weekday>().notNull(),
    repLength: text('rep_length').$type<RepLength>().notNull(),
    reps: integer('reps').notNull(),
    repMinutes: integer('rep_minutes').notNull(),
    updatedAt: integer('updated_at', { mode: 'timestamp_ms' }).default(now).notNull(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.weekday] })],
)

export const intervalsConnections = sqliteTable('intervals_connections', {
  userId: text('user_id')
    .primaryKey()
    .references(() => user.id, { onDelete: 'cascade' }),
  apiKeyEncrypted: text('api_key_encrypted').notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp_ms' }).default(now).notNull(),
})

export const scheduledSyncs = sqliteTable('scheduled_syncs', {
  userId: text('user_id')
    .primaryKey()
    .references(() => user.id, { onDelete: 'cascade' }),
  enabled: integer('enabled', { mode: 'boolean' }).notNull(),
  weekday: text('weekday').$type<Weekday>().notNull(),
  hour: integer('hour').notNull(),
  timeZone: text('time_zone').notNull(),
  savedAt: integer('saved_at', { mode: 'timestamp_ms' }).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp_ms' }).default(now).notNull(),
})

export const syncRecords = sqliteTable(
  'sync_records',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    ranAt: integer('ran_at', { mode: 'timestamp_ms' }).notNull(),
    monday: text('monday').notNull(),
    trigger: text('trigger').$type<'manual' | 'scheduled'>().notNull(),
    outcome: text('outcome').$type<'succeeded' | 'failed' | 'skipped'>().notNull(),
    error: text('error'),
    fingerprint: text('fingerprint'),
  },
  (t) => [index('sync_records_user_id_ran_at_idx').on(t.userId, t.ranAt)],
)
