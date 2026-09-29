import { useEffect, useState } from 'react'
import api from '../../api/axios'

export default function Home() {
  const [emprendimientos, setEmprendimientos] = useState([])

  useEffect(() => {
    api.get('/emprendimientos').then(({ data }) => setEmprendimientos(data))
  }, [])

  return (
    <div style={{ padding: 24 }}>
      <h1>Emprendimientos UEB</h1>
      {emprendimientos.length === 0 ? (
        <p>No hay emprendimientos registrados aún.</p>
      ) : (
        <ul>
          {emprendimientos.map(emp => (
            <li key={emp.id_emprendimiento}>{emp.nombre_emprendimiento}</li>
          ))}
        </ul>
      )}
    </div>
  )
}
