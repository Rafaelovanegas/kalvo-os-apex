import { useEffect, useState } from 'react'
import { X, Save, Trash2 } from 'lucide-react'

/* ══════════════════════════════════════════════════════════════
   ══ EVENTO FORM — modal alta/edición                           ══
   ══════════════════════════════════════════════════════════════ */

const TIPOS = ['Audiencia', 'Reunión', 'Personal', 'Viaje']
const CIUDADES = ['Guadalajara', 'Colima', 'Tecomán', 'Otra']

const EMPTY = {
  id: null,
  fecha: '',
  hora: '',
  titulo: '',
  tipo: 'Reunión',
  ciudad: 'Guadalajara',
  notas: '',
}

export default function EventoForm({ initial, onSave, onClose, onDelete }) {
  const [form, setForm] = useState(EMPTY)
  const [errors, setErrors] = useState({})

  useEffect(() => {
    setForm({ ...EMPTY, ...(initial || {}) })
    setErrors({})
  }, [initial])

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))

  const validate = () => {
    const e = {}
    if (!form.titulo.trim()) e.titulo = 'Título obligatorio'
    if (!form.fecha) e.fecha = 'Fecha obligatoria'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSave = () => {
    if (!validate()) return
    onSave({
      ...form,
      titulo: form.titulo.trim(),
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
            {isEdit ? 'Editar evento' : 'Nuevo evento'}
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
          <Field label="Título" error={errors.titulo} full>
            <input
              value={form.titulo}
              onChange={(e) => set('titulo', e.target.value)}
              placeholder="Ej. Audiencia inicial — Caso Hernández"
              className="w-full"
            />
          </Field>

          <Field label="Fecha" error={errors.fecha}>
            <input
              type="date"
              value={form.fecha}
              onChange={(e) => set('fecha', e.target.value)}
              className="w-full"
            />
          </Field>

          <Field label="Hora">
            <input
              type="time"
              value={form.hora}
              onChange={(e) => set('hora', e.target.value)}
              className="w-full"
            />
          </Field>

          <Field label="Tipo">
            <select
              value={form.tipo}
              onChange={(e) => set('tipo', e.target.value)}
              className="w-full"
            >
              {TIPOS.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </Field>

          <Field label="Ciudad">
            <select
              value={form.ciudad}
              onChange={(e) => set('ciudad', e.target.value)}
              className="w-full"
            >
              {CIUDADES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </Field>

          <Field label="Notas" full>
            <textarea
              value={form.notas}
              onChange={(e) => set('notas', e.target.value)}
              placeholder="Lugar, contraparte, recordatorios…"
              rows={3}
              className="w-full"
              style={{ resize: 'vertical', minHeight: 80 }}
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
              {isEdit ? 'Guardar cambios' : 'Crear evento'}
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
