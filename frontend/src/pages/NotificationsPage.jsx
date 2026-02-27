import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { userAPI } from '../services/api'

const timeAgo = (ts) => {
  const diff = (Date.now() - new Date(ts)) / 1000
  if (diff < 60) return 'just now'
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
  return `${Math.floor(diff / 86400)}d ago`
}

const typeIcon = { like: '❤️', comment: '💬', follow: '👥' }

export default function NotificationsPage() {
  const [notifs, setNotifs] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    userAPI.getNotifications().then(r => {
      setNotifs(r.data)
      userAPI.markNotificationsRead()
    }).finally(() => setLoading(false))
  }, [])

  return (
    <div style={{ maxWidth: 600, margin: '0 auto', padding: '24px 20px' }}>
      <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 20 }}>🔔 Notifications</h1>

      {loading ? (
        <div style={{ textAlign: 'center', padding: 60, color: '#94a3b8' }}>Loading...</div>
      ) : notifs.length === 0 ? (
        <div className="card" style={{ padding: 60, textAlign: 'center' }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>🔔</div>
          <div style={{ color: '#94a3b8' }}>No notifications yet</div>
        </div>
      ) : (
        <div className="card" style={{ overflow: 'hidden' }}>
          {notifs.map((n, i) => (
            <div key={n.id} style={{
              display: 'flex', alignItems: 'center', gap: 12, padding: '14px 16px',
              borderBottom: i < notifs.length - 1 ? '1px solid #f1f5f9' : 'none',
              background: n.is_read ? 'white' : '#f0f4ff',
              transition: 'background 0.2s'
            }}>
              <span style={{ fontSize: 24 }}>{typeIcon[n.type] || '🔔'}</span>
              <Link to={`/profile/${n.actor_username}`} style={{ fontSize: 22, flexShrink: 0 }}>{n.actor_avatar}</Link>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 14, color: '#1e293b' }}>
                  <Link to={`/profile/${n.actor_username}`} style={{ fontWeight: 700, color: '#6366f1' }}>@{n.actor_username}</Link>
                  {' '}{n.message.replace(n.actor_name, '').trim()}
                </div>
                <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 2 }}>{timeAgo(n.created_at)}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
