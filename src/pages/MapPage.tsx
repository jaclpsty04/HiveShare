// src/pages/MapPage.tsx
import { Link } from 'react-router-dom'

export function MapPage() {
  const mapSrc =
    'https://www.openstreetmap.org/export/embed.html?bbox=-89.55%2C43.05%2C-89.35%2C43.09&layer=mapnik&marker=43.0766%2C-89.3994'
  const mapLink =
    'https://www.openstreetmap.org/?mlat=43.0766&mlon=-89.3994#map=14/43.0766/-89.3994'

  return (
    <div className="page">
      <Link to="/" className="page-back-link">
        ← Back to home
      </Link>

      <header className="page-header" style={{ marginTop: 8 }}>
        <h1 className="page-title">Campus map</h1>
        <p className="page-subtitle">
          Demo campus map centered on UW–Madison. This can later be replaced with
          a fully interactive map with live orders.
        </p>
      </header>

      <div
        style={{
          borderRadius: 16,
          overflow: 'hidden',
          border: '1px solid #e2e8f0',
          boxShadow: '0 1px 3px rgba(15, 23, 42, 0.12)',
        }}
      >
        <iframe
          title="Campus map"
          src={mapSrc}
          style={{ border: 0, width: '100%', height: '480px' }}
          loading="lazy"
        />
      </div>

      <p style={{ marginTop: 8, fontSize: '0.85rem', color: '#64748b' }}>
        Map powered by{' '}
        <a href={mapLink} target="_blank" rel="noreferrer">
          OpenStreetMap
        </a>
        . In the full product, each group buy / ride share could appear as a marker
        here.
      </p>
    </div>
  )
}
