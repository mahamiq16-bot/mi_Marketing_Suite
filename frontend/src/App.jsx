import { Routes, Route, Navigate } from 'react-router-dom'
import ProtectedRoute from './components/routing/ProtectedRoute'
import GuestRoute from './components/routing/GuestRoute'
import AppLayout from './components/layout/AppLayout'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import LoggedOutPage from './pages/LoggedOutPage'
import SetupPage from './pages/SetupPage'
import DashboardPage from './pages/DashboardPage'

export default function App() {
  return (
    <Routes>
      {/* Only for people who are NOT logged in */}
      <Route element={<GuestRoute />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/logged-out" element={<LoggedOutPage />} />
      </Route>

      {/* Only for people who ARE logged in */}
      <Route element={<ProtectedRoute />}>
        {/* The setup wizard has its own simple header, so it sits outside the top navigation */}
        <Route path="/setup" element={<SetupPage />} />

        {/* Everything else sits inside the top navigation */}
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}
