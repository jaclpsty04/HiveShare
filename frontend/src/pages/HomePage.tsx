// src/pages/HomePage.tsx
import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Card,
  CardBody,
  CardHeader,
  CardSubtitle,
  CardTitle,
} from '../components/ui/Card'
import { Tag } from '../components/ui/Tag'
import { useAppState } from '../appState'
import type { OrderType } from '../types'
import { CATEGORIES } from '../categories'


type FilterType = 'all' | OrderType

export function HomePage() {
  const { orders, loading } = useAppState()
  const [filter, setFilter] = useState<FilterType>('all')
  const [filterCategory, setFilterCategory] = useState<string>('all')

  let filteredOrders = orders

// 按 type（group_buy / ride_share）
if (filter !== 'all') {
  filteredOrders = filteredOrders.filter(o => o.type === filter)
}

// 再按 category
if (filterCategory !== 'all') {
  filteredOrders = filteredOrders.filter(o => o.category === filterCategory)
}


  return (
    <div className="page">
      <header className="page-header">
        <h1 className="page-title">HiveShare</h1>
        <p className="page-subtitle">
          A trust-based campus network for group-buys and ride-shares.
        </p>
      </header>

      {/* Filter tabs */}
      {/* Category filter */}
<div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
  <button
    onClick={() => setFilterCategory('all')}
    style={{
      padding: '6px 10px',
      borderRadius: 8,
      border: '1px solid #cbd5e1',
      background: filterCategory === 'all' ? '#eef2ff' : '#fff',
      cursor: 'pointer',
    }}
  >
    All categories
  </button>

  {Object.entries(CATEGORIES).map(([key, val]) => (
    <button
      key={key}
      onClick={() => setFilterCategory(key)}
      style={{
        padding: '6px 10px',
        borderRadius: 8,
        border: '1px solid #cbd5e1',
        background: filterCategory === key ? '#eef2ff' : '#fff',
        cursor: 'pointer',
      }}
    >
      {val.icon} {val.label}
    </button>
  ))}
</div>

      <div
        style={{
          display: 'inline-flex',
          padding: 4,
          borderRadius: 999,
          background: '#e5e7eb',
          marginBottom: 16,
        }}
      >
        {([
          { id: 'all', label: 'All' },
          { id: 'group_buy', label: 'Group buys' },
          { id: 'ride_share', label: 'Ride shares' },
        ] as const).map(tab => {
          const isActive = filter === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              style={{
                border: 'none',
                background: isActive ? '#ffffff' : 'transparent',
                borderRadius: 999,
                padding: '6px 16px',
                fontSize: '0.9rem',
                fontWeight: isActive ? 600 : 400,
                color: isActive ? '#111827' : '#4b5563',
                cursor: 'pointer',
              }}
            >
              {tab.label}
            </button>
          )
        })}
      </div>

      {/* Loading state */}
      {loading ? (
        <p style={{ fontSize: '0.9rem', color: '#6b7280' }}>Loading orders...</p>
      ) : filteredOrders.length === 0 ? (
        <p style={{ fontSize: '0.9rem', color: '#6b7280' }}>
          No orders found for this filter. Try switching back to "All".
        </p>
      ) : (
        <div style={{ display: 'grid', gap: 12 }}>
          {filteredOrders.map(order => {
            const isGroupBuy = order.type === 'group_buy'
            const spotsLeft = order.maxParticipants - order.currentParticipants
            const statusLabel =
              order.status === 'open'
                ? 'Open'
                : order.status === 'completed'
                ? 'Completed'
                : 'Closed'

            return (
              <Card key={order.id}>
                <CardHeader>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      justifyContent: 'space-between',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <Tag color={isGroupBuy ? 'blue' : 'orange'}>
                       {isGroupBuy ? 'Group buy' : 'Ride share'}
                       </Tag>

                      {order.category && (
                       <Tag color="gray">
                         {CATEGORIES[order.category]?.icon} {CATEGORIES[order.category]?.label}
                        </Tag>
                      )}
                    </div>

                    <CardTitle>{order.title}</CardTitle>

                    <Tag variant="outline" color="gray">
                      {statusLabel}
                    </Tag>
                  </div>
                  <CardSubtitle>
                    {order.location} · {order.time}
                  </CardSubtitle>
                </CardHeader>
                <CardBody>
                  <p
                    style={{
                      fontSize: '0.9rem',
                      color: '#4b5563',
                      marginBottom: 8,
                    }}
                  >
                    {order.description}
                  </p>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      fontSize: '0.9rem',
                    }}
                  >
                    <div>
                      <div>
                        Host: <strong>{order.creator.name}</strong> · credit{' '}
                        {order.creator.creditScore}
                      </div>
                      <div style={{ fontSize: '0.85rem', color: '#6b7280' }}>
                        {order.currentParticipants} / {order.maxParticipants} joined ·{' '}
                        {spotsLeft > 0
                          ? `${spotsLeft} spots left`
                          : 'No spots left'}
                      </div>
                    </div>
                    <Link to={`/order/${order.id}`} className="app-nav-link-active">
                      View details →
                    </Link>
                  </div>
                </CardBody>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
