import { Lock, LogIn } from 'lucide-react'
import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { mensajeError } from '../../api/axios'
import { Boton, Campo, Entrada } from '../../components/ui'
import { useAuth } from '../../context/AuthContext'

export default function Login() {
  const { login, user } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)

  if (user) return <Navigate to="/admin" replace />

  const enviar = async (e) => {
    e.preventDefault()
    setError('')
    setCargando(true)
    try {
      await login(email, password)
      navigate('/admin')
    } catch (err) {
      // 422 = credenciales incorrectas; cualquier otro caso se explica tal cual
      setError(err.response?.status === 422 ? 'Correo o contraseña incorrectos.' : mensajeError(err))
    } finally {
      setCargando(false)
    }
  }

  return (
    <div className="flex min-h-full items-center justify-center bg-gradient-to-br from-marca-800 to-marca-600 p-4">
      <div className="w-full max-w-sm rounded-xl bg-white p-8 shadow-2xl">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex size-12 items-center justify-center rounded-full bg-marca-50 text-marca-700">
            <Lock className="size-6" />
          </div>
          <h1 className="text-xl font-semibold text-slate-900">Administración</h1>
          <p className="text-sm text-slate-500">Emprendimientos UEB · Provincia Bolívar</p>
        </div>
        <form onSubmit={enviar} className="space-y-4">
          <Campo etiqueta="Correo">
            <Entrada type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus autoComplete="username" />
          </Campo>
          <Campo etiqueta="Contraseña">
            <Entrada type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
          </Campo>
          {error && <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
          <Boton type="submit" icono={LogIn} cargando={cargando} className="w-full">Ingresar</Boton>
        </form>
        <p className="mt-6 text-center text-xs text-slate-400">
          ¿Solo quiere consultar? <a href="/" className="text-marca-600 hover:underline">Ir al geoportal</a>
        </p>
      </div>
    </div>
  )
}
