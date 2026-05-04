import { useEffect, useState } from 'react'
import { X, Save, Trash2 } from 'lucide-react'

/* ══════════════════════════════════════════════════════════════
   ══ PROYECTO FORM — modal de alta/edición                      ══
   ══════════════════════════════════════════════════════════════ */

const EMPTY = {
  id: null,
  nombre: '',
  descripcion: '',
  stack: '',
  url: '',
  estado: 'Por iniciar',
}

export default function ProyectoForm({ initial, columnas, onSave, onClose, onDelete }) {
  const [form, setForm] = useState(EMPTY)
  const [errors, setErrors] = useState({})

  useEffect(() => {
    setForm({ ...EMPTY, ...(initial || {}) })
    setErrors({})
  }, [initial])

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))

  const validate = () => {
    const e = {}
    if (!form.nombre.trim()) e.nombre = 'Nombre obligatorio'
    if (form.url && !/^https?:\/\//i.test(form.url.trim())) {
      e.url = 'Debe iniciar con http:// o https://'
    }
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSave = () => {
    if (!validate()) return
    onSave({
      ...form,
      nombre: form.nombre.trim(),
      url: form.url.trim(),
      id: form.id || crypto.randomUUID(),
      updatedAt: new Date().toISOString(),
      createdAt: form.createdAt || new Date().toISOString(),
    })
  }

  const isEdit = Boolean(initial?.id)

  return (
    <div
      className="fixed inset-0 flex items-end md:items-center justify-center px-3 py-4"
      style={{ background: 'rgba(0,0,0,0.65)', zIndex: 200 }}
      onClick={onClose}
    >
      <div
        className="kalvo-card w-full md:max-w-xl"
        style={{ background: 'var(--dark2)', maxHeight: '92vh', overflowY: 'auto' }}
        onClick={(e) => e.stopPropagation()}
      >
        <header
          className="flex items-center justify-between mb-4 pb-3"
          style={{ borderBottom: '1px solid var(--dark3)' }}
        >
          <h3 style={{ fontFamily: 'Georgia, serif', fontSize: 22, color: 'var(--white)' }}>
            {isEdit ? 'Editar proyecto' : 'Nuevo proyecto'}
          </h3>
          <button
            onClick={onClose}
            aria-label="Cerrar"
            style={{ color: 'var(--gray)', background: 'transparent', border: 0 }}
          >
            <X size={22} />
          </button>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Nombre" error={errors.nombre} full>
            <input
              value={form.nombre}
              onChange={(e) => set('nombre', e.target.value)}
              placeholder="Ej. KALVO OS APEX"
              className="w-full"
            />
          </Field>

          <Field label="Descripción" full>
            <textarea
              value={form.descripcion}
              onChange={(e) => set('descripcion', e.target.value)}
              placeholder="¿Qué resuelve este build? Tono breve, una o dos líneas."
              rows={3}
              className="w-full"
              style={{ resize: 'vertical', minHeight: 80 }}
            />
          </Field>

          <Field label="Stack tecnológico">
            <input
              value={form.stack}
              onChange={(e) => set('stack', e.target.value)}
              placeholder="React 18 · Vite · Tailwind · Claude API"
              className="w-full"
            />
          </Field>

          <Field label="Estado">
            <select
              value={form.estado}
              onChange={(e) => set('estado', e.target.value)}
              className="w-full"
            >
              {columnas.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </Field>

          <Field label="URL Vercel" error={errors.url} full>
            <input
              value={form.url}
              onChange={(e) => set('url', e.target.value)}
              placeholder="https://kalvo-os-apex.vercel.app"
              className="w-full"
              inputMode="url"
            />
          </Field>
        </div>

        <footer
          className="flex flex-col-reverse md:flex-row md:items-center md:justify-between gap-3 mt-5 pt-4"
          style={{ borderTop: '1px solid var(--dark3)' }}
        >
          {isEdit ? (
            <button
              className="kalvo-btn kalvo-btn-danger"
              onClick={() => onDelete(form)}
              type="button"
            >
              <Trash2 size={16} />
              Eliminar
            </button>
          ) : <span />}

          <div className="flex flex-col-reverse md:flex-row gap-2">
            <button className="kalvo-btn" onClick={onClose} type="button">Cancelar</button>
            <button className="kalvo-btn kalvo-btn-primary" onClick={handleSave} type="button">
              <Save size={16} />
              {isEdit ? 'Guardar cambios' : 'Crear proyecto'}
            </button>
          </div>
        </footer>
      </div>
    </div>
  )
}

function Field({ label, error, children, full = false }) {
  return (
    <label className={'flex flex-col gap-1.5 ' + (full ? 'md:col-span-2' : '')}>
      <span style={{ fontSize: 14, color: 'var(--gray)', letterSpacing: 0.3 }}>{label}</span>
      {children}
      {error && <span style={{ fontSize: 13, color: '#F4C7CD' }}>{error}</span>}
    </label>
  )
}
