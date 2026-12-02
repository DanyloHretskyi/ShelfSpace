import type { PasswordVerifier } from './mockState'

async function derive(password: string, salt: Uint8Array<ArrayBuffer>) {
  const key = await crypto.subtle.importKey(
    'raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits'],
  )
  return crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 600_000 }, key, 256)
}

export async function createVerifier(password: string): Promise<PasswordVerifier> {
  const salt = crypto.getRandomValues(new Uint8Array(16))
  return { salt, hash: await derive(password, salt) }
}

export async function matchesVerifier(password: string, verifier: PasswordVerifier): Promise<boolean> {
  const derived = new Uint8Array(await derive(password, verifier.salt))
  const expected = new Uint8Array(verifier.hash)
  return derived.every((byte, index) => byte === expected[index])
}
