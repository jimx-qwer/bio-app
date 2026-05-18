import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { signUp } from '../services/authService'
import {
  validateEmail,
  validatePassword,
  validateName,
  validatePasswordMatch,
  getPasswordStrength,
} from '../utils/validators'

const STRENGTH_LABELS = ['', 'Débil', 'Regular', 'Buena', 'Fuerte', 'Excelente']
const STRENGTH_COLORS = ['', '#e53e3e', '#dd6b20', '#d69e2e', '#38a169', '#2f855a']

export default function RegisterForm() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    institution: '',
    password: '',
    confirmPassword: '',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [globalError, setGlobalError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const strength = getPasswordStrength(form.password)

  const update = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev }
        delete next[field]
        return next
      })
    }
  }

  const validate = (): boolean => {
    const e: Record<string, string> = {}
    const nameErr = validateName(form.fullName)
    if (nameErr) e.fullName = nameErr
    const emailErr = validateEmail(form.email)
    if (emailErr) e.email = emailErr
    const pwErr = validatePassword(form.password)
    if (pwErr) e.password = pwErr
    const matchErr = validatePasswordMatch(form.password, form.confirmPassword)
    if (matchErr) e.confirmPassword = matchErr
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setGlobalError(null)
    if (!validate()) return

    setLoading(true)
    const result = await signUp(form.email, form.password, form.fullName, form.institution)
    setLoading(false)

    if (!result.success) {
      setGlobalError(result.error || 'Error al crear la cuenta.')
    } else {
      navigate('/verification')
    }
  }

  return (
    <>
      <div style={{ marginBottom: 'var(--space-5)' }}>
        <h1 className="auth-title">Crear cuenta</h1>
        <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-neutral-500)' }}>
          Crea tu cuenta para acceder a las herramientas de análisis
        </p>
      </div>

      {globalError && (
        <div className="alert alert-error" role="alert">
          <svg className="alert-icon" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.28 7.22a.75.75 0 00-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 101.06 1.06L10 11.06l1.72 1.72a.75.75 0 101.06-1.06L11.06 10l1.72-1.72a.75.75 0 00-1.06-1.06L10 8.94 8.28 7.22z" clipRule="evenodd" />
          </svg>
          <span>{globalError}</span>
        </div>
      )}

      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label className="form-label" htmlFor="reg-name">Nombre completo</label>
          <input
            id="reg-name"
            className={`form-input ${errors.fullName ? 'input-error' : ''}`}
            type="text"
            placeholder="Tu nombre y apellido"
            autoComplete="name"
            value={form.fullName}
            onChange={(e) => update('fullName', e.target.value)}
          />
          {errors.fullName && <span className="form-error">{errors.fullName}</span>}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="reg-email">Correo electrónico</label>
          <input
            id="reg-email"
            className={`form-input ${errors.email ? 'input-error' : ''}`}
            type="email"
            placeholder="usuario@universidad.edu"
            autoComplete="email"
            value={form.email}
            onChange={(e) => update('email', e.target.value)}
          />
          {errors.email && <span className="form-error">{errors.email}</span>}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="reg-institution">
            Institución <span style={{ color: 'var(--color-neutral-400)', fontWeight: 400 }}>(opcional)</span>
          </label>
          <input
            id="reg-institution"
            className="form-input"
            type="text"
            placeholder="Nombre de tu universidad"
            value={form.institution}
            onChange={(e) => update('institution', e.target.value)}
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="reg-password">Contraseña</label>
          <input
            id="reg-password"
            className={`form-input ${errors.password ? 'input-error' : ''}`}
            type="password"
            placeholder="Mínimo 8 caracteres"
            autoComplete="new-password"
            value={form.password}
            onChange={(e) => update('password', e.target.value)}
          />
          {form.password && (
            <div style={{ display: 'flex', gap: 4, alignItems: 'center', marginTop: 4 }}>
              {[1, 2, 3, 4, 5].map((i) => (
                <div
                  key={i}
                  style={{
                    flex: 1,
                    height: 3,
                    borderRadius: 2,
                    background: i <= strength ? STRENGTH_COLORS[strength] : 'var(--color-neutral-200)',
                    transition: 'background 0.2s',
                  }}
                />
              ))}
              <span style={{ fontSize: 'var(--font-size-xs)', color: STRENGTH_COLORS[strength], marginLeft: 4 }}>
                {STRENGTH_LABELS[strength]}
              </span>
            </div>
          )}
          {errors.password && <span className="form-error">{errors.password}</span>}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="reg-confirm">Confirmar contraseña</label>
          <input
            id="reg-confirm"
            className={`form-input ${errors.confirmPassword ? 'input-error' : ''}`}
            type="password"
            placeholder="Repite tu contraseña"
            autoComplete="new-password"
            value={form.confirmPassword}
            onChange={(e) => update('confirmPassword', e.target.value)}
          />
          {errors.confirmPassword && <span className="form-error">{errors.confirmPassword}</span>}
        </div>

        <button
          id="register-submit"
          type="submit"
          className="btn btn-primary btn-full btn-lg"
          disabled={loading}
        >
          {loading ? (
            <>
              <span className="spinner spinner-sm" />
              Creando cuenta…
            </>
          ) : (
            'Crear cuenta'
          )}
        </button>
      </form>

      <div className="auth-footer">
        <p className="auth-footer-text">
          ¿Ya tienes cuenta?{' '}
          <Link to="/login">Iniciar sesión</Link>
        </p>
      </div>
    </>
  )
}
