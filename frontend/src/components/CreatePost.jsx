import React, { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { postAPI } from '../services/api'
import toast from 'react-hot-toast'

export default function CreatePost({ onCreated }) {
  const { user } = useAuth()
  const [content, setContent] = useState('')
  const [tags, setTags] = useState('')
  const [image, setImage] = useState(null)
  const [preview, setPreview] = useState(null)
  const [loading, setLoading] = useState(false)

  const handleImage = (e) => {
    const file = e.target.files[0]
    if (!file) return
    setImage(file)
    setPreview(URL.createObjectURL(file))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!content.trim() && !image) { toast.error('Add some content or an image!'); return; }
    setLoading(true)
    try {
      const formData = new FormData()
      if (content) formData.append('content', content)
      if (tags) formData.append('tags', tags)
      if (image) formData.append('image', image)
      const res = await postAPI.create(formData)
      onCreated?.(res.data)
      setContent(''); setTags(''); setImage(null); setPreview(null)
      toast.success('Post shared! ✨')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to post')
    } finally { setLoading(false) }
  }

  return (
    <div className="card" style={{ padding: 16, marginBottom: 16 }}>
      <div style={{ display: 'flex', gap: 12 }}>
        <span style={{ fontSize: 26, flexShrink: 0 }}>{user.avatar}</span>
        <div style={{ flex: 1 }}>
          <textarea
            className="input"
            placeholder="What's on your mind? ✨"
            value={content}
            onChange={e => setContent(e.target.value)}
            rows={3}
            style={{ resize: 'none', marginBottom: 10, fontSize: 14 }}
          />
          {preview && (
            <div style={{ position: 'relative', marginBottom: 10 }}>
              <img src={preview} alt="Preview" style={{ width: '100%', maxHeight: 200, objectFit: 'cover', borderRadius: 8 }} />
              <button onClick={() => { setImage(null); setPreview(null) }}
                style={{ position: 'absolute', top: 6, right: 6, background: 'rgba(0,0,0,0.6)', border: 'none', color: 'white', borderRadius: '50%', width: 24, height: 24, cursor: 'pointer', fontSize: 12 }}>✕</button>
            </div>
          )}
          <input className="input" placeholder="#tags (comma separated)" value={tags}
            onChange={e => setTags(e.target.value)} style={{ marginBottom: 10, fontSize: 13 }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <label style={{ cursor: 'pointer', color: '#6366f1', fontSize: 13, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}>
              📷 Add Photo
              <input type="file" accept="image/*" onChange={handleImage} style={{ display: 'none' }} />
            </label>
            <button className="btn btn-primary btn-sm" onClick={handleSubmit} disabled={loading || (!content.trim() && !image)}>
              {loading ? 'Posting...' : '✨ Share'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
