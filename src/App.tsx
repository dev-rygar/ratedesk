import { Navigate, Routes, Route } from 'react-router-dom'
import type { ReactNode } from 'react'
import { AppShell } from './components/layout/AppShell'
import { PropertiesPage } from './pages/PropertiesPage'
import { TeamPage } from './pages/TeamPage'
import { AuditPage } from './pages/AuditPage'
import { LoginPage } from './pages/LoginPage'
import { useProfile } from './lib/AuthContext'

function RequireAuth({ children }: { children: ReactNode }) {
  const { user, loading } = useProfile()
  if (loading) return <LoadingScreen />
  if (!user) return <Navigate to="/login" replace />
  return <>{children}</>
}

function LoadingScreen() {
  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'var(--color-bg)',
        color: 'var(--color-muted)',
        fontSize: 13.5,
      }}
    >
      Loading…
    </div>
  )
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        element={
          <RequireAuth>
            <AppShell />
          </RequireAuth>
        }
      >
        <Route index element={<PropertiesPage />} />
        <Route path="settings/team" element={<TeamPage />} />
        <Route path="settings/audit" element={<AuditPage />} />
      </Route>
    </Routes>
  )
}
