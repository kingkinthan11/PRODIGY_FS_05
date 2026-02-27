import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { postAPI } from '../services/api'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

const timeAgo = (ts) => {
  const diff = (Date.now() - new Date(ts)) / 1000
  if (diff < 60) return 'just now'
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
  return `${Math.floor(diff / 86400)}d ago`
}

export default function PostCard({ post, onDelete }) {
  const { user } = useAuth()
  const [liked, setLiked] = useState(post.is_liked)
  const [likesCount, setLikesCount] = useState(post.likes_count)
  const [showComments, setShowComments] = useState(false)
  const [comments, setComments] = useState([])
  const [commentText, setCommentText] = useState('')
  const [commentsCount, setCommentsCount] = useState(post.comments_count)
  const [loadingComments, setLoadingComments] = useState(false)

  const handleLike = async () => {
    try {
      const res = await postAPI.like(post.id)
      setLiked(res.data.liked)
      setLikesCount(c => res.data.liked ? c + 1 : c - 1)
    } catch { toast.error('Failed to like') }
  }

  const loadComments = async () => {
    if (!showComments) {
      setLoadingComments(true)
      const res = await postAPI.getComments(post.id)
      setComments(res.data)
      setLoadingComments(false)
    }
    setShowComments(!showComments)
  }

  const handleComment = async (e) => {
    e.preventDefault()
    if (!commentText.trim()) return
    try {
      const res = await postAPI.addComment(post.id, { content: commentText })
      setComments(c => [...c, res.data])
      setCommentsCount(c => c + 1)
      setCommentText('')
    } catch { toast.error('Failed to comment') }
  }

  const handleDelete = async () => {
    if (!window.confirm('Delete this post?')) return
    try {
      await postAPI.delete(post.id)
      toast.success('Post deleted')
      onDelete?.(post.id)
    } catch { toast.error('Failed to delete') }
  }

  return (
    <div className="card" style={{ marginBottom: 16, overflow: 'visible' }}>
      {/* Header */}
      <div style={{ padding: '14px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Link to={`/profile/${post.username}`} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 42, height: 42, borderRadius: '50%', background: post.cover_color + '30', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, flexShrink: 0 }}>
            {post.avatar}
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 14, color: '#1e293b' }}>{post.name}</div>
            <div style={{ fontSize: 12, color: '#64748b' }}>@{post.username} · {timeAgo(post.created_at)}</div>
          </div>
        </Link>
        {post.user_id === user.id && (
          <button onClick={handleDelete} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', fontSize: 16, padding: 4 }}>🗑️</button>
        )}
      </div>

      {/* Content */}
      {post.content && (
        <div style={{ padding: '0 16px 12px', fontSize: 14, lineHeight: 1.6, color: '#334155' }}>
          {post.content}
        </div>
      )}

      {/* Tags */}
      {post.tags?.length > 0 && (
        <div style={{ padding: '0 16px 10px', display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {post.tags.map(tag => (
            <span key={tag} style={{ fontSize: 12, color: '#6366f1', fontWeight: 600, background: '#e0e7ff', padding: '2px 8px', borderRadius: 999 }}>#{tag}</span>
          ))}
        </div>
      )}

      {/* Image */}
      {post.image_url && (
        <img src={post.image_url} alt="Post" style={{ width: '100%', maxHeight: 420, objectFit: 'cover' }}
          onError={e => { e.target.style.display = 'none' }} />
      )}

      {/* Actions */}
      <div style={{ padding: '10px 16px', display: 'flex', gap: 20, borderTop: '1px solid #f1f5f9' }}>
        <button onClick={handleLike} style={{ display: 'flex', alignItems: 'center', gap: 5, background: 'none', border: 'none', cursor: 'pointer', color: liked ? '#ef4444' : '#64748b', fontWeight: 600, fontSize: 14, transition: 'all 0.2s' }}>
          <span style={{ fontSize: 18 }}>{liked ? '❤️' : '🤍'}</span> {likesCount}
        </button>
        <button onClick={loadComments} style={{ display: 'flex', alignItems: 'center', gap: 5, background: 'none', border: 'none', cursor: 'pointer', color: '#64748b', fontWeight: 600, fontSize: 14 }}>
          <span style={{ fontSize: 18 }}>💬</span> {commentsCount}
        </button>
      </div>

      {/* Comments */}
      {showComments && (
        <div style={{ borderTop: '1px solid #f1f5f9', padding: '12px 16px' }}>
          {loadingComments ? <div style={{ color: '#94a3b8', fontSize: 13 }}>Loading...</div> :
            comments.map(c => (
              <div key={c.id} style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
                <span style={{ fontSize: 20, flexShrink: 0 }}>{c.avatar}</span>
                <div style={{ background: '#f8fafc', borderRadius: 8, padding: '8px 12px', flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: '#1e293b', marginBottom: 2 }}>@{c.username}</div>
                  <div style={{ fontSize: 13, color: '#334155' }}>{c.content}</div>
                </div>
              </div>
            ))
          }
          <form onSubmit={handleComment} style={{ display: 'flex', gap: 8, marginTop: 8 }}>
            <span style={{ fontSize: 22, flexShrink: 0 }}>{user.avatar}</span>
            <input className="input" placeholder="Write a comment..." value={commentText}
              onChange={e => setCommentText(e.target.value)} style={{ fontSize: 13 }} />
            <button type="submit" className="btn btn-primary btn-sm" disabled={!commentText.trim()}>Post</button>
          </form>
        </div>
      )}
    </div>
  )
}
