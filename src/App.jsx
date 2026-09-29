import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import AdminGuard from './components/AdminGuard'
import AdminLayout from './components/admin/AdminLayout'
import { AuthProvider } from './context/AuthContext'
import { AvisosProvider } from './context/Avisos'
import { Actividades, Cantones, Categorias, Parroquias, TiposNegocio } from './pages/admin/Catalogos'
import Dashboard from './pages/admin/Dashboard'
import EmprendimientoEditar from './pages/admin/EmprendimientoEditar'
import Emprendimientos from './pages/admin/Emprendimientos'
import Login from './pages/admin/Login'
import Productos from './pages/admin/Productos'
import Propietarios from './pages/admin/Propietarios'
import Home from './pages/public/Home'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AvisosProvider>
          <Routes>
            {/* Público (visitantes, sin iniciar sesión) */}
            <Route path="/" element={<Home />} />

            {/* Administración */}
            <Route path="/admin/login" element={<Login />} />
            <Route path="/admin" element={<AdminGuard><AdminLayout /></AdminGuard>}>
              <Route index element={<Dashboard />} />
              <Route path="dashboard" element={<Navigate to="/admin" replace />} />
              <Route path="emprendimientos" element={<Emprendimientos />} />
              <Route path="emprendimientos/:id" element={<EmprendimientoEditar />} />
              <Route path="propietarios" element={<Propietarios />} />
              <Route path="productos" element={<Productos />} />
              <Route path="cantones" element={<Cantones />} />
              <Route path="parroquias" element={<Parroquias />} />
              <Route path="actividades" element={<Actividades />} />
              <Route path="tipos-negocio" element={<TiposNegocio />} />
              <Route path="categorias" element={<Categorias />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AvisosProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}
