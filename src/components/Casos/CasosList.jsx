import { useMemo, useState } from 'react'
import { Plus, Search, Scale, AlertTriangle, FolderOpen } from 'lucide-react'

import { useLocalStorage } from '../../hooks/useLocalStorage.js'
import CasoCard from './CasoCard.jsx'
import CasoForm from './CasoForm.jsx'

/* ══════════════════════════════════════════════════════════════
   ══ CASOS LIST — orquestador del módulo CASOS                 ══
   ══ - CRUD + persistencia localStorage                         ══
   ══ - Filtros: estatus, ciudad, búsqueda libre                ══
   ══ - Alerta resumen de audiencias en menos de 7 días          ══
   ══════════════════════════════════════════════════════════════ */

const STORAGE_KEY = 'kalvo_casos_v1'

const ESTATUS_OPCIONES = ['Todos', 'Activo', 'En espera', 'Resuelto']
const CIUDAD_OPCIONES = ['Todas', 'Guadalajara', 'Colima', 'Tecomán', 'Otra']

/* ══ Días entre hoy y la fecha de audiencia ══ */
function daysUntil(dateStr) {
  if (!dateStr) return null
  const target = new Date(dateStr + 'T00:00:00')
  if (Number.isNaN(target.getTime())) return null
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return Math.round((target - today) / 86400000)
}

export default function CasosList() {
  const [casos, setCasos] = useLocalStorage(STORAGE_KEY, [])
  const [filterEstatus, setFilterEstatus] = useState('Todos')
  const [filterCiudad, setFilterCiudad] = useState('Todas')
  const [query, setQuery] = useState('')

  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [confirmDelete, setConfirmDelete] = useState(null)

  /* ══ Casos filtrados + ordenados (urgentes primero, luego por fecha) ══ */
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return [...casos]
      .filter((c) => {
        if (filterEstatus !== 'Todos' && c.estatus !== filterEstatus) return false
        if (filterCiudad !== 'Todas' && c.ciudad !== filterCiudad) return false
        if (!q) return true
        return [c.nombre, c.numeroExpediente, c.juzgado, c.tipoDelito, c.notas]
          .filter(Boolean)
          .some((v) => v.toLowerCase().includes(q))
      })
      .sort((a, b) => {
        const da = daysUntil(a.proximaAudiencia)
        const db = daysUntil(b.proximaAudiencia)
        if (da === null && db === null) return 0
        if (da === null) return 1
        if (db === null) return -1
        return da - db
      })
  }, [casos, filterEstatus, filterCiudad, query])

  /* ══ Conteo de audiencias urgentes (0-7 días) ══ */
  const urgentes = useMemo(
    () =>
      casos.filter((c) => {
        const d = daysUntil(c.proximaAudiencia)
        return d !== null && d >= 0 && d <= 7
      }),
    [casos],
  )

  /* ══ Handlers CRUD ══ */
  const openNew = () => { setEditing(null); setFormOpen(true) }
  const openEdit = (c) => { setEditing(c); setFormOpen(true) }
  const closeForm = () => { setFormOpen(false); setEditing(null) }

  const handleSave = (caso) => {
    setCasos((prev) => {
      const idx = prev.findIndex((c) => c.id === caso.id)
      if (idx === -1) return [caso, ...prev]
      const next = [...prev]
      next[idx] = caso
      return next
    })
    closeForm()
  }

  const handleDeleteRequest = (caso) => setConfirmDelete(caso)
  const handleDeleteConfirm = () => {
    if (!confirmDelete) return
    setCasos((prev) => prev.filter((c) => c.id !== confirmDelete.id))
    setConfirmDelete(null)
    closeForm()
  }

  /* ══ Render ══ */
  return (
    <div className="flex flex-col gap-4 kalvo-fade-up">
      {urgentes.length > 0 && (
        <UrgentBanner count={urgentes.length} />
      )}

      {/* Barra de acciones */}
      <div className="flex flex-col md:flex-row md:items-center gap-3">
        <div
          className="flex items-center gap-2 flex-1"
          style={{
            background: 'var(--dark2)',
            border: '1px solid var(--dark3)',
            borderRadius: 'var(--radius)',
            padding: '6px 12px',
          }}
        >
          <Search size={16} color="var(--muted)" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por nombre, expediente, juzgado…"
            className="w-full"
            style={{ background: 'transparent', border: 0, padding: '8px 0' }}
          />
        </div>
        <button className="kalvo-btn kalvo-btn-primary justify-center" onClick={openNew}>
          <Plus size={18} />
          Nuevo expediente
        </button>
      </div>

      {/* Filtros */}
      <div className="flex flex-wrap gap-3">
        <FilterGroup
          label="Estatus"
          options={ESTATUS_OPCIONES}
          value={filterEstatus}
          onChange={setFilterEstatus}
        />
        <FilterGroup
          label="Ciudad"
          options={CIUDAD_OPCIONES}
          value={filterCiudad}
          onChange={setFilterCiudad}
        />
        <div
          className="kalvo-chip ml-auto"
          style={{ color: 'var(--white)', borderColor: 'var(--dark3)' }}
        >
          <Scale size={13} />
          {filtered.length} de {casos.length}
        </div>
      </div>

      {/* Estados UI: vacío vs lista */}
      {casos.length === 0 ? (
        <EmptyState onCreate={openNew} kind="empty" />
      ) : filtered.length === 0 ? (
        <EmptyState onCreate={openNew} kind="filtered" />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filtered.map((c) => (
            <CasoCard
              key={c.id}
              caso={c}
              onEdit={openEdit}
              onDelete={handleDeleteRequest}
            />
          ))}
        </div>
      )}

      {formOpen && (
        <CasoForm
          initial={editing}
          onSave={handleSave}
          onClose={closeForm}
          onDelete={handleDeleteRequest}
        />
      )}

      {confirmDelete && (
        <ConfirmDeleteModal
          caso={confirmDelete}
          onCancel={() => setConfirmDelete(null)}
          onConfirm={handleDeleteConfirm}
        />
      )}
    </div>
  )
}

/* ══ Banner resumen de audiencias urgentes ══ */
function UrgentBanner({ count }) {
  return (
    <div
      className="flex items-start gap-3 p-4"
      style={{
        background: 'rgba(107,30,46,0.18)',
        border: '1px solid rgba(107,30,46,0.55)',
        borderRadius: 'var(--radius-lg)',
      }}
    >
      <AlertTriangle size={20} color="#F4C7CD" style={{ marginTop: 2 }} />
      <div>
        <p style={{ margin: 0, fontSize: 16, color: '#F4C7CD', fontWeight: 600 }}>
          {count} {count === 1 ? 'audiencia' : 'audiencias'} en los próximos 7 días
        </p>
        <p style={{ margin: 0, fontSize: 14, color: 'var(--gray)', marginTop: 4 }}>
          Los expedientes urgentes aparecen primero en la lista y resaltados en borgoña.
        </p>
      </div>
    </div>
  )
}

/* ══ Selector tipo segmented control para filtros ══ */
function FilterGroup({ label, options, value, onChange }) {
  return (
    <div className="flex items-center gap-2 flex-wrap">
      <span style={{ fontSize: 13, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: 1.2 }}>
        {label}
      </span>
      <div
        className="flex flex-wrap gap-1 p-1"
        style={{
          background: 'var(--dark2)',
          border: '1px solid var(--dark3)',
          borderRadius: 'var(--radius)',
        }}
      >
        {options.map((opt) => {
          const active = opt === value
          return (
            <button
              key={opt}
              onClick={() => onChange(opt)}
              className="px-3 py-1.5"
              style={{
                fontSize: 14,
                background: active ? 'var(--gold)' : 'transparent',
                color: active ? 'var(--dark)' : 'var(--gray)',
                border: 0,
                borderRadius: 'var(--radius)',
                fontWeight: active ? 700 : 500,
              }}
            >
              {opt}
            </button>
          )
        })}
      </div>
    </div>
  )
}

/* ══ Estado vacío (sin datos o sin coincidencias de filtro) ══ */
function EmptyState({ onCreate, kind }) {
  const isEmpty = kind === 'empty'
  return (
    <div
      className="flex flex-col items-center justify-center text-center px-6 py-12"
      style={{
        background: 'var(--dark2)',
        border: '1px dashed var(--dark3)',
        borderRadius: 'var(--radius-lg)',
      }}
    >
      <FolderOpen size={36} color="var(--muted)" />
      <h3 style={{ fontFamily: 'Georgia, serif', fontSize: 20, color: 'var(--white)', marginTop: 12 }}>
        {isEmpty ? 'Aún no hay expedientes' : 'Sin coincidencias'}
      </h3>
      <p style={{ fontSize: 15, color: 'var(--gray)', marginTop: 6, maxWidth: 420 }}>
        {isEmpty
          ? 'Crea tu primer expediente para verlo aquí. Los datos se guardan localmente en este dispositivo.'
          : 'Ningún caso coincide con los filtros actuales. Ajusta la búsqueda o el filtro.'}
      </p>
      {isEmpty && (
        <button className="kalvo-btn kalvo-btn-primary mt-4" onClick={onCreate}>
          <Plus size={16} />
          Crear primer expediente
        </button>
      )}
    </div>
  )
}

/* ══ Modal de confirmación de eliminación ══ */
function ConfirmDeleteModal({ caso, onCancel, onConfirm }) {
  return (
    <div
      className="fixed inset-0 flex items-end md:items-center justify-center px-3 py-4"
      style={{ background: 'rgba(0,0,0,0.7)', zIndex: 210 }}
      onClick={onCancel}
    >
      <div
        className="kalvo-card w-full md:max-w-md"
        style={{ background: 'var(--dark2)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <h3 style={{ fontFamily: 'Georgia, serif', fontSize: 20, color: 'var(--white)' }}>
          Eliminar expediente
        </h3>
        <p style={{ marginTop: 10, fontSize: 15, color: 'var(--gray)' }}>
          Vas a borrar <strong style={{ color: 'var(--white)' }}>{caso.nombre}</strong>{' '}
          (Exp. {caso.numeroExpediente}). Esta acción no se puede deshacer.
        </p>
        <div className="flex flex-col-reverse md:flex-row md:justify-end gap-2 mt-5">
          <button className="kalvo-btn" onClick={onCancel}>Cancelar</button>
          <button className="kalvo-btn kalvo-btn-danger" onClick={onConfirm}>
            Eliminar definitivamente
          </button>
        </div>
      </div>
    </div>
  )
}
