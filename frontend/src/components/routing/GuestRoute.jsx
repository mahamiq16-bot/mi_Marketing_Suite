import { Navigate, Outlet } from 'react-router-dom'
import { getToken } from '../../lib/api'

// Guards Log in and Register: already logged in means you go to the Dashboard
export default function GuestRoute() {
  return getToken() ? <Navigate to="/dashboard" replace /> : <Outlet />
}
