import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider as AuthBox } from './context/AuthContext'
import SafePage from './components/ProtectedRoute'
import Login from './pages/Login'
import AdminPage from './pages/AdminDashboard'
import PatientPage from './pages/PatientDashboard'
import DoctorPage from './pages/DoctorDashboard'
import ReceptionPage from './pages/ReceptionistDashboard'

function App() {
  const goLogin = <Navigate to="/login" replace />

  return (
    <BrowserRouter>
      <AuthBox>
        <Routes>
          <Route path="/login" element={<Login />} />

          <Route
            path="/admin"
            element={
              <SafePage allowedRoles={['admin']}>
                <AdminPage />
              </SafePage>
            }
          />

          <Route
            path="/patient"
            element={
              <SafePage allowedRoles={['patient']}>
                <PatientPage />
              </SafePage>
            }
          />

          <Route
            path="/doctor"
            element={
              <SafePage allowedRoles={['doctor']}>
                <DoctorPage />
              </SafePage>
            }
          />

          <Route
            path="/receptionist"
            element={
              <SafePage allowedRoles={['receptionist']}>
                <ReceptionPage />
              </SafePage>
            }
          />
          <Route path="/" element={goLogin} />
          <Route path="*" element={goLogin} />
        </Routes>
      </AuthBox>
    </BrowserRouter>
  )
}

export default App
