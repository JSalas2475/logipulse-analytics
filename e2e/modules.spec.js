/* eslint-env node */
import { test, expect } from '@playwright/test'

const demoEmail = process.env.E2E_DEMO_EMAIL
const demoPassword = process.env.E2E_DEMO_PASSWORD
const hasDemoCreds = Boolean(demoEmail && demoPassword)

async function loginAsDemo(page) {
  await page.goto('/login')
  await page.getByLabel(/email/i).fill(demoEmail)
  await page.getByLabel(/password/i).fill(demoPassword)
  await page.getByRole('button', { name: /sign in/i }).click()
  await expect(page).not.toHaveURL(/\/login/, { timeout: 15000 })
}

test.describe('tenant module smoke', () => {
  test.beforeEach(() => {
    test.skip(!hasDemoCreds, 'Set E2E_DEMO_EMAIL and E2E_DEMO_PASSWORD for module smoke tests')
  })

  test('sidebar shows logistics modules after login', async ({ page }) => {
    await loginAsDemo(page)
    await expect(page.getByRole('link', { name: 'Control Tower' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Freight Audit' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Risk & Compliance' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Data Pipeline' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'LogiPulse AI' })).toBeVisible()
    await expect(page.getByRole('link', { name: /Integrations/i })).toBeVisible()
  })

  test('Control Tower loads KPI tiles', async ({ page }) => {
    await loginAsDemo(page)
    await page.goto('/dashboard')
    await expect(page.getByText('OTD', { exact: false }).first()).toBeVisible()
    await expect(page.getByText(/shipments at risk|active shipments/i).first()).toBeVisible()
  })

  test('LogiPulse AI page loads chat panel', async ({ page }) => {
    await loginAsDemo(page)
    await page.goto('/ia')
    await expect(page.getByRole('heading', { name: /LogiPulse AI/i })).toBeVisible()
    await expect(page.getByText(/logistics assistant/i)).toBeVisible()
    await expect(page.getByPlaceholder(/ask about shipments/i)).toBeVisible()
  })
})
