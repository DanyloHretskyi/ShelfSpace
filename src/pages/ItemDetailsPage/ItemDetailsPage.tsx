import { useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useApi, useSession, useToast } from '../../app/providers/contexts'
import { useLoad } from '../../app/useLoad'
import {
  Breadcrumbs,
  Button,
  ButtonLink,
  EmptyState,
  Icon,
  ProfilePreview,
  Tag,
  Text,
  Textarea,
} from '../../ui'
import { DeleteItemDialog } from '../DeleteItemDialog'
import { LoadBoundary, NotFound } from '../shared'
export function ItemDetailsPage() {
  const { itemId = '' } = useParams()
  const api = useApi()
  const { user: me } = useSession()
  const navigate = useNavigate()
  const showToast = useToast()
  const [comment, setComment] = useState('')
  const [busy, setBusy] = useState(false)
  const [deleteItemId, setDeleteItemId] = useState<string>()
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
    try {
      if (type === 'save') await api.toggleSaved(itemId)
      else if (type === 'react') await api.toggleReaction(itemId)
      else {
        await api.addComment(itemId, comment)
        setComment('')
      }
      state.reload()
    } catch (e) {
      showToast(
        e instanceof Error ? e.message : 'Could not complete this action.',
        'error',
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
      {(data) => {
        if (!data) return <NotFound title="Item not found" />
        const ownsItem = data.item.ownerId === me?.id
        const ownerPath =
          ownsItem ? '/profile' : `/users/${data.item.ownerId}`
        return (
          <div className="stack">
            <Breadcrumbs
              ancestors={[
                ...(data.owner ? [{ label: data.owner.name, to: ownerPath }] : []),
                {
                  label: data.shelf?.title ?? 'View shelf',
                  to: `/shelves/${data.item.shelfId}`,
                },
              ]}
              current={data.item.name}
            />
            <div className="item-detail">
              <img
                className="detail-image"
                src={data.item.imageUrl}
                alt={data.item.name}
              />
              <div className="item-detail-content stack">
                <div className="row">
                  <span className="item-category">{data.item.category}</span>
                  <Text variant="caption" muted>
                    {new Date(data.item.createdAt).toLocaleDateString('en-GB', {
                      timeZone: 'UTC',
                    })}
                  </Text>
                </div>
                <Text variant="h1">{data.item.name}</Text>
                {data.item.description?.trim() && (
                  <Text>{data.item.description}</Text>
                )}
                {data.item.tags.length > 0 && (
                  <ul className="item-tags row" role="list" aria-label="Tags">
                    {data.item.tags.map((tag) => (
                      <li key={tag}>
                        <Tag>{tag}</Tag>
                      </li>
                    ))}
                  </ul>
                )}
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
                  <div className="item-owner panel">
                    <ProfilePreview
                      name={data.owner.name}
                      avatarUrl={data.owner.avatarUrl}
                      caption="Collection owner"
                      to={ownerPath}
                    />
                  </div>
                )}
                <div className="row">
                  {ownsItem && (
                    <>
                      <ButtonLink to={`/items/${itemId}/edit`} variant="secondary">
                        Edit item
                      </ButtonLink>
                      <Button
                        variant="secondary"
                        className="item-delete"
                        disabled={busy}
                        onClick={() => setDeleteItemId(data.item.id)}
                      >
                        Delete item
                      </Button>
                    </>
                  )}
                  <Button
                    variant="secondary"
                    disabled={busy}
                    aria-pressed={data.social.saved}
                    onClick={() => void action('save')}
                  >
                    <Icon name="bookmark" filled={data.social.saved} />
                    {data.social.saved ? 'Saved' : 'Save'}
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
            <section
              className="item-comments narrow stack"
              aria-labelledby="item-comments-heading"
            >
              <Text variant="h2" id="item-comments-heading">
                Comments · {data.comments.length}
              </Text>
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
                <EmptyState title="Be the first to comment." variant="compact" />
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
            {ownsItem && deleteItemId === data.item.id && (
              <DeleteItemDialog
                item={data.item}
                onCancel={() => setDeleteItemId(undefined)}
                onDeleted={() =>
                  navigate(`/shelves/${data.item.shelfId}`, {
                    replace: true,
                  })
                }
              />
            )}
          </div>
        )
      }}
    </LoadBoundary>
  )
}
