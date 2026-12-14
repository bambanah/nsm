import { expect, test, type Page } from '@playwright/test'

test.use({ storageState: { cookies: [], origins: [] } })
test.beforeEach(({ page }) => page.clock.setFixedTime(new Date('2026-11-06T12:00:00Z')))

const TOAST = 'Saved on this device only. Sign in to plan from other devices.'

const chosenSession = (page: Page) =>
  page.getByRole('combobox').filter({ hasText: '2×10′ @30K', hasNotText: '(planner)' })

const selectSubTDay = (page: Page) =>
  page
    .getByRole('listitem')
    .getByRole('button', { name: /Sub-threshold/ })
    .first()
    .click()

async function signOut(page: Page) {
  await page.getByRole('button', { name: 'Account', exact: true }).click()
  await page.getByRole('menuitem', { name: 'Sign out' }).click()
}

async function planAWeek(page: Page) {
  await page.goto('/')
  await page.getByLabel('Weekly Duration hours').fill('7')
  await page.getByLabel('5K Time').fill('19:45')
  await expect(page.getByText(TOAST)).toBeVisible()
  await selectSubTDay(page)
  await page.getByRole('combobox').filter({ hasText: '(planner)' }).click()
  await page.getByRole('option', { name: /^2×10′ @30K/ }).click()
  await expect(chosenSession(page)).toBeVisible()
}

const guestPlan = (page: Page) => page.evaluate(() => localStorage.getItem('guestPlan'))

test('a Guest starts from a 6h Week without saving it', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByLabel('Weekly Duration hours')).toHaveValue('6')
  await expect(page.getByLabel('Weekly Duration minutes')).toHaveValue('0')
  await expect(page.getByText('Weekly load')).toBeVisible()
  await page.waitForTimeout(1000)
  await expect(page.getByText(TOAST)).toHaveCount(0)
  expect(await guestPlan(page)).toBeNull()
})

test('a Guest plans a Week that survives a reload', async ({ page }) => {
  await planAWeek(page)
  await expect(page.getByRole('link', { name: 'Sign in' })).toBeVisible()
  await expect(page.getByText(TOAST)).toHaveCount(1)

  await page.reload()
  await expect(page.getByLabel('Weekly Duration hours')).toHaveValue('7')
  await expect(page.getByLabel('5K Time')).toHaveValue('19:45')
  await selectSubTDay(page)
  await expect(chosenSession(page)).toBeVisible()

  await page.getByRole('button', { name: 'Reshuffle' }).click()
  await page.waitForTimeout(1000)
  await expect(page.getByText(TOAST)).toHaveCount(0)
})

test('a Guest cannot Sync', async ({ page }) => {
  await planAWeek(page)
  // The toast sits over the Sync section at the bottom of the page.
  await expect(page.getByText(TOAST)).toHaveCount(0, { timeout: 10_000 })
  const sync = page.getByRole('button', { name: 'Sync now' })
  await expect(sync).toBeDisabled()
  await sync.hover({ force: true })
  await expect(page.getByText('to Sync to intervals.icu')).toBeVisible()
})

test("a Guest who signs up keeps their plan as the account's plan", async ({ page }) => {
  await planAWeek(page)
  await page.getByRole('link', { name: 'Sign in' }).first().click()
  await page.getByRole('button', { name: 'No account? Sign up' }).click()
  await page.getByLabel('Name').fill('Guest Runner')
  await page.getByLabel('Email').fill('guest@example.com')
  await page.getByLabel('Password').fill('violet-harbour-lantern-42')
  await page.getByRole('button', { name: 'Sign up' }).click()

  await expect(page.getByRole('button', { name: 'Account', exact: true })).toBeVisible()
  expect(await guestPlan(page)).toBeNull()
  await page.reload()
  await expect(page.getByLabel('Weekly Duration hours')).toHaveValue('7')
  await expect(page.getByLabel('Weekly Duration hours')).toBeEditable()
  await selectSubTDay(page)
  await expect(chosenSession(page)).toBeVisible()

  await signOut(page)
  await expect(page.getByRole('link', { name: 'Sign in' })).toBeVisible()
  await expect(page.getByLabel('Weekly Duration hours')).toHaveValue('6')
})

test('signing out and back in shows the account plan', async ({ page }) => {
  await planAWeek(page)
  await page.getByRole('link', { name: 'Sign in' }).first().click()
  await page.getByRole('button', { name: 'No account? Sign up' }).click()
  await page.getByLabel('Name').fill('Returning Runner')
  await page.getByLabel('Email').fill('returning@example.com')
  await page.getByLabel('Password').fill('violet-harbour-lantern-42')
  await page.getByRole('button', { name: 'Sign up' }).click()
  await expect(page.getByRole('button', { name: 'Account', exact: true })).toBeVisible()

  await signOut(page)
  await page.getByRole('link', { name: 'Sign in' }).first().click()
  await page.getByLabel('Email').fill('returning@example.com')
  await page.getByLabel('Password').fill('violet-harbour-lantern-42')
  await page.getByRole('main').getByRole('button', { name: 'Sign in' }).click()

  await expect(page.getByRole('button', { name: 'Account', exact: true })).toBeVisible()
  await expect(page.getByLabel('Weekly Duration hours')).toHaveValue('7')
  await expect(page.getByLabel('5K Time')).toHaveValue('19:45')
  await selectSubTDay(page)
  await expect(chosenSession(page)).toBeVisible()
})
