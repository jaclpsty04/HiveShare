// src/App.tsx
import { useState } from 'react'
import { NavLink, Route, Routes } from 'react-router-dom'
import { HomePage } from './pages/HomePage'
import { OrderDetailPage } from './pages/OrderDetailPage'
import { NewOrderPage } from './pages/NewOrderPage'
import { ProfilePage } from './pages/ProfilePage'
import { MapPage } from './pages/MapPage'
import { useAuth } from './authContext'
import { LoginModal } from './components/LoginModal'

function App() {
  const { user, logout, isAuthenticated } = useAuth()
  const [showLogin, setShowLogin] = useState(false)

  return (
    <div className="app-shell">
      <nav className="app-nav">
        <div className="app-nav-title">HiveShare</div>
        <NavLink
          to="/"
          className={({ isActive }) =>
            `app-nav-link ${isActive ? 'app-nav-link-active' : ''}`
          }
          end
        >
          Home
        </NavLink>
        <NavLink
          to="/map"
          className={({ isActive }) =>
            `app-nav-link ${isActive ? 'app-nav-link-active' : ''}`
          }
        >
          Map
        </NavLink>
        <NavLink
          to="/new"
          className={({ isActive }) =>
            `app-nav-link ${isActive ? 'app-nav-link-active' : ''}`
          }
        >
          Create
        </NavLink>
        <NavLink
          to="/me"
          className={({ isActive }) =>
            `app-nav-link ${isActive ? 'app-nav-link-active' : ''}`
          }
        >
          Profile
        </NavLink>
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 12 }}>
          {isAuthenticated ? (
            <>
              <span style={{ fontSize: '0.9rem', color: '#64748b' }}>
                {user?.name}
              </span>
              <button
                onClick={logout}
                className="btn btn-ghost"
                style={{ fontSize: '0.9rem', padding: '4px 12px' }}
              >
                Logout
              </button>
            </>
          ) : (
            <button
              onClick={() => setShowLogin(true)}
              className="btn btn-primary"
              style={{ fontSize: '0.9rem', padding: '4px 12px' }}
            >
              Login
            </button>
          )}
        </div>
      </nav>

      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/map" element={<MapPage />} />
        <Route path="/order/:id" element={<OrderDetailPage />} />
        <Route path="/new" element={<NewOrderPage />} />
        <Route path="/me" element={<ProfilePage />} />
      </Routes>
      {showLogin && <LoginModal onClose={() => setShowLogin(false)} />}
    </div>
  )
}

export default App

