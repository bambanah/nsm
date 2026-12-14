import { betterAuth } from 'better-auth/minimal'
import { haveIBeenPwned } from 'better-auth/plugins'
import { drizzleAdapter } from '@better-auth/drizzle-adapter'
import { tanstackStartCookies } from 'better-auth/tanstack-start'
import { getRequestHeaders } from '@tanstack/react-start/server'
import { db } from '@/db/db.server'
import { MIN_PASSWORD_LENGTH } from '@/auth/password-strength'

export const auth = betterAuth({
  baseURL: {
    allowedHosts: [
      'nsm.lachie.xyz',
      'nsm.lachlanu.workers.dev',
      '*-nsm.lachlanu.workers.dev',
      'localhost:*',
    ],
  },
  database: drizzleAdapter(db, { provider: 'sqlite' }),
  emailAndPassword: { enabled: true, minPasswordLength: MIN_PASSWORD_LENGTH },
  user: { deleteUser: { enabled: true } },
  plugins: [
    haveIBeenPwned({
      enabled: process.env.DISABLE_BREACHED_PASSWORD_CHECK !== 'true',
      customPasswordCompromisedMessage:
        'This password has appeared in a data breach. Please choose a different one.',
    }),
    tanstackStartCookies(),
  ],
})

export function getSession() {
  return auth.api.getSession({ headers: getRequestHeaders() })
}

export async function requireUserId() {
  const session = await getSession()
  if (!session) throw new Error('Not signed in')
  return session.user.id
}
