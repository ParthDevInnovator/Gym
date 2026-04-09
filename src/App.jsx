import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import Navbar from './components/Navbar'
import HomePage from './pages/HomePage'
import GymDetailPage from './pages/GymDetailPage'
import MyBookingsPage from './pages/MyBookingsPage'
import OwnerDashboard from './pages/OwnerDashboard'
import AddGymPage from './pages/AddGymPage'
import AuthPage from './pages/AuthPage'
import AdminPage from './pages/AdminPage'
import LoadingSpinner from './components/LoadingSpinner'

function ProtectedRoute({ children, requiredRole }) {
  const { user, profile, loading } = useAuth()
  if (loading) return <LoadingSpinner />
  if (!user) return <Navigate to="/auth" replace />
  if (requiredRole && profile?.role !== requiredRole) return <Navigate to="/" replace />
  return children
}

export default function App() {
  const { loading } = useAuth()
  if (loading) return <LoadingSpinner />

  return (
    <div className="min-h-screen">
      <Navbar />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/gym/:id" element={<GymDetailPage />} />
        <Route path="/auth" element={<AuthPage />} />
        <Route path="/my-bookings" element={
          <ProtectedRoute><MyBookingsPage /></ProtectedRoute>
        } />
        <Route path="/owner" element={
          <ProtectedRoute requiredRole="owner"><OwnerDashboard /></ProtectedRoute>
        } />
        <Route path="/owner/add-gym" element={
          <ProtectedRoute requiredRole="owner"><AddGymPage /></ProtectedRoute>
        } />
        <Route path="/admin" element={
          <ProtectedRoute requiredRole="admin"><AdminPage /></ProtectedRoute>
        } />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  )
}
