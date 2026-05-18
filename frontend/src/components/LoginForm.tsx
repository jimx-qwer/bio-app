import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { signIn } from '../services/authService'
import { validateEmail } from '../utils/validators'

export default function LoginForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<{ email?: string }>({})

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setFieldErrors({})

    const emailErr = validateEmail(email)
    if (emailErr) {
      setFieldErrors({ email: emailErr })
      return
    }

    if (!password) {
      setError('Ingresa tu contraseña.')
      return
    }

    setLoading(true)
    const result = await signIn(email, password)
    setLoading(false)

    if (!result.success) {
      setError(result.error || 'Error al iniciar sesión.')
    }
  }

  return (
    <>
      <div style={{ marginBottom: 'var(--space-5)' }}>
        <h1 className="auth-title">Iniciar sesión</h1>
        <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-neutral-500)' }}>
          Ingresa con tu cuenta institucional
        </p>
      </div>

      {error && (
        <div className="alert alert-error" role="alert">
          <svg className="alert-icon" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.28 7.22a.75.75 0 00-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 101.06 1.06L10 11.06l1.72 1.72a.75.75 0 101.06-1.06L11.06 10l1.72-1.72a.75.75 0 00-1.06-1.06L10 8.94 8.28 7.22z" clipRule="evenodd" />
          </svg>
          <span>{error}</span>
        </div>
      )}

      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label className="form-label" htmlFor="login-email">
            Correo electrónico
          </label>
          <input
            id="login-email"
            className={`form-input ${fieldErrors.email ? 'input-error' : ''}`}
            type="email"
            placeholder="usuario@universidad.edu"
            autoComplete="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value)
              if (fieldErrors.email) setFieldErrors({})
            }}
          />
          {fieldErrors.email && <span className="form-error">{fieldErrors.email}</span>}
        </div>

        <div className="form-group">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <label className="form-label" htmlFor="login-password">
              Contraseña
            </label>
            <Link
              to="/forgot-password"
              style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-primary-600)' }}
            >
              ¿Olvidaste tu contraseña?
            </Link>
          </div>
          <input
            id="login-password"
            className="form-input"
            type="password"
            placeholder="Tu contraseña"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <button
          id="login-submit"
          type="submit"
          className="btn btn-primary btn-full btn-lg"
          disabled={loading}
        >
          {loading ? (
            <>
              <span className="spinner spinner-sm" />
              Ingresando…
            </>
          ) : (
            'Iniciar sesión'
          )}
        </button>
      </form>

      <div className="auth-footer">
        <p className="auth-footer-text">
          ¿No tienes cuenta?{' '}
          <Link to="/register">Crear cuenta</Link>
        </p>
      </div>
    </>
  )
}
