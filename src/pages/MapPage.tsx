// src/pages/MapPage.tsx
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDemoState } from '../demoState'
import { Tag } from '../components/ui/Tag'

import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import L from 'leaflet'
import type { FulfillmentOption } from '../types'

// --- custom colored marker icons ---
const blueIcon = new L.Icon({
  iconUrl:
    'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-blue.png',
  shadowUrl:
    'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
})

const orangeIcon = new L.Icon({
  iconUrl:
    'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-orange.png',
  shadowUrl:
    'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
})

// glowing icon for “nearest order”
const glowIcon = new L.DivIcon({
  html: `
    <div style="
      width: 20px;
      height: 20px;
      background: #22c55e;
      border-radius: 50%;
      box-shadow: 0 0 16px 6px rgba(34, 197, 94, 0.7);
      border: 3px solid white;
    "></div>
  `,
  className: '',
  iconSize: [20, 20],
})

type TypeFilter = 'all' | 'group_buy' | 'ride_share'
type FulfillmentFilter = 'all' | FulfillmentOption

export function MapPage() {
  const { orders } = useDemoState()
  const navigate = useNavigate()

  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all')
  const [fulfillmentFilter, setFulfillmentFilter] =
    useState<FulfillmentFilter>('all')

  const [userPos, setUserPos] = useState<{ lat: number; lng: number } | null>(null)
  const [nearestId, setNearestId] = useState<string | null>(null)

  // apply filters
  let filteredOrders = orders
  if (typeFilter !== 'all') {
    filteredOrders = filteredOrders.filter(o => o.type === typeFilter)
  }
  if (typeFilter === 'group_buy' && fulfillmentFilter !== 'all') {
    filteredOrders = filteredOrders.filter(
      o => o.fulfillment === fulfillmentFilter,
    )
  }

  // --- get user geolocation (for “nearest order”) ---
  useEffect(() => {
    if (!navigator.geolocation) return

    navigator.geolocation.getCurrentPosition(
      pos => {
        setUserPos({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        })
      },
      err => {
        console.warn('Geolocation blocked or failed:', err)
      },
      { enableHighAccuracy: true },
    )
  }, [])

  // --- compute nearest order ---
  useEffect(() => {
    if (!userPos) return

    function dist(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
      const dx = a.lat - b.lat
      const dy = a.lng - b.lng
      return Math.sqrt(dx * dx + dy * dy)
    }

    let best: { id: string; d: number } | null = null

    orders.forEach(o => {
      if (o.lat == null || o.lng == null) return
      const d = dist(userPos, { lat: o.lat, lng: o.lng })
      if (!best || d < best.d) {
        best = { id: o.id, d }
      }
    })

    if (best) setNearestId(best.id)
  }, [userPos, orders])

  const handleTypeChange = (val: TypeFilter) => {
    setTypeFilter(val)
    // 切换类型时，清空 fulfillmentFilter（防止之前选了 pickup-only 把 ride 全过滤掉）
    setFulfillmentFilter('all')
  }

  return (
    <div className="page">
      <Link to="/" className="page-back-link">
        ← Back to home
      </Link>

      <header className="page-header" style={{ marginTop: 8 }}>
        <h1 className="page-title">HiveShare map</h1>
        <p className="page-subtitle">
          Ride-shares show pickup locations; group-buys show pickup spots for items.
        </p>
      </header>

      {/* -------------------- Type filter tabs -------------------- */}
      <div
        style={{
          display: 'inline-flex',
          padding: 4,
          borderRadius: 999,
          background: '#e5e7eb',
          marginBottom: 8,
        }}
      >
        {([
          { id: 'all', label: 'All' },
          { id: 'group_buy', label: 'Group-buys' },
          { id: 'ride_share', label: 'Ride-shares' },
        ] as const).map(tab => {
          const isActive = typeFilter === tab.id
          return (
            <button
              key={tab.id}
              onClick={() => handleTypeChange(tab.id)}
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

      {/* -------------------- Fulfillment filter for group-buys -------------------- */}
      {typeFilter === 'group_buy' && (
        <div
          style={{
            display: 'inline-flex',
            padding: 4,
            borderRadius: 999,
            background: '#f3f4f6',
            marginBottom: 12,
            marginLeft: 8,
          }}
        >
          {[
            { id: 'all', label: 'All' },
            { id: 'pickup_only', label: 'Pickup only' },
            { id: 'pickup_or_delivery', label: 'Pickup + delivery' },
          ].map(tab => {
            const isActive = fulfillmentFilter === tab.id
            return (
              <button
                key={tab.id}
                onClick={() => setFulfillmentFilter(tab.id as FulfillmentFilter)}
                style={{
                  border: 'none',
                  background: isActive ? '#ffffff' : 'transparent',
                  borderRadius: 999,
                  padding: '4px 12px',
                  fontSize: '0.8rem',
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
      )}

      {/* -------------------- Map -------------------- */}
      <div
        style={{
          height: '70vh',
          borderRadius: 16,
          overflow: 'hidden',
          marginTop: 8,
        }}
      >
        <MapContainer
          center={[43.0766, -89.4125]} // UW–Madison
          zoom={12}
          style={{ height: '100%', width: '100%' }}
        >
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

          {/* User position marker */}
          {userPos && (
            <Marker
              position={[userPos.lat, userPos.lng]}
              icon={new L.DivIcon({
                html: `
                  <div style="
                    width: 16px;
                    height: 16px;
                    background: #0ea5e9;
                    border-radius: 50%;
                    box-shadow: 0 0 12px 4px rgba(14,165,233,0.5);
                    border: 3px solid white;
                  "></div>
                `,
                className: '',
                iconSize: [16, 16],
              })}
            />
          )}

          {/* Order markers */}
          {filteredOrders.map(order => {
            if (order.lat == null || order.lng == null) return null

            // choose icon by type, highlight nearest
            let icon: L.Icon | L.DivIcon =
              order.type === 'group_buy' ? blueIcon : orangeIcon
            if (order.id === nearestId) {
              icon = glowIcon
            }

            const spotsLeft =
              order.maxParticipants - order.currentParticipants

            const isGroupBuy = order.type === 'group_buy'

            const fulfillmentLabel =
              order.fulfillment === 'pickup_only'
                ? 'Pickup only'
                : order.fulfillment === 'pickup_or_delivery'
                ? 'Pickup + delivery'
                : 'Not specified'

            return (
              <Marker key={order.id} position={[order.lat, order.lng]} icon={icon}>
                <Popup>
                  {/* Tile */}
                  <div style={{ fontWeight: 600, marginBottom: 4 }}>{order.title}</div>

                  {/* ride / group-buy */}
                  {isGroupBuy ? (
                    <div style={{ marginBottom: 4, fontSize: '0.9rem' }}>
                      Pickup spot: {order.location}
                    </div>
                  ) : (
                    <div style={{ marginBottom: 4, fontSize: '0.9rem' }}>
                      Pickup: {order.location}
                      <br />
                      Destination: {order.destination ?? 'Not specified'}
                    </div>
                  )}

                  {/* Time */}
                  <div style={{ marginBottom: 4, fontSize: '0.85rem', color: '#4b5563' }}>
                    {order.time}
                  </div>

                  {/* Tag */}
                  <Tag color={isGroupBuy ? 'blue' : 'orange'}>
                    {isGroupBuy ? 'Group-buy' : 'Ride-share'}
                  </Tag>

                  {/* fulfillment 对 group-buy 更重要 */}
                  {isGroupBuy && (
                    <div
                      style={{
                        fontSize: '0.8rem',
                        color: '#6b7280',
                        marginTop: 4,
                      }}
                    >
                      Fulfillment: {fulfillmentLabel}
                    </div>
                  )}

                  {/* seats / price */}
                  <div
                    style={{
                      fontSize: '0.8rem',
                      color: '#6b7280',
                      marginTop: 4,
                    }}
                  >
                    {order.currentParticipants} / {order.maxParticipants}{' '}
                    joined · {spotsLeft > 0 ? `${spotsLeft} spots left` : 'No spots left'}
                    {order.pricePerPerson != null && (
                      <> · ${order.pricePerPerson} per person</>
                    )}
                  </div>

                  {/* 最近订单提示 */}
                  {order.id === nearestId && (
                    <div
                      style={{
                        fontSize: '0.85rem',
                        color: '#22c55e',
                        marginTop: 6,
                        fontWeight: 600,
                      }}
                    >
                      Nearest to you ⭐
                    </div>
                  )}

                  {/* 查看详情 */}
                  <button
                    className="btn btn-primary"
                    style={{
                      marginTop: 8,
                      width: '100%',
                      fontSize: '0.85rem',
                    }}
                    onClick={() => navigate(`/order/${order.id}`)}
                  >
                    View details →
                  </button>
                </Popup>
              </Marker>
            )
          })}
        </MapContainer>
      </div>
    </div>
  )
}
