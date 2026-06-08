import { test, expect } from '@playwright/test'
import { hasSupabaseEnv } from './helpers.js'

test.describe('auth (Supabase configured)', () => {
  test.beforeEach(() => {
    test.skip(!hasSupabaseEnv(), 'Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in CI secrets')
  })

  test('login page shows LogiPulse branding', async ({ page }) => {
    await page.goto('/login')
    await expect(page.getByRole('heading', { name: /sign in/i })).toBeVisible()
    await expect(page.getByLabel(/email/i)).toBeVisible()
    await expect(page.getByLabel(/password/i)).toBeVisible()
    await expect(page.getByRole('button', { name: /sign in/i })).toBeVisible()
  })

  test('unauthenticated user redirects to login from dashboard', async ({ page }) => {
    await page.goto('/dashboard')
    await expect(page).toHaveURL(/\/login/)
  })
})

test.describe('bootstrap (no Supabase env)', () => {
  test.beforeEach(() => {
    test.skip(hasSupabaseEnv(), 'Supabase env is set — auth tests cover this path')
  })

  test('shows env setup screen when credentials are missing', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('heading', { name: /capstone backend/i })).toBeVisible()
    await expect(page.getByText(/LogiPulse Analytics/i).first()).toBeVisible()
  })
})
