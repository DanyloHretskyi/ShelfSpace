import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useApi, useSession } from '../../app/providers/contexts'
import { useLoad } from '../../app/useLoad'
import {
  Button,
  ButtonLink,
  EmptyState,
  ProfilePreview,
  StatusMessage,
  Tag,
  Text,
  Textarea,
} from '../../ui'
import { LoadBoundary, NotFound } from '../shared'
export function ItemDetailsPage() {
  const { itemId = '' } = useParams()
  const api = useApi()
  const { user: me } = useSession()
  const [comment, setComment] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const state = useLoad(`item-${itemId}`, async () => {
    const item = await api.getItem(itemId)
    if (!item) return null
    const comments = await api.getComments(itemId)
    const authors = await Promise.all(
      [...new Set(comments.map((c) => c.authorId))].map((id) =>
        api.getUser(id),
      ),
    )
    return {
      item,
      shelf: await api.getShelf(item.shelfId),
      positions: await api.getPositions(item.shelfId),
      owner: await api.getUser(item.ownerId),
      social: await api.getSocialState(itemId),
      comments,
      authors,
    }
  })
  async function action(type: 'save' | 'react' | 'comment') {
    setBusy(true)
    setError('')
    try {
      if (type === 'save') await api.toggleSaved(itemId)
      else if (type === 'react') await api.toggleReaction(itemId)
      else {
        await api.addComment(itemId, comment)
        setComment('')
      }
      state.reload()
    } catch (e) {
      setError(
        e instanceof Error ? e.message : 'Could not complete this action.',
      )
    } finally {
      setBusy(false)
    }
  }
  function submit(e: FormEvent) {
    e.preventDefault()
    void action('comment')
  }
  return (
    <LoadBoundary state={state}>
      {(data) =>
        !data ? (
          <NotFound title="Item not found" />
        ) : (
          <div className="stack">
            <div>
              <Link to={`/shelves/${data.item.shelfId}`}>
                ← {data.shelf?.title ?? 'Back to shelf'}
              </Link>
            </div>
            <div className="item-detail">
              <img
                className="detail-image"
                src={data.item.imageUrl}
                alt={data.item.name}
              />
              <div className="stack">
                <div className="row">
                  <Tag>{data.item.category}</Tag>
                  <Text variant="caption" muted>
                    {new Date(data.item.createdAt).toLocaleDateString('en-GB', {
                      timeZone: 'UTC',
                    })}
                  </Text>
                </div>
                <Text variant="h1">{data.item.name}</Text>
                <Text>{data.item.description}</Text>
                <div className="row">
                  {data.item.tags.map((t) => (
                    <Tag key={t}>{t}</Tag>
                  ))}
                </div>
                {data.item.positionId && (
                  <Text variant="caption" muted>
                    Position:{' '}
                    {data.positions.find(
                      (position) => position.id === data.item.positionId,
                    )?.code ?? 'Unassigned'}
                    {data.positions.find(
                      (position) => position.id === data.item.positionId,
                    )?.label
                      ? ` — ${data.positions.find((position) => position.id === data.item.positionId)!.label}`
                      : ''}
                  </Text>
                )}
                {data.owner && (
                  <div className="panel">
                    <ProfilePreview
                      name={data.owner.name}
                      avatarUrl={data.owner.avatarUrl}
                      caption="Collection owner"
                      to={
                        data.owner.id === me?.id
                          ? '/profile'
                          : `/users/${data.owner.id}`
                      }
                    />
                  </div>
                )}
                <div className="row">
                  {data.item.ownerId === me?.id && (
                    <ButtonLink
                      to={`/items/${itemId}/edit`}
                      variant="secondary"
                    >
                      Edit item
                    </ButtonLink>
                  )}
                  <Button
                    variant="secondary"
                    disabled={busy}
                    aria-pressed={data.social.saved}
                    onClick={() => void action('save')}
                  >
                    {data.social.saved ? '★ Saved' : '☆ Save'}
                  </Button>
                  <Button
                    variant="secondary"
                    disabled={busy}
                    aria-pressed={data.social.reacted}
                    onClick={() => void action('react')}
                  >
                    {data.social.reacted ? '♥' : '♡'} Like ·{' '}
                    {data.social.reactionCount}
                  </Button>
                </div>
              </div>
            </div>
            {error && <StatusMessage tone="error">{error}</StatusMessage>}
            <section className="narrow stack">
              <Text variant="h2">Comments · {data.comments.length}</Text>
              {data.comments.length ? (
                <div>
                  {data.comments.map((c) => (
                    <article key={c.id} className="comment stack-small">
                      <Text variant="h3">
                        {data.authors.find((a) => a?.id === c.authorId)?.name ??
                          'Collector'}
                      </Text>
                      <Text>{c.text}</Text>
                      <Text variant="caption" muted>
                        {new Date(c.createdAt).toLocaleDateString('en-GB', {
                          timeZone: 'UTC',
                        })}
                      </Text>
                    </article>
                  ))}
                </div>
              ) : (
                <EmptyState
                  title="Start a conversation"
                  description="Share your thoughts about this item."
                />
              )}
              <form onSubmit={submit} className="form">
                <Textarea
                  label="Your comment"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  maxLength={1000}
                  hint="Up to 1,000 characters."
                />
                <div>
                  <Button disabled={busy || !comment.trim()} type="submit">
                    Add comment
                  </Button>
                </div>
              </form>
            </section>
          </div>
        )
      }
    </LoadBoundary>
  )
}
