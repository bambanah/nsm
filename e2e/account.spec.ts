import { expect, test, type Page } from '@playwright/test'
import pg from 'pg'
import { databaseUrl } from '../playwright.config'

test.use({ storageState: { cookies: [], origins: [] } })

const EMAIL = 'deleted-runner@example.com'
const PASSWORD = 'password123'

async function planSettingsCount() {
  const client = new pg.Client(databaseUrl)
  await client.connect()
  const { rows } = await client.query(
    `SELECT count(*)::int AS count FROM plan_settings
     JOIN "user" ON "user".id = plan_settings.user_id WHERE "user".email = $1`,
    [EMAIL],
  )
  await client.end()
  return rows[0].count as number
}

const signUp = (page: Page) =>
  page.request.post('/api/auth/sign-up/email', {
    data: { name: 'Deleted Runner', email: EMAIL, password: PASSWORD },
  })

test('a runner deletes their account and lands in Guest mode', async ({ page }) => {
  expect((await signUp(page)).ok()).toBe(true)
  await page.goto('/')
  await page.getByLabel('Weekly Duration hours').fill('8')
  await expect.poll(planSettingsCount).toBe(1)

  await page.getByRole('button', { name: 'Account', exact: true }).click()
  await page.getByRole('menuitem', { name: 'Delete account…' }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByLabel('Password').fill('wrong-password')
  await dialog.getByRole('button', { name: 'Delete account' }).click()
  await expect(dialog.getByRole('alert')).toBeVisible()
  await expect(dialog).toBeVisible()

  await dialog.getByLabel('Password').fill(PASSWORD)
  await dialog.getByRole('button', { name: 'Delete account' }).click()
  await expect(page.getByText('Account deleted')).toBeVisible()
  await expect(dialog).toHaveCount(0)
  await expect(page.getByRole('link', { name: 'Sign in' })).toBeVisible()
  expect(await planSettingsCount()).toBe(0)

  expect((await signUp(page)).ok()).toBe(true)
  await page.goto('/')
  await expect(page.getByLabel('Weekly Duration hours')).toHaveValue('')
})

test('the privacy policy is public', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'Privacy' }).click()
  await expect(page).toHaveURL('/privacy')
  await expect(page.getByRole('heading', { name: 'Privacy Policy' })).toBeVisible()
})
