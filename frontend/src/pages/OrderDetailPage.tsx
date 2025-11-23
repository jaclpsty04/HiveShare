// src/pages/OrderDetailPage.tsx
import { useState, useEffect } from 'react'
import type { FormEvent } from 'react'
import { useParams, Link } from 'react-router-dom'
import {
  Card,
  CardBody,
  CardHeader,
  CardSubtitle,
  CardTitle,
} from '../components/ui/Card'
import { Tag } from '../components/ui/Tag'
import { CreditScoreCard } from '../components/ui/CreditScoreCard'
import { useAppState } from '../appState'
import { useAuth } from '../authContext'

export function OrderDetailPage() {
  const { orders, joinOrder, completeOrder, refreshOrders } = useAppState()
  const { user } = useAuth()
  const [reviews, setReviews] = useState<Array<{ id: string; orderId: string; authorName: string; rating: number; comment: string; time: string }>>([])
  
  // Refresh orders when component mounts to get latest data
  useEffect(() => {
    refreshOrders()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const params = useParams()
  const orderId = params.id
  const order = orders.find(o => o.id === orderId)

  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')

  if (!order) {
    return (
      <div className="page">
        <p>Order not found.</p>
        <Link to="/" className="page-back-link">
          ← Back to home
        </Link>
      </div>
    )
  }

  const isGroupBuy = order.type === 'group_buy'

  const statusLabel =
    order.status === 'open'
      ? 'Open for join'
      : order.status === 'completed'
      ? 'Completed'
      : 'Closed'

  const statusColor =
    order.status === 'open'
      ? 'green'
      : order.status === 'completed'
      ? 'blue'
      : 'gray'

  const isFull = order.currentParticipants >= order.maxParticipants
  const canJoin = order.status === 'open' && !isFull

  // fulfillment label
  const fulfillmentLabel =
    order.fulfillment === 'pickup_only'
      ? 'Pickup only'
      : order.fulfillment === 'pickup_or_delivery'
      ? 'Pickup or delivery'
      : 'Not specified'

  // reviews for this order
  const orderReviews = reviews.filter(r => r.orderId === order.id)
  const averageRating =
    orderReviews.length > 0
      ? orderReviews.reduce((sum, r) => sum + r.rating, 0) / orderReviews.length
      : null

  const handleSubmitReview = (e: FormEvent) => {
    e.preventDefault()
    if (!comment.trim()) {
      alert('Please write a short comment.')
      return
    }

    // For now, reviews are stored locally (not in backend)
    const newReview = {
      id: `rev_${Date.now()}`,
      orderId: order.id,
      authorName: user?.name || 'Anonymous',
      rating,
      comment: comment.trim(),
      time: 'Just now',
    }
    setReviews(prev => [newReview, ...prev])

    setComment('')
    setRating(5)
  }

  return (
    <div className="page">
      {/* Header */}
      <header className="page-header">
        <Link to="/" className="page-back-link">
          ← Back to home
        </Link>

        <div className="page-title-row">
          <Tag color={isGroupBuy ? 'blue' : 'orange'}>
            {isGroupBuy ? 'Group buy' : 'Ride share'}
          </Tag>
          <Tag variant="outline" color={statusColor as any}>
            {statusLabel}
          </Tag>
        </div>

        <h1 className="page-title">{order.title}</h1>
        <p className="page-subtitle">
          Hosted by {order.creator.name} · {order.location}
        </p>
      </header>

      {/* Main layout */}
      <div className="layout-two-column">
        {/* Left column: order details + items + reviews */}
        <div>
          <Card>
            <CardHeader>
              <CardTitle>Overview</CardTitle>
              <CardSubtitle>
                Key details about this {isGroupBuy ? 'group buy' : 'ride share'}.
              </CardSubtitle>
            </CardHeader>
            <CardBody>
              <dl
                style={{
                  display: 'grid',
                  gridTemplateColumns: '140px 1fr',
                  rowGap: 6,
                }}
              >
                <dt style={{ color: '#64748b', fontSize: '0.9rem' }}>Time</dt>
                <dd>{order.time}</dd>

                <dt style={{ color: '#64748b', fontSize: '0.9rem' }}>Location</dt>
                <dd>{order.location}</dd>

                <dt style={{ color: '#64748b', fontSize: '0.9rem' }}>
                  Participants
                </dt>
                <dd>
                  {order.currentParticipants} / {order.maxParticipants}
                </dd>

                {order.pricePerPerson != null && (
                  <>
                    <dt style={{ color: '#64748b', fontSize: '0.9rem' }}>
                      Est. per person
                    </dt>
                    <dd>${order.pricePerPerson}</dd>
                  </>
                )}

                <dt style={{ color: '#64748b', fontSize: '0.9rem' }}>
                  Fulfillment
                </dt>
                <dd>{fulfillmentLabel}</dd>
              </dl>
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Description</CardTitle>
            </CardHeader>
            <CardBody>
              <p>{order.description || 'No additional description.'}</p>
            </CardBody>
          </Card>

          {/* Items to buy / share */}
          {order.items && order.items.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Items in this order</CardTitle>
                <CardSubtitle>
                  Bulk items that will be bought and shared with participants.
                </CardSubtitle>
              </CardHeader>
              <CardBody>
                <ul className="list-plain">
                  {order.items.map(item => (
                    <li
                      key={item.id}
                      style={{
                        padding: '8px 10px',
                        borderRadius: 10,
                        background: '#f8fafc',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 2,
                        marginTop: 6,
                      }}
                    >
                      <div style={{ fontWeight: 500 }}>{item.name}</div>
                      <div
                        style={{
                          fontSize: '0.85rem',
                          color: '#475569',
                        }}
                      >
                        {item.quantity}
                      </div>
                      {item.note && (
                        <div
                          style={{
                            fontSize: '0.8rem',
                            color: '#6b7280',
                          }}
                        >
                          {item.note}
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              </CardBody>
            </Card>
          )}

          {/* Reviews section */}
          <Card>
            <CardHeader>
              <CardTitle>Rating & reviews</CardTitle>
              <CardSubtitle>
                Share your experience to help other students decide.
              </CardSubtitle>
            </CardHeader>
            <CardBody>
              {/* Summary */}
              {averageRating != null ? (
                <div style={{ marginBottom: 12 }}>
                  <div style={{ fontWeight: 500 }}>
                    Average rating:{' '}
                    {averageRating.toFixed(1)} / 5 · {orderReviews.length} review
                    {orderReviews.length > 1 ? 's' : ''}
                  </div>
                </div>
              ) : (
                <p style={{ fontSize: '0.9rem', color: '#6b7280', marginBottom: 12 }}>
                  No reviews yet. Be the first to leave a review after the order.
                </p>
              )}

              {/* Review form */}
              <form
                onSubmit={handleSubmitReview}
                style={{
                  marginBottom: 16,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                }}
              >
                <div>
                  <label
                    style={{
                      fontSize: '0.9rem',
                      fontWeight: 500,
                      display: 'block',
                    }}
                  >
                    Your rating
                  </label>
                  <select
                    value={rating}
                    onChange={e => setRating(Number(e.target.value))}
                    style={{
                      marginTop: 4,
                      padding: '6px 8px',
                      borderRadius: 8,
                      border: '1px solid #cbd5e1',
                      fontSize: '0.9rem',
                    }}
                  >
                    <option value={5}>5 - Great</option>
                    <option value={4}>4 - Good</option>
                    <option value={3}>3 - OK</option>
                    <option value={2}>2 - Not great</option>
                    <option value={1}>1 - Bad</option>
                  </select>
                </div>

                <div>
                  <label
                    style={{
                      fontSize: '0.9rem',
                      fontWeight: 500,
                      display: 'block',
                    }}
                  >
                    Comment
                  </label>
                  <textarea
                    value={comment}
                    onChange={e => setComment(e.target.value)}
                    rows={3}
                    placeholder="What went well? Anything others should know?"
                    style={{
                      width: '100%',
                      marginTop: 4,
                      padding: '8px 10px',
                      borderRadius: 8,
                      border: '1px solid #cbd5e1',
                      fontSize: '0.9rem',
                      resize: 'vertical',
                    }}
                  />
                </div>

                <div>
                  <button type="submit" className="btn btn-primary">
                    Submit review
                  </button>
                </div>
              </form>

              {/* Review list */}
              {orderReviews.length > 0 && (
                <ul className="list-plain">
                  {orderReviews.map(r => (
                    <li
                      key={r.id}
                      style={{
                        padding: '8px 10px',
                        borderRadius: 10,
                        background: '#f8fafc',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 2,
                        marginTop: 6,
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                        }}
                      >
                        <span style={{ fontWeight: 500 }}>{r.authorName}</span>
                        <span
                          style={{
                            fontSize: '0.85rem',
                            color: '#6b7280',
                          }}
                        >
                          {r.time}
                        </span>
                      </div>
                      <div
                        style={{
                          fontSize: '0.85rem',
                          color: '#f97316',
                          fontWeight: 500,
                        }}
                      >
                        {r.rating} / 5
                      </div>
                      <div style={{ fontSize: '0.9rem' }}>{r.comment}</div>
                    </li>
                  ))}
                </ul>
              )}
            </CardBody>
          </Card>
        </div>

        {/* Right column: host + actions */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Card>
            <CardHeader>
              <CardTitle>Host</CardTitle>
              <CardSubtitle>This person created the order.</CardSubtitle>
            </CardHeader>
            <CardBody>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  marginBottom: 8,
                }}
              >
                <div
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: '999px',
                    background: '#e2e8f0',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 600,
                    color: '#111827',
                  }}
                >
                  {order.creator.name[0]?.toUpperCase()}
                </div>
                <div>
                  <div style={{ fontWeight: 500 }}>{order.creator.name}</div>
                  <div style={{ fontSize: '0.85rem', color: '#64748b' }}>
                    {order.creator.email}
                  </div>
                </div>
              </div>

              <CreditScoreCard score={order.creator.creditScore} />
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>
                Join this {isGroupBuy ? 'group buy' : 'ride share'}
              </CardTitle>
              <CardSubtitle>
                Confirm you can commit to the time and location.
              </CardSubtitle>
            </CardHeader>
            <CardBody>
              <button
                className="btn btn-primary"
                style={{ width: '100%' }}
                disabled={!canJoin || !user}
                onClick={async () => {
                  if (!canJoin || !user) return
                  try {
                    await joinOrder(order.id)
                    alert('Successfully joined this order!')
                  } catch (error) {
                    alert(`Failed to join order: ${error instanceof Error ? error.message : 'Unknown error'}`)
                  }
                }}
              >
                {isFull
                  ? 'No spots left'
                  : order.status !== 'open'
                  ? 'Order is closed'
                  : 'Join now'}
              </button>
              <button
                className="btn btn-ghost"
                style={{ width: '100%', marginTop: 8 }}
                onClick={() => {
                  alert('In a real app this would open a chat with the host.')
                }}
              >
                Message host (mock)
              </button>
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  )
}
