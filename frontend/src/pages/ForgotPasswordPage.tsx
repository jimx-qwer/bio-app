import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import AuthLayout from '../components/AuthLayout'
import { resetPassword } from '../services/authService'
import { validateEmail } from '../utils/validators'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)

    const emailErr = validateEmail(email)
    if (emailErr) {
      setError(emailErr)
      return
    }

    setLoading(true)
    const result = await resetPassword(email)
    setLoading(false)

    if (!result.success) {
      setError(result.error || 'No se pudo enviar el correo.')
    } else {
      setSent(true)
    }
  }

  if (sent) {
    return (
      <AuthLayout>
        <div className="auth-message">
          <div className="auth-message-icon">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <rect x="2" y="4" width="20" height="16" rx="2" />
              <path d="M22 4L12 13L2 4" />
            </svg>
          </div>
          <h2>Revisa tu correo</h2>
          <p>
            Si existe una cuenta asociada a <strong>{email}</strong>,
            recibirás un enlace para restablecer tu contraseña.
          </p>
          <Link to="/login" className="btn btn-secondary">
            Volver a inicio de sesión
          </Link>
        </div>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout>
      <div style={{ marginBottom: 'var(--space-5)' }}>
        <h1 className="auth-title">Recuperar contraseña</h1>
        <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-neutral-500)' }}>
          Ingresa tu correo y te enviaremos un enlace de recuperación
        </p>
      </div>

      {error && (
        <div className="alert alert-error" role="alert">
          <span>{error}</span>
        </div>
      )}

      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label className="form-label" htmlFor="forgot-email">
            Correo electrónico
          </label>
          <input
            id="forgot-email"
            className="form-input"
            type="email"
            placeholder="usuario@universidad.edu"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <button
          id="forgot-submit"
          type="submit"
          className="btn btn-primary btn-full btn-lg"
          disabled={loading}
        >
          {loading ? (
            <>
              <span className="spinner spinner-sm" />
              Enviando…
            </>
          ) : (
            'Enviar enlace de recuperación'
          )}
        </button>
      </form>

      <div className="auth-footer">
        <p className="auth-footer-text">
          <Link to="/login">Volver a inicio de sesión</Link>
        </p>
      </div>
    </AuthLayout>
  )
}
