import { Navigate, Outlet } from 'react-router-dom'
import { getToken } from '../../lib/api'

// Guards app pages: no token means you go to Log in
export default function ProtectedRoute() {
  return getToken() ? <Outlet /> : <Navigate to="/login" replace />
}
