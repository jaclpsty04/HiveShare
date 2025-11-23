// src/pages/NewOrderPage.tsx
import { useState } from 'react'
import type { FormEvent } from 'react'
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
import { useAppState } from '../appState'
import { useAuth } from '../authContext'

import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import L from 'leaflet'
import { CATEGORIES } from '../categories'
import type { CategoryKey } from '../categories'
import { CAMPUS_POIS } from '../campusPois'

// ---------- Types for search ----------
interface ClickHandlerProps {
  onSelect: (lat: number, lng: number) => void
}

interface SearchResult {
  displayName: string
  lat: number
  lon: number
  distanceKm?: number
}

function MapClickHandler({ onSelect }: ClickHandlerProps) {
  useMapEvents({
    click(e) {
      onSelect(e.latlng.lat, e.latlng.lng)
    },
  })
  return null
}

// Campus center (UW–Madison) for approximate distance
const CAMPUS_CENTER = { lat: 43.0766, lng: -89.4125 }

// Haversine distance in km
function distanceKm(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number },
): number {
  const R = 6371
  const dLat = ((b.lat - a.lat) * Math.PI) / 180
  const dLng = ((b.lng - a.lng) * Math.PI) / 180
  const lat1 = (a.lat * Math.PI) / 180
  const lat2 = (b.lat * Math.PI) / 180

  const sinDLat = Math.sin(dLat / 2)
  const sinDLng = Math.sin(dLng / 2)

  const c =
    sinDLat * sinDLat +
    sinDLng * sinDLng * Math.cos(lat1) * Math.cos(lat2)
  const d = 2 * Math.atan2(Math.sqrt(c), Math.sqrt(1 - c))
  return R * d
}

export function NewOrderPage() {
  const [type, setType] = useState<OrderType>('group_buy')
  const [category, setCategory] = useState<CategoryKey | ''>('')

  const [title, setTitle] = useState('')
  const [time, setTime] = useState('')
  const [location, setLocation] = useState('')
  const [maxParticipants, setMaxParticipants] = useState(2)
  const [pricePerPerson, setPricePerPerson] = useState<number | ''>('')

  const [lat, setLat] = useState<number | null>(null)
  const [lng, setLng] = useState<number | null>(null)
  const [showMapPicker, setShowMapPicker] = useState(false)

  // search state for campus POIs
  const [isSearchingLocation, setIsSearchingLocation] = useState(false)
  const [searchResults, setSearchResults] = useState<SearchResult[]>([])
  const [searchError, setSearchError] = useState<string | null>(null)

  const { createOrder } = useAppState()
  const { user } = useAuth()
  const navigate = useNavigate()

  // fix default marker icon in Vite
  const DefaultIcon = L.icon({
    iconUrl:
      'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
    shadowUrl:
      'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
  })
  L.Marker.prototype.options.icon = DefaultIcon

  async function handleSearchLocation() {
    if (!location.trim()) {
      alert('Please type a place name first.')
      return
    }

    setIsSearchingLocation(true)
    setSearchError(null)
    setSearchResults([])

    const query = location.trim().toLowerCase()

    try {
      // 1) local campus POI matches from CAMPUS_POIS
      const localMatches: SearchResult[] = CAMPUS_POIS.filter(p =>
        p.keywords.some(k => query.includes(k)) ||
        p.name.toLowerCase().includes(query),
      ).map(p => ({
        displayName: p.name,
        lat: p.lat,
        lon: p.lon,
        distanceKm: distanceKm(CAMPUS_CENTER, { lat: p.lat, lng: p.lon }),
      }))

      if (!localMatches.length) {
        setSearchError(
          'No campus results found. Try a more specific spot or pick on the map.',
        )
      } else {
        const sorted = localMatches
          .sort((a, b) => (a.distanceKm! - b.distanceKm!))
          .slice(0, 5)
        setSearchResults(sorted)
      }
    } catch (e) {
      console.error(e)
      setSearchError('Failed to search. Please try again in a moment.')
    } finally {
      setIsSearchingLocation(false)
    }
  }

  function handlePickSearchResult(result: SearchResult) {
    setLat(result.lat)
    setLng(result.lon)
    setLocation(result.displayName)
    setSearchResults([])
    setSearchError(null)
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()

    if (!user) {
      alert('Please log in to create an order.')
      return
    }

    if (!title || !time || !location || !maxParticipants) {
      alert(
        'Please fill in required fields: title / time / location / max participants.',
      )
      return
    }

    if (lat == null || lng == null) {
      alert(
        'Please pick a valid location from search results or from the map so we can place it on the map.',
      )
      return
    }

    try {
      const newId = await createOrder({
        type,
        title,
        time,
        location,
        maxParticipants,
        pricePerPerson: pricePerPerson === '' ? undefined : pricePerPerson,
        lat,
        lng,
        category: category === '' ? undefined : category,
      })

      alert('Order created! You will be redirected to the detail page.')
      navigate(`/order/${newId}`)
    } catch (error) {
      alert(`Failed to create order: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }

  function handleUseSelectedLocation() {
    if (lat != null && lng != null && !location.trim()) {
      setLocation(
        `Selected on map (${lat.toFixed(4)}, ${lng.toFixed(4)})`,
      )
    }
    setShowMapPicker(false)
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
        <h1 className="page-title">Create a new post</h1>
        <p className="page-subtitle">
          Set up a campus-only order and let other students join.
        </p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Basic details</CardTitle>
          <CardSubtitle>
            These details will be visible to everyone on campus.
          </CardSubtitle>
        </CardHeader>
        <CardBody>
          <form
            onSubmit={handleSubmit}
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
              maxWidth: 480,
            }}
          >
            {/* ------- Category selection -------- */}
            <div>
              <label
                style={{
                  fontSize: '0.9rem',
                  fontWeight: 500,
                  display: 'block',
                  marginBottom: 8,
                }}
              >
                Category
              </label>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))',
                  gap: 12,
                }}
              >
                {Object.entries(CATEGORIES).map(([key, val]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setCategory(key as CategoryKey)}
                    style={{
                      padding: '12px 10px',
                      background:
                        category === key ? '#eef2ff' : '#f8fafc',
                      border: '1px solid #cbd5e1',
                      borderRadius: 8,
                      cursor: 'pointer',
                    }}
                  >
                    <div style={{ fontSize: 28 }}>{val.icon}</div>
                    <div style={{ fontSize: '0.9rem' }}>{val.label}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* ------- Type ------- */}
            <div>
              <label
                style={{
                  fontSize: '0.9rem',
                  fontWeight: 500,
                  display: 'block',
                }}
              >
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

            {/* ------- Title ------- */}
            <div>
              <label
                style={{
                  fontSize: '0.9rem',
                  fontWeight: 500,
                  display: 'block',
                }}
              >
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

            {/* ------- Time ------- */}
            <div>
              <label
                style={{
                  fontSize: '0.9rem',
                  fontWeight: 500,
                  display: 'block',
                }}
              >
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
              <div
                style={{
                  fontSize: '0.8rem',
                  color: '#64748b',
                  marginTop: 4,
                }}
              >
                Your browser may show date/time in your local language, but it
                will be stored in a consistent format.
              </div>
            </div>

            {/* ------- Location + search + map ------- */}
            <div>
              <label
                style={{
                  fontSize: '0.9rem',
                  fontWeight: 500,
                  display: 'block',
                }}
              >
                Location (required)
              </label>
              <input
                type="text"
                value={location}
                onChange={e => {
                  setLocation(e.target.value)
                  setLat(null)
                  setLng(null)
                  setSearchResults([])
                  setSearchError(null)
                }}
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

              <div
                style={{
                  marginTop: 6,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  fontSize: '0.8rem',
                  color: '#64748b',
                  gap: 8,
                  flexWrap: 'wrap',
                }}
              >
                <span>
                  {lat != null && lng != null
                    ? `Map location: ${lat.toFixed(4)}, ${lng.toFixed(4)}`
                    : 'You can either search a campus spot or pick a point on the map.'}
                </span>
                <div style={{ display: 'flex', gap: 4 }}>
                  <button
                    type="button"
                    className="btn btn-ghost"
                    style={{ fontSize: '0.8rem', padding: '4px 8px' }}
                    onClick={handleSearchLocation}
                  >
                    {isSearchingLocation ? 'Searching...' : 'Search campus'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost"
                    style={{ fontSize: '0.8rem', padding: '4px 8px' }}
                    onClick={() => setShowMapPicker(true)}
                  >
                    Pick on map
                  </button>
                </div>
              </div>

              {searchError && (
                <div
                  style={{
                    marginTop: 4,
                    fontSize: '0.8rem',
                    color: '#b91c1c',
                  }}
                >
                  {searchError}
                </div>
              )}

              {searchResults.length > 0 && (
                <div
                  style={{
                    marginTop: 6,
                    padding: 6,
                    borderRadius: 8,
                    background: '#f1f5f9',
                    maxHeight: 160,
                    overflowY: 'auto',
                  }}
                >
                  {searchResults.map((r, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handlePickSearchResult(r)}
                      style={{
                        display: 'block',
                        width: '100%',
                        textAlign: 'left',
                        padding: '4px 6px',
                        borderRadius: 6,
                        border: 'none',
                        background: 'transparent',
                        fontSize: '0.8rem',
                        cursor: 'pointer',
                      }}
                    >
                      <div>{r.displayName}</div>
                      {r.distanceKm != null && (
                        <div
                          style={{
                            fontSize: '0.75rem',
                            color: '#6b7280',
                          }}
                        >
                          {r.distanceKm.toFixed(1)} km from campus
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* ------- Max participants ------- */}
            <div>
              <label
                style={{
                  fontSize: '0.9rem',
                  fontWeight: 500,
                  display: 'block',
                }}
              >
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

            {/* ------- Price ------- */}
            <div>
              <label
                style={{
                  fontSize: '0.9rem',
                  fontWeight: 500,
                  display: 'block',
                }}
              >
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

      {/* Map picker overlay */}
      {showMapPicker && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.55)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 40,
          }}
        >
          <div
            style={{
              width: '90%',
              maxWidth: 800,
              borderRadius: 16,
              background: '#ffffff',
              boxShadow: '0 20px 40px rgba(15, 23, 42, 0.35)',
              padding: 16,
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 4,
              }}
            >
              <div>
                <div
                  style={{
                    fontWeight: 600,
                    fontSize: '1rem',
                    marginBottom: 2,
                  }}
                >
                  Pick location on map
                </div>
                <div
                  style={{
                    fontSize: '0.85rem',
                    color: '#64748b',
                  }}
                >
                  Click on the map to set the meeting point for this order.
                </div>
              </div>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => setShowMapPicker(false)}
              >
                Close
              </button>
            </div>

            <div
              style={{
                height: 400,
                borderRadius: 12,
                overflow: 'hidden',
                border: '1px solid #e2e8f0',
              }}
            >
              <MapContainer
                center={[43.0766, -89.4125]} // UW–Madison campus
                zoom={12}
                style={{ height: '100%', width: '100%' }}
              >
                <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                <MapClickHandler
                  onSelect={(newLat, newLng) => {
                    setLat(newLat)
                    setLng(newLng)
                  }}
                />
                {lat != null && lng != null && (
                  <Marker position={[lat, lng]} />
                )}
              </MapContainer>
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginTop: 8,
                fontSize: '0.85rem',
                color: '#64748b',
              }}
            >
              <span>
                {lat != null && lng != null
                  ? `Selected: ${lat.toFixed(4)}, ${lng.toFixed(4)}`
                  : 'Click anywhere on the map to select a point.'}
              </span>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => {
                    setLat(null)
                    setLng(null)
                  }}
                >
                  Clear
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={lat == null || lng == null}
                  onClick={handleUseSelectedLocation}
                >
                  Use this location
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
