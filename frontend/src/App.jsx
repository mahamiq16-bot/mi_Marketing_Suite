import { Routes, Route, Navigate } from 'react-router-dom'
import LoginPage from './pages/LoginPage'

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      {/* Any address we haven't built yet sends you to Log in for now */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}