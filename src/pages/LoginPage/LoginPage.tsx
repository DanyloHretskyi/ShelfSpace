import { useState } from 'react'
import type { FormEvent } from 'react'
import { Navigate } from 'react-router-dom'
import { useApi, useSession } from '../../app/providers/contexts'
import {
  MIN_PASSWORD_LENGTH,
  RegistrationValidationError,
  validateRegistration,
} from '../../services/registration'
import type { RegistrationFieldErrors } from '../../services/registration'
import { Button, Input, StatusMessage, Text } from '../../ui'
export function LoginPage() {
  const api = useApi()
  const { user, refresh } = useSession()
  const [register, setRegister] = useState(false)
  const [credentials, setCredentials] = useState({
    name: '',
    email: '',
    password: '',
  })
  const [fieldErrors, setFieldErrors] = useState<RegistrationFieldErrors>({})
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const { name, email, password } = credentials
  if (user) return <Navigate to="/profile" replace />
  function changeMode(nextRegister: boolean) {
    setRegister(nextRegister)
    setError('')
    setFieldErrors({})
  }
  function changeField(field: keyof typeof credentials, value: string) {
    setCredentials((previous) => ({ ...previous, [field]: value }))
    setFieldErrors((previous) =>
      previous[field] ? { ...previous, [field]: undefined } : previous,
    )
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    function showFieldErrors(errors: RegistrationFieldErrors) {
      setFieldErrors(errors)
      requestAnimationFrame(() => {
        form.querySelector<HTMLInputElement>('[aria-invalid="true"]')?.focus()
      })
    }
    setError('')
    if (register) {
      const errors = validateRegistration(name, email, password)
      if (Object.keys(errors).length) {
        showFieldErrors(errors)
        return
      }
      setFieldErrors({})
    }
    setBusy(true)
    try {
      if (register) await api.register(name, email, password)
      else await api.login(email, password)
      await refresh()
    } catch (e) {
      if (register && e instanceof RegistrationValidationError)
        showFieldErrors(e.fields)
      else
        setError(
          e instanceof Error ? e.message : 'Something went wrong. Try again.',
        )
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="auth-layout">
      <div className="auth-intro">
        <div className="stack">
          <div className="eyebrow">Collections with character</div>
          <Text variant="h1">
            Every object has a story.
            <br />
            Keep yours.
          </Text>
          <Text muted>
            Create virtual shelves, share your favorite finds, and discover
            other collections. Add photos and tags to your items, and save
            favorites from other collectors.
          </Text>
        </div>
        <div className="stack-small">
          <img className="shelf-mark" src="/images/shelfspace-mark.webp" alt="" width={96} height={96} />
          <Text variant="caption" muted>
            Your own space for special things.
          </Text>
        </div>
      </div>
      <section className="auth-form stack">
        <div className="row">
          <Button
            variant={!register ? 'secondary' : 'ghost'}
            onClick={() => changeMode(false)}
            aria-pressed={!register}
          >
            Log in
          </Button>
          <Button
            variant={register ? 'secondary' : 'ghost'}
            onClick={() => changeMode(true)}
            aria-pressed={register}
          >
            Register
          </Button>
        </div>
        <Text variant="h2">
          {register ? 'Start your collection' : 'Welcome back'}
        </Text>
        <form className="form" onSubmit={submit} noValidate>
          {register && (
            <Input
              label="Name"
              autoComplete="name"
              required
              value={name}
              onChange={(e) => changeField('name', e.target.value)}
              error={fieldErrors.name}
            />
          )}
          <Input
            label="Email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => changeField('email', e.target.value)}
            error={register ? fieldErrors.email : undefined}
          />
          <Input
            label="Password"
            type="password"
            autoComplete={register ? 'new-password' : 'current-password'}
            required
            value={password}
            onChange={(e) => changeField('password', e.target.value)}
            error={register ? fieldErrors.password : undefined}
            hint={
              register &&
              !fieldErrors.password &&
              password.length < MIN_PASSWORD_LENGTH
                ? `At least ${MIN_PASSWORD_LENGTH} characters.`
                : undefined
            }
          />
          {error && <StatusMessage tone="error">{error}</StatusMessage>}
          <Button type="submit" disabled={busy}>
            {busy ? 'Please wait…' : register ? 'Create account' : 'Log in'}
          </Button>
        </form>
        <Text variant="caption" muted>
          Learning prototype. Changes are saved in this browser.
        </Text>
      </section>
    </div>
  )
}
