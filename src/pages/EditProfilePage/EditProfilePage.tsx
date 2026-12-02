import { useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApi, useSession, useToast } from '../../app/providers/contexts'
import { useCancelOnEscape } from '../../app/useCancelOnEscape'
import {
  Button,
  ImagePicker,
  Input,
  StatusMessage,
  Textarea,
} from '../../ui'
import type { ImageStatus } from '../../ui/ImagePicker/ImagePicker'
import { validateImage } from '../../ui/ImagePicker/imageValidation'
import { PageHeading } from '../shared'
export function EditProfilePage() {
  const api = useApi()
  const { user, refresh } = useSession()
  const navigate = useNavigate()
  const showToast = useToast()
  const [name, setName] = useState(user!.name)
  const [bio, setBio] = useState(user!.bio)
  const [avatarUrl, setAvatarUrl] = useState(user!.avatarUrl)
  const [interests, setInterests] = useState(user!.interests.join(', '))
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [imageStatus, setImageStatus] = useState<ImageStatus>({
    busy: false,
    error: '',
  })
  useCancelOnEscape(cancel, busy)

  function cancel() {
    navigate('/profile')
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (busy || imageStatus.busy) return
    const validation = !name.trim()
      ? 'Enter a display name.'
      : validateImage(avatarUrl, false) || imageStatus.error
    if (validation) {
      setError(validation)
      return
    }
    setBusy(true)
    setError('')
    try {
      await api.updateProfile({
        name,
        bio,
        avatarUrl: avatarUrl.trim(),
        interests: interests
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      })
      await refresh()
      showToast('Profile updated.', 'success')
      navigate('/profile')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save your profile.')
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="narrow">
      <PageHeading
        title="Edit profile"
        description="Make this space your own."
      />
      <form onSubmit={submit} className="panel form" noValidate>
        <Input
          label="Display name *"
          value={name}
          maxLength={80}
          onChange={(e) => setName(e.target.value)}
          error={!name.trim() && error ? 'Enter a display name.' : undefined}
        />
        <ImagePicker
          label="Avatar (optional)"
          value={avatarUrl}
          onChange={setAvatarUrl}
          avatarName={name || user!.name}
          onStatusChange={setImageStatus}
          disabled={busy}
        />
        <Textarea
          label="Bio"
          value={bio}
          maxLength={500}
          onChange={(e) => setBio(e.target.value)}
        />
        <Input
          label="Interests"
          value={interests}
          onChange={(e) => setInterests(e.target.value)}
          hint="Separate with commas, e.g. books, vinyl, vintage."
        />
        {error && <StatusMessage tone="error">{error}</StatusMessage>}
        <div className="form-actions">
          <Button disabled={busy || imageStatus.busy} type="submit">
            {busy ? 'Saving…' : 'Save changes'}
          </Button>
          <Button
            variant="secondary"
            disabled={busy}
            onClick={cancel}
            aria-keyshortcuts="Escape"
          >
            Cancel
          </Button>
        </div>
      </form>
    </div>
  )
}
