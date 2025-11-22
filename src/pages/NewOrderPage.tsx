// src/pages/NewOrderPage.tsx
import { FormEvent, useState } from 'react'
import type { OrderType } from '../types'
import { Link, useNavigate } from 'react-router-dom'
import {
  Card,
  CardBody,
  CardHeader,
  CardSubtitle,
  CardTitle,
} from '../components/ui/Card'
import { Tag } from '../components/ui/Tag'
import { useDemoState } from '../demoState'

export function NewOrderPage() {
  const [type, setType] = useState<OrderType>('group_buy')
  const [title, setTitle] = useState('')
  const [time, setTime] = useState('')
  const [location, setLocation] = useState('')
  const [maxParticipants, setMaxParticipants] = useState(2)
  const [pricePerPerson, setPricePerPerson] = useState<number | ''>('')

  const { createOrder } = useDemoState()
  const navigate = useNavigate()

  function handleSubmit(e: FormEvent) {
    e.preventDefault()

    if (!title || !time || !location || !maxParticipants) {
      alert('Please fill in required fields: title / time / location / max participants.')
      return
    }

    const newId = createOrder({
      type,
      title,
      time,
      location,
      maxParticipants,
      pricePerPerson: pricePerPerson === '' ? undefined : pricePerPerson,
    })

    alert('Order created! You will be redirected to the detail page.')
    navigate(`/order/${newId}`)
  }

  return (
    <div className="page">
      <Link to="/" className="page-back-link">
        ← Back to home
      </Link>

      <header className="page-header" style={{ marginTop: 8 }}>
        <div className="page-title-row">
          <Tag color={type === 'group_buy' ? 'blue' : 'orange'}>
            {type === 'group_buy' ? 'Group buy' : 'Ride share'}
          </Tag>
        </div>
        <h1 className="page-title">Create a new group buy / ride share</h1>
        <p className="page-subtitle">
          Set up a campus-only order and let other students join.
        </p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Basic details</CardTitle>
          <CardSubtitle>These details will be visible to everyone on campus.</CardSubtitle>
        </CardHeader>
        <CardBody>
          <form
            onSubmit={handleSubmit}
            style={{ display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 480 }}
          >
            <div>
              <label style={{ fontSize: '0.9rem', fontWeight: 500, display: 'block' }}>
                Type
              </label>
              <div style={{ marginTop: 4 }}>
                <label style={{ marginRight: 12, fontSize: '0.9rem' }}>
                  <input
                    type="radio"
                    name="type"
                    value="group_buy"
                    checked={type === 'group_buy'}
                    onChange={() => setType('group_buy')}
                  />{' '}
                  Group buy
                </label>
                <label style={{ fontSize: '0.9rem' }}>
                  <input
                    type="radio"
                    name="type"
                    value="ride_share"
                    checked={type === 'ride_share'}
                    onChange={() => setType('ride_share')}
                  />{' '}
                  Ride share
                </label>
              </div>
            </div>

            <div>
              <label style={{ fontSize: '0.9rem', fontWeight: 500, display: 'block' }}>
                Title (required)
              </label>
              <input
                type="text"
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="e.g. Costco grocery run on Saturday"
                style={{
                  width: '100%',
                  marginTop: 4,
                  padding: '8px 10px',
                  borderRadius: 8,
                  border: '1px solid #cbd5e1',
                  fontSize: '0.95rem',
                }}
              />
            </div>

            <div>
              <label style={{ fontSize: '0.9rem', fontWeight: 500, display: 'block' }}>
                Time (required)
              </label>
              <input
                type="datetime-local"
                value={time}
                onChange={e => setTime(e.target.value)}
                style={{
                  width: '100%',
                  marginTop: 4,
                  padding: '8px 10px',
                  borderRadius: 8,
                  border: '1px solid #cbd5e1',
                  fontSize: '0.95rem',
                }}
              />
              <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: 4 }}>
                Your browser may show date/time in your local language, but it will be stored in a
                consistent format.
              </div>
            </div>

            <div>
              <label style={{ fontSize: '0.9rem', fontWeight: 500, display: 'block' }}>
                Location (required)
              </label>
              <input
                type="text"
                value={location}
                onChange={e => setLocation(e.target.value)}
                placeholder="e.g. Memorial Union entrance"
                style={{
                  width: '100%',
                  marginTop: 4,
                  padding: '8px 10px',
                  borderRadius: 8,
                  border: '1px solid #cbd5e1',
                  fontSize: '0.95rem',
                }}
              />
            </div>

            <div>
              <label style={{ fontSize: '0.9rem', fontWeight: 500, display: 'block' }}>
                Max participants (required)
              </label>
              <input
                type="number"
                min={1}
                value={maxParticipants}
                onChange={e => setMaxParticipants(Number(e.target.value))}
                style={{
                  width: '100%',
                  marginTop: 4,
                  padding: '8px 10px',
                  borderRadius: 8,
                  border: '1px solid #cbd5e1',
                  fontSize: '0.95rem',
                }}
              />
            </div>

            <div>
              <label style={{ fontSize: '0.9rem', fontWeight: 500, display: 'block' }}>
                Estimated cost per person (optional)
              </label>
              <input
                type="number"
                min={0}
                value={pricePerPerson === '' ? '' : pricePerPerson}
                onChange={e => {
                  const v = e.target.value
                  setPricePerPerson(v === '' ? '' : Number(v))
                }}
                placeholder="e.g. 20"
                style={{
                  width: '100%',
                  marginTop: 4,
                  padding: '8px 10px',
                  borderRadius: 8,
                  border: '1px solid #cbd5e1',
                  fontSize: '0.95rem',
                }}
              />
            </div>

            <div style={{ marginTop: 8 }}>
              <button type="submit" className="btn btn-primary">
                Publish
              </button>
            </div>
          </form>
        </CardBody>
      </Card>
    </div>
  )
}

