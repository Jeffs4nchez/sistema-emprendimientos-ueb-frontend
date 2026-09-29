// Componentes de interfaz reutilizables del panel (Tailwind).
import { AlertTriangle, Loader2, X } from 'lucide-react'
import { useEffect } from 'react'

const VARIANTES = {
  primario:   'bg-marca-600 text-white hover:bg-marca-700 disabled:bg-marca-600/60',
  secundario: 'bg-white text-slate-700 border border-slate-300 hover:bg-slate-50',
  peligro:    'bg-red-600 text-white hover:bg-red-700 disabled:bg-red-600/60',
  fantasma:   'text-slate-600 hover:bg-slate-100',
}

export function Boton({ variante = 'primario', cargando = false, icono: Icono, children, className = '', ...props }) {
  return (
    <button
      type="button"
      {...props}
      disabled={cargando || props.disabled}
      className={`inline-flex items-center justify-center gap-2 rounded-md px-3.5 py-2 text-sm font-medium
        transition disabled:cursor-not-allowed ${VARIANTES[variante]} ${className}`}
    >
      {cargando ? <Loader2 className="size-4 animate-spin" /> : Icono && <Icono className="size-4" />}
      {children}
    </button>
  )
}

/** Envuelve un control con su etiqueta, ayuda y mensaje de error. */
export function Campo({ etiqueta, error, ayuda, requerido, children, className = '' }) {
  return (
    <div className={className}>
      {etiqueta && (
        <label className="etiqueta">
          {etiqueta} {requerido && <span className="text-red-500">*</span>}
        </label>
      )}
      {children}
      {ayuda && !error && <p className="mt-1 text-xs text-slate-500">{ayuda}</p>}
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  )
}

export function Entrada({ error, className = '', ...props }) {
  return <input {...props} className={`campo ${error ? 'campo-error' : ''} ${className}`} />
}

export function AreaTexto({ error, className = '', ...props }) {
  return <textarea rows={3} {...props} className={`campo ${error ? 'campo-error' : ''} ${className}`} />
}

export function Selector({ error, opciones = [], vacio = '— Seleccione —', className = '', children, ...props }) {
  return (
    <select {...props} className={`campo ${error ? 'campo-error' : ''} ${className}`}>
      {vacio !== false && <option value="">{vacio}</option>}
      {opciones.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      {children}
    </select>
  )
}

export function Casilla({ etiqueta, className = '', ...props }) {
  return (
    <label className={`inline-flex cursor-pointer items-center gap-2 text-sm text-slate-700 ${className}`}>
      <input type="checkbox" {...props} className="size-4 rounded border-slate-300 accent-marca-600" />
      {etiqueta}
    </label>
  )
}

export function Insignia({ color = 'gris', children }) {
  const colores = {
    verde: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
    rojo:  'bg-red-50 text-red-700 ring-red-600/20',
    azul:  'bg-marca-50 text-marca-700 ring-marca-600/20',
    gris:  'bg-slate-100 text-slate-600 ring-slate-500/20',
    ambar: 'bg-amber-50 text-amber-800 ring-amber-600/20',
  }
  return (
    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${colores[color]}`}>
      {children}
    </span>
  )
}

export function Tarjeta({ titulo, acciones, children, className = '' }) {
  return (
    <section className={`rounded-lg border border-slate-200 bg-white shadow-sm ${className}`}>
      {(titulo || acciones) && (
        <header className="flex items-center justify-between gap-3 border-b border-slate-200 px-5 py-3">
          <h2 className="font-semibold text-slate-800">{titulo}</h2>
          <div className="flex items-center gap-2">{acciones}</div>
        </header>
      )}
      <div className="p-5">{children}</div>
    </section>
  )
}

export function EncabezadoPagina({ titulo, descripcion, acciones }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">{titulo}</h1>
        {descripcion && <p className="mt-1 text-sm text-slate-500">{descripcion}</p>}
      </div>
      {acciones && <div className="flex flex-wrap items-center gap-2">{acciones}</div>}
    </div>
  )
}

export function Cargando({ texto = 'Cargando…' }) {
  return (
    <div className="flex items-center justify-center gap-2 py-12 text-sm text-slate-500">
      <Loader2 className="size-5 animate-spin" /> {texto}
    </div>
  )
}

export function Vacio({ icono: Icono, titulo, texto, children }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      {Icono && <Icono className="mb-3 size-10 text-slate-300" />}
      <p className="font-medium text-slate-700">{titulo}</p>
      {texto && <p className="mt-1 max-w-sm text-sm text-slate-500">{texto}</p>}
      {children && <div className="mt-4">{children}</div>}
    </div>
  )
}

export function Modal({ abierto, titulo, onCerrar, children, pie, ancho = 'max-w-lg' }) {
  useEffect(() => {
    if (!abierto) return
    const alPresionar = (e) => e.key === 'Escape' && onCerrar()
    window.addEventListener('keydown', alPresionar)
    return () => window.removeEventListener('keydown', alPresionar)
  }, [abierto, onCerrar])

  if (!abierto) return null
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-900/50 p-4 sm:p-10">
      <div className={`w-full ${ancho} rounded-lg bg-white shadow-xl`} role="dialog" aria-modal="true">
        <header className="flex items-center justify-between border-b border-slate-200 px-5 py-3">
          <h3 className="font-semibold text-slate-900">{titulo}</h3>
          <button onClick={onCerrar} className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600" aria-label="Cerrar">
            <X className="size-5" />
          </button>
        </header>
        <div className="px-5 py-4">{children}</div>
        {pie && <footer className="flex justify-end gap-2 border-t border-slate-200 bg-slate-50 px-5 py-3 rounded-b-lg">{pie}</footer>}
      </div>
    </div>
  )
}

export function Confirmar({ abierto, titulo = '¿Está seguro?', mensaje, textoConfirmar = 'Eliminar', cargando, onConfirmar, onCerrar }) {
  return (
    <Modal abierto={abierto} titulo={titulo} onCerrar={onCerrar} ancho="max-w-md"
      pie={<>
        <Boton variante="secundario" onClick={onCerrar}>Cancelar</Boton>
        <Boton variante="peligro" cargando={cargando} onClick={onConfirmar}>{textoConfirmar}</Boton>
      </>}>
      <div className="flex gap-3">
        <AlertTriangle className="size-6 shrink-0 text-red-500" />
        <p className="text-sm text-slate-600">{mensaje}</p>
      </div>
    </Modal>
  )
}
