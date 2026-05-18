import type { ReactNode } from 'react'
import './AuthLayout.css'

interface AuthLayoutProps {
  children: ReactNode
}

export default function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-card">
          <div className="auth-header">
            <div className="auth-logo">
              <svg
                className="auth-logo-icon"
                viewBox="0 0 32 32"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <rect width="32" height="32" rx="6" fill="#1a365d" />
                <path
                  d="M8 10C8 10 10 8 12 10C14 12 14 16 12 20C10 24 8 22 8 22"
                  stroke="#63b3ed"
                  strokeWidth="2"
                  fill="none"
                  strokeLinecap="round"
                />
                <path
                  d="M24 10C24 10 22 8 20 10C18 12 18 16 20 20C22 24 24 22 24 22"
                  stroke="#63b3ed"
                  strokeWidth="2"
                  fill="none"
                  strokeLinecap="round"
                />
                <line x1="10" y1="13" x2="22" y2="13" stroke="#a0aec0" strokeWidth="1" strokeDasharray="2 2" />
                <line x1="10" y1="16" x2="22" y2="16" stroke="#a0aec0" strokeWidth="1" strokeDasharray="2 2" />
                <line x1="10" y1="19" x2="22" y2="19" stroke="#a0aec0" strokeWidth="1" strokeDasharray="2 2" />
              </svg>
              <span className="auth-logo-text">BioSeq Edu</span>
            </div>
            <p className="auth-subtitle">
              Plataforma educativa para análisis y visualización de secuencias de ADN
            </p>
          </div>

          {children}
        </div>

        <div className="auth-bottom">
          <p className="auth-bottom-text">
            Proyecto académico — Universidad 2026
          </p>
        </div>
      </div>
    </div>
  )
}
