import { BrowserRouter, Route, Routes } from 'react-router-dom'
import AdminGuard from './components/AdminGuard'
import { AuthProvider } from './context/AuthContext'
import Dashboard from './pages/admin/Dashboard'
import Login from './pages/admin/Login'
import Home from './pages/public/Home'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Rutas públicas */}
          <Route path="/" element={<Home />} />

          {/* Rutas admin */}
          <Route path="/admin/login" element={<Login />} />
          <Route path="/admin/dashboard" element={
            <AdminGuard><Dashboard /></AdminGuard>
          } />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
