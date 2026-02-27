import React, { useEffect, useState } from 'react'
import { postAPI } from '../services/api'
import PostCard from '../components/PostCard'

const TRENDING_TAGS = ['travel', 'coding', 'design', 'nature', 'react', 'webdev', 'photography', 'books']

export default function ExplorePage() {
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTag, setActiveTag] = useState('')

  const load = async (tag = '') => {
    setLoading(true)
    setActiveTag(tag)
    try {
      const res = await postAPI.getExplore(1, tag)
      setPosts(res.data)
    } catch { } finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: '24px 20px' }}>
      <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 16 }}>🔭 Explore</h1>

      {/* Trending Tags */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 20 }}>
        <button onClick={() => load('')} className="btn btn-sm"
          style={{ background: !activeTag ? '#6366f1' : '#f1f5f9', color: !activeTag ? 'white' : '#475569', border: 'none', borderRadius: 999 }}>
          🔥 Trending
        </button>
        {TRENDING_TAGS.map(tag => (
          <button key={tag} onClick={() => load(tag)} className="btn btn-sm"
            style={{ background: activeTag === tag ? '#6366f1' : '#f1f5f9', color: activeTag === tag ? 'white' : '#475569', border: 'none', borderRadius: 999 }}>
            #{tag}
          </button>
        ))}
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: 60, color: '#94a3b8' }}>Loading...</div>
      ) : posts.length === 0 ? (
        <div style={{ textAlign: 'center', padding: 60, color: '#94a3b8' }}>
          <div style={{ fontSize: 48 }}>😕</div>
          <div style={{ marginTop: 12 }}>No posts found</div>
        </div>
      ) : (
        posts.map(post => <PostCard key={post.id} post={post} onDelete={(id) => setPosts(p => p.filter(x => x.id !== id))} />)
      )}
    </div>
  )
}
