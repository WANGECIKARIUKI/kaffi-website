import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from './AuthContext'

export default function ProtectedRoute({ allowedRoles }) {
  const { session, profile, loading } = useAuth()

  if (loading) {
    return <div className="auth-loading" role="status">Checking your KAFFI access…</div>
  }

  if (!session) return <Navigate to="/admin/login" replace />
  if (!profile) return <Navigate to="/admin/login" replace state={{ accessDenied: true }} />
  if (allowedRoles && !allowedRoles.includes(profile.role)) return <Navigate to="/admin" replace />

  return <Outlet />
}
