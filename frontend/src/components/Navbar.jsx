import React, { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { userAPI } from '../services/api'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [search, setSearch] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [unread, setUnread] = useState(0)

  useEffect(() => {
    userAPI.getNotifications().then(r => setUnread(r.data.filter(n => !n.is_read).length)).catch(() => {})
  }, [location])

  const handleSearch = async (val) => {
    setSearch(val)
    if (val.length > 1) {
      const res = await userAPI.search(val)
      setSearchResults(res.data)
    } else setSearchResults([])
  }

  const isActive = (path) => location.pathname === path

  return (
    <nav style={{ background: 'white', borderBottom: '1px solid #e2e8f0', position: 'sticky', top: 0, zIndex: 100, boxShadow: '0 1px 6px rgba(0,0,0,0.06)' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '0 20px', display: 'flex', alignItems: 'center', height: 60, gap: 20 }}>
        {/* Logo */}
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
          <span style={{ fontSize: 24 }}>✨</span>
          <span style={{ fontSize: 20, fontWeight: 800, color: '#6366f1' }}>Vibe</span>
        </Link>

        {/* Search */}
        <div style={{ flex: 1, maxWidth: 320, position: 'relative' }}>
          <input
            className="input"
            placeholder="🔍 Search users..."
            value={search}
            onChange={e => handleSearch(e.target.value)}
            style={{ padding: '8px 14px', fontSize: 13 }}
          />
          {searchResults.length > 0 && (
            <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, background: 'white', borderRadius: 10, boxShadow: '0 8px 24px rgba(0,0,0,0.12)', border: '1px solid #e2e8f0', zIndex: 200, overflow: 'hidden', marginTop: 4 }}>
              {searchResults.map(u => (
                <div key={u.id} onClick={() => { navigate(`/profile/${u.username}`); setSearch(''); setSearchResults([]) }}
                  style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', cursor: 'pointer', transition: 'background 0.15s' }}
                  onMouseEnter={e => e.currentTarget.style.background = '#f8fafc'}
                  onMouseLeave={e => e.currentTarget.style.background = 'white'}>
                  <span style={{ fontSize: 22 }}>{u.avatar}</span>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 600 }}>{u.name}</div>
                    <div style={{ fontSize: 12, color: '#64748b' }}>@{u.username}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Nav Links */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          {[
            { to: '/', icon: '🏠', label: 'Home' },
            { to: '/explore', icon: '🔭', label: 'Explore' },
          ].map(({ to, icon, label }) => (
            <Link key={to} to={to} style={{
              padding: '8px 12px', borderRadius: 8, fontSize: 14, fontWeight: 500,
              display: 'flex', alignItems: 'center', gap: 5,
              background: isActive(to) ? '#e0e7ff' : 'transparent',
              color: isActive(to) ? '#6366f1' : '#475569'
            }}>{icon} {label}</Link>
          ))}

          {/* Notifications */}
          <Link to="/notifications" style={{ position: 'relative', padding: '8px 12px', borderRadius: 8, display: 'flex', alignItems: 'center', background: isActive('/notifications') ? '#e0e7ff' : 'transparent', color: isActive('/notifications') ? '#6366f1' : '#475569' }}>
            🔔
            {unread > 0 && <span style={{ position: 'absolute', top: 4, right: 4, background: '#ef4444', color: 'white', borderRadius: '50%', width: 16, height: 16, fontSize: 10, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{unread}</span>}
          </Link>

          {/* Profile */}
          <Link to={`/profile/${user?.username}`} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 10px', borderRadius: 8, background: '#f8fafc' }}>
            <span style={{ fontSize: 22 }}>{user?.avatar}</span>
            <span style={{ fontSize: 13, fontWeight: 600, color: '#475569' }}>{user?.name?.split(' ')[0]}</span>
          </Link>

          <button onClick={() => { logout(); navigate('/login') }} className="btn btn-sm" style={{ background: '#f1f5f9', color: '#64748b', border: 'none' }}>Logout</button>
        </div>
      </div>
    </nav>
  )
}
