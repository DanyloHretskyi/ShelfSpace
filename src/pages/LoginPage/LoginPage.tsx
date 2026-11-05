import { useState } from 'react'
import type { FormEvent } from 'react'
import { Navigate } from 'react-router-dom'
import { useApi, useSession } from '../../app/providers/contexts'
import { DEMO_EMAIL, DEMO_PASSWORD } from '../../services/catalog'
import { Button, Input, StatusMessage, Text } from '../../ui'
export function LoginPage() {
  const api = useApi()
  const { user, refresh } = useSession()
  const [register, setRegister] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  if (user) return <Navigate to="/profile" replace />
  async function submit(event: FormEvent) {
    event.preventDefault()
    setError('')
    setBusy(true)
    try {
      if (register) await api.register(name, email, password)
      else await api.login(email, password)
      await refresh()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Authorization error.')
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
            other collections.
          </Text>
        </div>
        <div className="stack-small">
          <div className="shelf-mark" aria-hidden="true">
            ▥
          </div>
          <Text variant="caption" muted>
            Your own space for special things.
          </Text>
        </div>
      </div>
      <section className="auth-form stack">
        <div className="row">
          <Button
            variant={!register ? 'secondary' : 'ghost'}
            onClick={() => {
              setRegister(false)
              setError('')
            }}
            aria-pressed={!register}
          >
            Log in
          </Button>
          <Button
            variant={register ? 'secondary' : 'ghost'}
            onClick={() => {
              setRegister(true)
              setError('')
            }}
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
              onChange={(e) => setName(e.target.value)}
            />
          )}
          <Input
            label="Email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={error ? 'Check your account details.' : undefined}
          />
          <Input
            label="Password"
            type="password"
            autoComplete={register ? 'new-password' : 'current-password'}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            hint={register ? 'At least 8 characters.' : undefined}
          />
          {error && <StatusMessage tone="error">{error}</StatusMessage>}
          <Button type="submit" disabled={busy}>
            {busy ? 'Please wait…' : register ? 'Create account' : 'Log in'}
          </Button>
        </form>
        <div className="panel stack-small">
          <Text variant="h3">Try the demo</Text>
          <Text variant="caption" muted>
            Email: {DEMO_EMAIL}
            <br />
            Password: {DEMO_PASSWORD}
          </Text>
          <Button
            variant="ghost"
            onClick={() => {
              setRegister(false)
              setEmail(DEMO_EMAIL)
              setPassword(DEMO_PASSWORD)
              setError('')
            }}
          >
            Fill demo credentials
          </Button>
        </div>
        <Text variant="caption" muted>
          Learning prototype. Changes last until the page is refreshed.
        </Text>
      </section>
    </div>
  )
}
