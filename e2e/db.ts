import { execFile } from 'node:child_process'
import { promisify } from 'node:util'

export const persistTo = '.wrangler/e2e'

export async function sql<T>(query: string): Promise<T[]> {
  const { stdout } = await promisify(execFile)('pnpm', [
    'exec',
    'wrangler',
    'd1',
    'execute',
    'nsm',
    '--local',
    '--persist-to',
    persistTo,
    '-c',
    'wrangler.jsonc',
    '--json',
    '--command',
    query,
  ])
  return JSON.parse(stdout)[0].results
}
