import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppProvider } from './context/AppContext'
import { useApp } from './context/appContextValue'
import AdminDashboard from './pages/AdminDashboard'
import GroupJournalPage from './pages/GroupJournalPage'
import LoginPage from './pages/LoginPage'
import StudentDashboard from './pages/StudentDashboard'

function ProtectedRoute({ allowedRole, children }) {
  const { session } = useApp()

  if (!session) {
    return <Navigate to="/login" replace />
  }

  if (session.role !== allowedRole) {
    return (
      <Navigate
        to={session.role === 'admin' ? '/admin' : '/student'}
        replace
      />
    )
  }

  return children
}

function LoginRoute() {
  const { session } = useApp()
  if (session) {
    return (
      <Navigate
        to={session.role === 'admin' ? '/admin' : '/student'}
        replace
      />
    )
  }
  return <LoginPage />
}

function DefaultRedirect() {
  const { session } = useApp()
  if (!session) return <Navigate to="/login" replace />
  return (
    <Navigate
      to={session.role === 'admin' ? '/admin' : '/student'}
      replace
    />
  )
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginRoute />} />

          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRole="admin">
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/group/:groupId"
            element={
              <ProtectedRoute allowedRole="admin">
                <GroupJournalPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/student"
            element={
              <ProtectedRoute allowedRole="student">
                <StudentDashboard />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<DefaultRedirect />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  )
}
