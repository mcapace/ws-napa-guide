// Planner session — a signed, HttpOnly cookie issued once a visitor verifies
// their email. The page and the concierge API both check it server-side, so
// the email gate can't be skipped by calling the API directly.

import { createHmac, timingSafeEqual } from 'crypto'

export const PLAN_SESSION_COOKIE = 'ws_plan_session'
export const PLAN_SESSION_MAX_AGE_S = 60 * 60 * 24 * 90

/** Shared signing secret for one-time codes and planner sessions. */
export function planSecret(): string {
  return (
    process.env.PLAN_OTP_SECRET?.trim() ||
    process.env.SENDGRID_API_KEY?.trim() ||
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    ''
  )
}

function sign(email: string, expiresAt: number): string {
  return createHmac('sha256', planSecret())
    .update(`plan-session:${email}:${expiresAt}`)
    .digest('base64url')
}

/** Token for a verified email, or null when no signing secret is configured. */
export function createPlanSession(email: string, now = Date.now()): string | null {
  if (!planSecret()) return null
  const expiresAt = Math.floor(now / 1000) + PLAN_SESSION_MAX_AGE_S
  return `${Buffer.from(email).toString('base64url')}.${expiresAt}.${sign(email, expiresAt)}`
}

/** The verified email behind a session token, or null if it is missing, forged or expired. */
export function verifyPlanSession(
  token: string | null | undefined,
  now = Date.now(),
): { email: string } | null {
  if (!token || !planSecret()) return null
  const [encodedEmail, expiresRaw, signature, ...rest] = token.split('.')
  if (!encodedEmail || !expiresRaw || !signature || rest.length > 0) return null

  const expiresAt = Number(expiresRaw)
  if (!Number.isInteger(expiresAt) || expiresAt * 1000 <= now) return null

  const email = Buffer.from(encodedEmail, 'base64url').toString()
  const expected = Buffer.from(sign(email, expiresAt))
  const given = Buffer.from(signature)
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null
  return { email }
}
