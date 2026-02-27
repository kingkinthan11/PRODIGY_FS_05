import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await login(form.email, form.password)
      toast.success('Welcome back! ✨')
      navigate('/')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed')
    } finally { setLoading(false) }
  }

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div style={{ width: '100%', maxWidth: 420 }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ fontSize: 52, marginBottom: 12 }}>✨</div>
          <h1 style={{ color: 'white', fontSize: 32, fontWeight: 800, marginBottom: 6 }}>Vibe</h1>
          <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: 14 }}>Share your world with everyone</p>
        </div>
        <div style={{ background: 'white', borderRadius: 16, padding: 32, boxShadow: '0 20px 40px rgba(0,0,0,0.15)' }}>
          <form onSubmit={handleSubmit}>
            {[{ key: 'email', label: 'Email', type: 'email', placeholder: 'alice@social.com' },
              { key: 'password', label: 'Password', type: 'password', placeholder: '••••••••' }
            ].map(({ key, label, type, placeholder }) => (
              <div key={key} style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6, color: '#374151' }}>{label}</label>
                <input className="input" type={type} placeholder={placeholder} value={form[key]} onChange={e => setForm({ ...form, [key]: e.target.value })} required />
              </div>
            ))}
            <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '12px', marginTop: 8 }} disabled={loading}>
              {loading ? 'Signing in...' : '🔐 Sign In'}
            </button>
          </form>
          <div style={{ marginTop: 16, padding: 12, background: '#f8fafc', borderRadius: 8, fontSize: 13, color: '#64748b', textAlign: 'center' }}>
            <strong>Demo:</strong> alice@social.com / social123
          </div>
          <p style={{ marginTop: 16, textAlign: 'center', fontSize: 13, color: '#64748b' }}>
            New to Vibe? <Link to="/register" style={{ color: '#6366f1', fontWeight: 600 }}>Create account</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
