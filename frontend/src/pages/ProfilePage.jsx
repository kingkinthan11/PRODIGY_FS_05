import React, { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { userAPI } from '../services/api'
import { useAuth } from '../context/AuthContext'
import PostCard from '../components/PostCard'
import toast from 'react-hot-toast'

export default function ProfilePage() {
  const { username } = useParams()
  const { user, updateUser } = useAuth()
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [editForm, setEditForm] = useState({ name: '', bio: '' })
  const isOwn = user.username === username

  const load = async () => {
    setLoading(true)
    try {
      const res = await userAPI.getProfile(username)
      setProfile(res.data)
      setEditForm({ name: res.data.name, bio: res.data.bio || '' })
    } catch { toast.error('User not found') }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [username])

  const handleFollow = async () => {
    const res = await userAPI.follow(profile.id)
    setProfile(p => ({
      ...p,
      is_following: res.data.following,
      followers_count: res.data.following ? p.followers_count + 1 : p.followers_count - 1
    }))
  }

  const handleSaveProfile = async () => {
    try {
      const res = await userAPI.updateProfile(editForm)
      setProfile(p => ({ ...p, ...res.data }))
      updateUser(res.data)
      setEditing(false)
      toast.success('Profile updated!')
    } catch { toast.error('Failed to update') }
  }

  if (loading) return <div style={{ textAlign: 'center', padding: 60, color: '#94a3b8' }}>Loading...</div>
  if (!profile) return null

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: '24px 20px' }}>
      {/* Cover + Avatar */}
      <div className="card" style={{ marginBottom: 20, overflow: 'hidden' }}>
        <div style={{ height: 140, background: `linear-gradient(135deg, ${profile.cover_color}, ${profile.cover_color}88)` }} />
        <div style={{ padding: '0 20px 20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: -32 }}>
            <div style={{ width: 72, height: 72, borderRadius: '50%', background: 'white', border: '4px solid white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 36, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
              {profile.avatar}
            </div>
            {isOwn ? (
              <button className="btn btn-outline btn-sm" onClick={() => setEditing(!editing)}>✏️ Edit Profile</button>
            ) : (
              <button onClick={handleFollow} className={`btn btn-sm ${profile.is_following ? 'btn-outline' : 'btn-primary'}`}>
                {profile.is_following ? 'Unfollow' : '+ Follow'}
              </button>
            )}
          </div>

          {editing ? (
            <div style={{ marginTop: 14 }}>
              <input className="input" value={editForm.name} onChange={e => setEditForm({ ...editForm, name: e.target.value })} style={{ marginBottom: 8 }} placeholder="Name" />
              <textarea className="input" value={editForm.bio} onChange={e => setEditForm({ ...editForm, bio: e.target.value })} placeholder="Bio" rows={2} style={{ resize: 'none', marginBottom: 8 }} />
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn btn-primary btn-sm" onClick={handleSaveProfile}>Save</button>
                <button className="btn btn-ghost btn-sm" onClick={() => setEditing(false)}>Cancel</button>
              </div>
            </div>
          ) : (
            <div style={{ marginTop: 12 }}>
              <div style={{ fontSize: 20, fontWeight: 700 }}>{profile.name}</div>
              <div style={{ fontSize: 14, color: '#64748b' }}>@{profile.username}</div>
              {profile.bio && <p style={{ fontSize: 14, color: '#475569', marginTop: 6 }}>{profile.bio}</p>}
              <div style={{ display: 'flex', gap: 20, marginTop: 12 }}>
                {[
                  { label: 'Posts', value: profile.posts_count },
                  { label: 'Followers', value: profile.followers_count },
                  { label: 'Following', value: profile.following_count },
                ].map(({ label, value }) => (
                  <div key={label} style={{ textAlign: 'center' }}>
                    <div style={{ fontWeight: 700, fontSize: 16 }}>{value}</div>
                    <div style={{ fontSize: 12, color: '#64748b' }}>{label}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Posts */}
      <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 14 }}>Posts</h2>
      {profile.posts?.length === 0 ? (
        <div className="card" style={{ padding: 40, textAlign: 'center', color: '#94a3b8' }}>
          <div style={{ fontSize: 40, marginBottom: 10 }}>📝</div>
          No posts yet
        </div>
      ) : (
        profile.posts?.map(post => (
          <PostCard key={post.id} post={post} onDelete={(id) => setProfile(p => ({ ...p, posts: p.posts.filter(x => x.id !== id) }))} />
        ))
      )}
    </div>
  )
}
