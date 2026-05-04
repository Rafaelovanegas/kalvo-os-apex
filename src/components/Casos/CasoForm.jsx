import { useEffect, useState } from 'react'
import { X, Save, Trash2 } from 'lucide-react'

/* ══════════════════════════════════════════════════════════════
   ══ CASO FORM — modal de alta y edición de expediente          ══
   ══════════════════════════════════════════════════════════════ */

const ESTATUS = ['Activo', 'En espera', 'Resuelto']
const CIUDADES = ['Guadalajara', 'Colima', 'Tecomán', 'Otra']

const EMPTY = {
  id: null,
  nombre: '',
  numeroExpediente: '',
  juzgado: '',
  tipoDelito: '',
  estatus: 'Activo',
  proximaAudiencia: '',
  ciudad: 'Guadalajara',
  notas: '',
}

export default function CasoForm({ initial, onSave, onClose, onDelete }) {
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
    if (!form.numeroExpediente.trim()) e.numeroExpediente = 'Número obligatorio'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSave = () => {
    if (!validate()) return
    onSave({
      ...form,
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
        className="kalvo-card w-full md:max-w-2xl"
        style={{
          background: 'var(--dark2)',
          maxHeight: '92vh',
          overflowY: 'auto',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <header
          className="flex items-center justify-between mb-4 pb-3"
          style={{ borderBottom: '1px solid var(--dark3)' }}
        >
          <h3 style={{ fontFamily: 'Georgia, serif', fontSize: 22, color: 'var(--white)' }}>
            {isEdit ? 'Editar expediente' : 'Nuevo expediente'}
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
          <Field label="Nombre del caso" error={errors.nombre} full>
            <input
              value={form.nombre}
              onChange={(e) => set('nombre', e.target.value)}
              placeholder="Ej. Defensa Hernández — Robo agravado"
              className="w-full"
            />
          </Field>

          <Field label="Número de expediente" error={errors.numeroExpediente}>
            <input
              value={form.numeroExpediente}
              onChange={(e) => set('numeroExpediente', e.target.value)}
              placeholder="Ej. 1234/2026"
              className="w-full"
            />
          </Field>

          <Field label="Juzgado / Tribunal">
            <input
              value={form.juzgado}
              onChange={(e) => set('juzgado', e.target.value)}
              placeholder="Ej. Juzgado 3º Penal Guadalajara"
              className="w-full"
            />
          </Field>

          <Field label="Tipo de delito">
            <input
              value={form.tipoDelito}
              onChange={(e) => set('tipoDelito', e.target.value)}
              placeholder="Ej. Robo agravado, Homicidio culposo…"
              className="w-full"
            />
          </Field>

          <Field label="Estatus">
            <select
              value={form.estatus}
              onChange={(e) => set('estatus', e.target.value)}
              className="w-full"
            >
              {ESTATUS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </Field>

          <Field label="Próxima audiencia">
            <input
              type="date"
              value={form.proximaAudiencia}
              onChange={(e) => set('proximaAudiencia', e.target.value)}
              className="w-full"
            />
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

          <Field label="Notas estratégicas" full>
            <textarea
              value={form.notas}
              onChange={(e) => set('notas', e.target.value)}
              placeholder="Estrategia, peritajes pendientes, contactos clave…"
              rows={5}
              className="w-full"
              style={{ resize: 'vertical', minHeight: 110 }}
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
              {isEdit ? 'Guardar cambios' : 'Crear expediente'}
            </button>
          </div>
        </footer>
      </div>
    </div>
  )
}

/* ══ Subcomponente para campo + label + error ══ */
function Field({ label, error, children, full = false }) {
  return (
    <label className={'flex flex-col gap-1.5 ' + (full ? 'md:col-span-2' : '')}>
      <span style={{ fontSize: 14, color: 'var(--gray)', letterSpacing: 0.3 }}>
        {label}
      </span>
      {children}
      {error && (
        <span style={{ fontSize: 13, color: '#F4C7CD' }}>{error}</span>
      )}
    </label>
  )
}
