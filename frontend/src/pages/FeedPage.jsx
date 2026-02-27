import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { postAPI, userAPI } from '../services/api'
import { useAuth } from '../context/AuthContext'
import PostCard from '../components/PostCard'
import CreatePost from '../components/CreatePost'

export default function FeedPage() {
  const { user } = useAuth()
  const [posts, setPosts] = useState([])
  const [suggested, setSuggested] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    postAPI.getFeed().then(r => setPosts(r.data)).catch(() => {}).finally(() => setLoading(false))
    userAPI.getSuggested().then(r => setSuggested(r.data)).catch(() => {})
  }, [])

  const handleFollow = async (userId) => {
    const res = await userAPI.follow(userId)
    setSuggested(s => s.map(u => u.id === userId ? { ...u, is_following: res.data.following } : u))
  }

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '24px 20px', display: 'grid', gridTemplateColumns: '1fr 300px', gap: 24 }}>
      {/* Feed */}
      <div>
        <CreatePost onCreated={(post) => setPosts(p => [post, ...p])} />
        {loading ? (
          <div style={{ textAlign: 'center', padding: 40, color: '#94a3b8' }}>Loading feed...</div>
        ) : posts.length === 0 ? (
          <div className="card" style={{ padding: 40, textAlign: 'center' }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>🌟</div>
            <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 8 }}>Your feed is empty</div>
            <p style={{ color: '#64748b', marginBottom: 16 }}>Follow some users to see their posts here!</p>
            <Link to="/explore" className="btn btn-primary">Explore Posts</Link>
          </div>
        ) : (
          posts.map(post => (
            <PostCard key={post.id} post={post} onDelete={(id) => setPosts(p => p.filter(x => x.id !== id))} />
          ))
        )}
      </div>

      {/* Sidebar */}
      <div>
        {/* My Profile Card */}
        <div className="card" style={{ padding: 20, marginBottom: 16 }}>
          <Link to={`/profile/${user.username}`} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 48, height: 48, borderRadius: '50%', background: '#e0e7ff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26 }}>
              {user.avatar}
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: 15 }}>{user.name}</div>
              <div style={{ fontSize: 13, color: '#64748b' }}>@{user.username}</div>
            </div>
          </Link>
        </div>

        {/* Suggested Users */}
        {suggested.length > 0 && (
          <div className="card" style={{ padding: 20 }}>
            <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 14, color: '#1e293b' }}>Suggested for you</div>
            {suggested.map(u => (
              <div key={u.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                <Link to={`/profile/${u.username}`} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: 22 }}>{u.avatar}</span>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 600 }}>{u.name}</div>
                    <div style={{ fontSize: 11, color: '#64748b' }}>@{u.username}</div>
                  </div>
                </Link>
                <button onClick={() => handleFollow(u.id)} className="btn btn-sm"
                  style={{ background: u.is_following ? '#f1f5f9' : '#6366f1', color: u.is_following ? '#64748b' : 'white', border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: 12, padding: '4px 10px' }}>
                  {u.is_following ? 'Unfollow' : 'Follow'}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
