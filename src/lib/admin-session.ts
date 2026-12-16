import { createHmac, timingSafeEqual } from 'crypto'
import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'

export const ADMIN_COOKIE = 'mp_admin'
const TTL_MS = 12 * 60 * 60 * 1000 // 12 horas

function secret(): string | null {
  return process.env.ADMIN_PASSWORD || null
}

function sign(payload: string, key: string): string {
  return createHmac('sha256', key).update(payload).digest('base64url')
}

export function passwordMatches(input: string): boolean {
  const key = secret()
  if (!key) return false
  const a = Buffer.from(input)
  const b = Buffer.from(key)
  return a.length === b.length && timingSafeEqual(a, b)
}

export function createSessionToken(): string {
  const key = secret()
  if (!key) throw new Error('ADMIN_PASSWORD no configurada')
  const exp = String(Date.now() + TTL_MS)
  return `${exp}.${sign(exp, key)}`
}

export function isAdmin(request: NextRequest): boolean {
  const key = secret()
  const token = request.cookies.get(ADMIN_COOKIE)?.value
  if (!key || !token) return false
  const [exp, mac] = token.split('.')
  if (!exp || !mac || Number(exp) < Date.now()) return false
  const expected = Buffer.from(sign(exp, key))
  const given = Buffer.from(mac)
  return expected.length === given.length && timingSafeEqual(expected, given)
}

export function unauthorized() {
  return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
}

export const cookieOptions = {
  httpOnly: true,
  secure: true,
  sameSite: 'strict' as const,
  path: '/',
  maxAge: TTL_MS / 1000,
}
