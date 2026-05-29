import { useState } from 'react'

const API_BASE = 'http://localhost:5000/api'

export default function AuthModal({ open, onClose, onAuth }) {
  const [mode, setMode] = useState('login')
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  if (!open) return null

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const request = async (path, body) => {
    const response = await fetch(`${API_BASE}${path}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(body)
    })

    const data = await response.json().catch(() => null)

    if (!response.ok) {
      throw new Error(data?.message || data?.title || 'Request failed')
    }

    return data
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      if (mode === 'register' && form.password !== form.confirmPassword) {
        throw new Error('Пароли не совпадают')
      }

      const path = mode === 'login' ? '/auth/login' : '/auth/register'
      const payload =
        mode === 'login'
          ? { email: form.email, password: form.password }
          : { name: form.name, email: form.email, password: form.password }

      const data = await request(path, payload)

      const user = {
        id: data.id ?? Date.now(),
        name: data.name ?? form.name ?? 'Player',
        email: data.email ?? form.email,
        points: Number(data.points ?? data.Points ?? 0),
        level: Number(data.level ?? data.Level ?? 1),
        streak: Number(data.streak ?? data.Streak ?? 0),
        token: data.token ?? data.accessToken ?? null
      }

      onAuth(user)
      onClose()
    } catch (err) {
      setError(err.message || 'Что-то пошло не так')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-overlay">
      <div className="auth-modal card">
        <button type="button" className="auth-close" onClick={onClose}>
          ×
        </button>

        <div className="auth-header">
          <h2>{mode === 'login' ? 'Вход' : 'Регистрация'}</h2>
          <p>{mode === 'login' ? 'Войди в аккаунт' : 'Создай новый аккаунт'}</p>
        </div>

        <div className="auth-tabs">
          <button
            type="button"
            className={mode === 'login' ? 'tab-active' : ''}
            onClick={() => {
              setError('')
              setMode('login')
            }}
          >
            Вход
          </button>
          <button
            type="button"
            className={mode === 'register' ? 'tab-active' : ''}
            onClick={() => {
              setError('')
              setMode('register')
            }}
          >
            Регистрация
          </button>
        </div>

        {error && <div className="auth-alert auth-alert-error">{error}</div>}

        <form className="auth-form" onSubmit={handleSubmit}>
          {mode === 'register' && (
            <label className="auth-field">
              <span>Имя</span>
              <input
                type="text"
                name="name"
                placeholder="Введите имя"
                value={form.name}
                onChange={handleChange}
                required
              />
            </label>
          )}

          <label className="auth-field">
            <span>Email</span>
            <input
              type="email"
              name="email"
              placeholder="example@mail.com"
              value={form.email}
              onChange={handleChange}
              required
            />
          </label>

          <label className="auth-field">
            <span>Пароль</span>
            <input
              type="password"
              name="password"
              placeholder="••••••••"
              value={form.password}
              onChange={handleChange}
              required
            />
          </label>

          {mode === 'register' && (
            <label className="auth-field">
              <span>Повторите пароль</span>
              <input
                type="password"
                name="confirmPassword"
                placeholder="••••••••"
                value={form.confirmPassword}
                onChange={handleChange}
                required
              />
            </label>
          )}

          <button type="submit" className="auth-submit" disabled={loading}>
            {loading ? 'Подождите...' : mode === 'login' ? 'Войти' : 'Зарегистрироваться'}
          </button>
        </form>
      </div>
    </div>
  )
}