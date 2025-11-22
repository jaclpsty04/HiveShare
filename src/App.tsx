// src/App.tsx
import { NavLink, Route, Routes } from 'react-router-dom'
import { HomePage } from './pages/HomePage'
import { OrderDetailPage } from './pages/OrderDetailPage'
import { NewOrderPage } from './pages/NewOrderPage'
import { ProfilePage } from './pages/ProfilePage'
import { MapPage } from './pages/MapPage'

function App() {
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
      </nav>

      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/map" element={<MapPage />} />
        <Route path="/order/:id" element={<OrderDetailPage />} />
        <Route path="/new" element={<NewOrderPage />} />
        <Route path="/me" element={<ProfilePage />} />
      </Routes>
    </div>
  )
}

export default App

