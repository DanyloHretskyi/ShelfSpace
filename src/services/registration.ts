export const MIN_PASSWORD_LENGTH = 8

export type RegistrationFieldErrors = Partial<
  Record<'name' | 'email' | 'password', string>
>

export function validateRegistration(
  name: string,
  email: string,
  password: string,
) {
  const errors: RegistrationFieldErrors = {}
  if (!name.trim()) errors.name = 'Enter your name.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
    errors.email = 'Enter a valid email address.'
  if (password.length < MIN_PASSWORD_LENGTH)
    errors.password = `Use at least ${MIN_PASSWORD_LENGTH} characters.`
  return errors
}

export class RegistrationValidationError extends Error {
  readonly fields: RegistrationFieldErrors

  constructor(fields: RegistrationFieldErrors) {
    super(Object.values(fields).join(' '))
    this.name = 'RegistrationValidationError'
    this.fields = fields
  }
}
