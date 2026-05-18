import type { ReactNode } from 'react'
import Navbar from './Navbar'
import './DashboardLayout.css'

interface DashboardLayoutProps {
  children: ReactNode
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  return (
    <>
      <Navbar />
      <main className="dashboard-content">
        <div className="dashboard-inner fade-in">
          {children}
        </div>
      </main>
    </>
  )
}
