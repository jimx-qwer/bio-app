import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import UserMenu from './UserMenu'
import './Navbar.css'

export default function Navbar() {
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)

  const isActive = (path: string) => location.pathname === path

  return (
    <nav className="navbar" role="navigation" aria-label="Navegación principal">
      <div className="navbar-inner">
        {/* Brand */}
        <Link to="/dashboard" className="navbar-brand">
          <svg className="navbar-brand-icon" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="32" height="32" rx="6" fill="#1a365d" />
            <path d="M8 10C8 10 10 8 12 10C14 12 14 16 12 20C10 24 8 22 8 22" stroke="#63b3ed" strokeWidth="2" fill="none" strokeLinecap="round" />
            <path d="M24 10C24 10 22 8 20 10C18 12 18 16 20 20C22 24 24 22 24 22" stroke="#63b3ed" strokeWidth="2" fill="none" strokeLinecap="round" />
            <line x1="10" y1="13" x2="22" y2="13" stroke="#a0aec0" strokeWidth="1" strokeDasharray="2 2" />
            <line x1="10" y1="16" x2="22" y2="16" stroke="#a0aec0" strokeWidth="1" strokeDasharray="2 2" />
            <line x1="10" y1="19" x2="22" y2="19" stroke="#a0aec0" strokeWidth="1" strokeDasharray="2 2" />
          </svg>
          <span className="navbar-brand-text">BioSeq Edu</span>
        </Link>

        {/* Mobile toggle */}
        <button
          className="navbar-toggle"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Abrir menú"
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M3 5a1 1 0 011-1h12a1 1 0 010 2H4a1 1 0 01-1-1zm0 5a1 1 0 011-1h12a1 1 0 010 2H4a1 1 0 01-1-1zm0 5a1 1 0 011-1h12a1 1 0 010 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
          </svg>
        </button>

        {/* Links */}
        <ul className={`navbar-links ${mobileOpen ? 'open' : ''}`}>
          <li>
            <Link
              to="/dashboard"
              className={`navbar-link ${isActive('/dashboard') ? 'active' : ''}`}
              onClick={() => setMobileOpen(false)}
            >
              Dashboard
            </Link>
          </li>
          <li>
            <Link
              to="/analysis"
              className={`navbar-link ${isActive('/analysis') ? 'active' : ''}`}
              onClick={() => setMobileOpen(false)}
            >
              Análisis
            </Link>
          </li>
        </ul>

        {/* User */}
        <div className="navbar-right">
          <UserMenu />
        </div>
      </div>
    </nav>
  )
}
