import { useMemo, useState } from 'react'
import { Plus, Rocket, Inbox } from 'lucide-react'

import { useLocalStorage } from '../../hooks/useLocalStorage.js'
import ProyectoCard from './ProyectoCard.jsx'
import ProyectoForm from './ProyectoForm.jsx'

/* ══════════════════════════════════════════════════════════════
   ══ KANBAN BOARD — módulo PROYECTOS                            ══
   ══ 5 columnas + drag-and-drop nativo HTML5 (desktop)          ══
   ══ Selector "Mover" en cada tarjeta para móvil                ══
   ══════════════════════════════════════════════════════════════ */

const STORAGE_KEY = 'kalvo_proyectos_v1'

const COLUMNAS = [
  'Por iniciar',
  'En desarrollo',
  'En pruebas',
  'Desplegado',
  'Pausado',
]

/* ══ Acentos visuales por columna ══ */
const COLUMNA_COLOR = {
  'Por iniciar':   '#AAAAAA',
  'En desarrollo': '#C9A84C',
  'En pruebas':    '#F59E0B',
  'Desplegado':    '#10B981',
  'Pausado':       '#6B1E2E',
}

export default function KanbanBoard() {
  const [proyectos, setProyectos] = useLocalStorage(STORAGE_KEY, [])
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [confirmDelete, setConfirmDelete] = useState(null)

  const [draggingId, setDraggingId] = useState(null)
  const [hoverColumn, setHoverColumn] = useState(null)

  /* ══ Agrupar por estado y conservar el orden de inserción dentro de cada columna ══ */
  const grouped = useMemo(() => {
    const map = Object.fromEntries(COLUMNAS.map((c) => [c, []]))
    for (const p of proyectos) {
      const col = COLUMNAS.includes(p.estado) ? p.estado : 'Por iniciar'
      map[col].push(p)
    }
    return map
  }, [proyectos])

  /* ══ Handlers CRUD ══ */
  const openNew = () => { setEditing(null); setFormOpen(true) }
  const openEdit = (p) => { setEditing(p); setFormOpen(true) }
  const closeForm = () => { setFormOpen(false); setEditing(null) }

  const handleSave = (proyecto) => {
    setProyectos((prev) => {
      const idx = prev.findIndex((p) => p.id === proyecto.id)
      if (idx === -1) return [...prev, proyecto]
      const next = [...prev]
      next[idx] = proyecto
      return next
    })
    closeForm()
  }

  const handleDelete = (proyecto) => setConfirmDelete(proyecto)
  const handleDeleteConfirm = () => {
    if (!confirmDelete) return
    setProyectos((prev) => prev.filter((p) => p.id !== confirmDelete.id))
    setConfirmDelete(null)
    closeForm()
  }

  const moveTo = (id, columna) => {
    setProyectos((prev) =>
      prev.map((p) =>
        p.id === id
          ? { ...p, estado: columna, updatedAt: new Date().toISOString() }
          : p,
      ),
    )
  }

  /* ══ Drag-and-drop nativo HTML5 ══ */
  const onDragStart = (id) => setDraggingId(id)
  const onDragEnd = () => { setDraggingId(null); setHoverColumn(null) }

  const onColumnDragOver = (e, columna) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
    if (hoverColumn !== columna) setHoverColumn(columna)
  }
  const onColumnDragLeave = (columna) => {
    if (hoverColumn === columna) setHoverColumn(null)
  }
  const onColumnDrop = (e, columna) => {
    e.preventDefault()
    const id = e.dataTransfer.getData('text/plain') || draggingId
    if (id) moveTo(id, columna)
    setDraggingId(null)
    setHoverColumn(null)
  }

  const total = proyectos.length

  return (
    <div className="flex flex-col gap-4 kalvo-fade-up">
      {/* Barra de acciones */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2 flex-wrap">
          <span
            className="kalvo-chip"
            style={{ color: 'var(--white)', borderColor: 'var(--dark3)' }}
          >
            <Rocket size={13} />
            {total} {total === 1 ? 'proyecto' : 'proyectos'}
          </span>
          <span style={{ fontSize: 13, color: 'var(--muted)' }}>
            Arrastra entre columnas en desktop · usa <strong>Mover</strong> en móvil
          </span>
        </div>
        <button className="kalvo-btn kalvo-btn-primary" onClick={openNew}>
          <Plus size={18} />
          Nuevo proyecto
        </button>
      </div>

      {/* Tablero — scroll horizontal en pantallas pequeñas */}
      <div
        className="flex gap-3 overflow-x-auto pb-3"
        style={{
          scrollSnapType: 'x mandatory',
          WebkitOverflowScrolling: 'touch',
        }}
      >
        {COLUMNAS.map((col) => {
          const items = grouped[col]
          const isHover = hoverColumn === col && draggingId
          return (
            <div
              key={col}
              onDragOver={(e) => onColumnDragOver(e, col)}
              onDragLeave={() => onColumnDragLeave(col)}
              onDrop={(e) => onColumnDrop(e, col)}
              className="shrink-0 flex flex-col"
              style={{
                width: 280,
                scrollSnapAlign: 'start',
                background: 'var(--dark2)',
                border: isHover ? '1px solid var(--gold)' : '1px solid var(--dark3)',
                borderRadius: 'var(--radius-lg)',
                transition: 'border-color .15s ease, background .15s ease',
                minHeight: 320,
              }}
            >
              <header
                className="flex items-center justify-between gap-2 px-3 py-3"
                style={{ borderBottom: '1px solid var(--dark3)' }}
              >
                <div className="flex items-center gap-2">
                  <span
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: 999,
                      background: COLUMNA_COLOR[col],
                      display: 'inline-block',
                    }}
                  />
                  <h3
                    style={{
                      fontFamily: 'Georgia, serif',
                      fontSize: 16,
                      color: 'var(--white)',
                      letterSpacing: 0.4,
                    }}
                  >
                    {col}
                  </h3>
                </div>
                <span
                  className="kalvo-chip"
                  style={{
                    fontSize: 12,
                    padding: '2px 8px',
                    color: 'var(--gray)',
                    borderColor: 'var(--dark3)',
                  }}
                >
                  {items.length}
                </span>
              </header>

              <div
                className="flex flex-col gap-2 p-2 flex-1"
                style={{ minHeight: 80 }}
              >
                {items.length === 0 ? (
                  <ColumnEmpty hover={isHover} />
                ) : (
                  items.map((p) => (
                    <ProyectoCard
                      key={p.id}
                      proyecto={p}
                      columnas={COLUMNAS}
                      onEdit={openEdit}
                      onMove={moveTo}
                      onDragStart={onDragStart}
                      onDragEnd={onDragEnd}
                    />
                  ))
                )}
              </div>
            </div>
          )
        })}
      </div>

      {total === 0 && <BoardEmpty onCreate={openNew} />}

      {formOpen && (
        <ProyectoForm
          initial={editing}
          columnas={COLUMNAS}
          onSave={handleSave}
          onClose={closeForm}
          onDelete={handleDelete}
        />
      )}

      {confirmDelete && (
        <ConfirmDeleteModal
          proyecto={confirmDelete}
          onCancel={() => setConfirmDelete(null)}
          onConfirm={handleDeleteConfirm}
        />
      )}
    </div>
  )
}

/* ══ Placeholder de columna vacía ══ */
function ColumnEmpty({ hover }) {
  return (
    <div
      className="flex items-center justify-center text-center"
      style={{
        flex: 1,
        minHeight: 80,
        border: '1px dashed var(--dark3)',
        borderRadius: 'var(--radius)',
        color: hover ? 'var(--gold)' : 'var(--muted)',
        fontSize: 13,
        padding: 12,
      }}
    >
      {hover ? 'Soltar aquí' : 'Sin proyectos'}
    </div>
  )
}

/* ══ Estado vacío total del tablero ══ */
function BoardEmpty({ onCreate }) {
  return (
    <div
      className="flex flex-col items-center justify-center text-center px-6 py-10"
      style={{
        background: 'var(--dark2)',
        border: '1px dashed var(--dark3)',
        borderRadius: 'var(--radius-lg)',
      }}
    >
      <Inbox size={36} color="var(--muted)" />
      <h3 style={{ fontFamily: 'Georgia, serif', fontSize: 20, color: 'var(--white)', marginTop: 12 }}>
        Tablero vacío
      </h3>
      <p style={{ fontSize: 15, color: 'var(--gray)', marginTop: 6, maxWidth: 460 }}>
        Crea tu primer proyecto para verlo en una de las columnas. Después podrás
        arrastrarlo entre estados con el ratón o el botón <strong>Mover</strong>.
      </p>
      <button className="kalvo-btn kalvo-btn-primary mt-4" onClick={onCreate}>
        <Plus size={16} />
        Crear primer proyecto
      </button>
    </div>
  )
}

/* ══ Modal de confirmación de borrado ══ */
function ConfirmDeleteModal({ proyecto, onCancel, onConfirm }) {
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
          Eliminar proyecto
        </h3>
        <p style={{ marginTop: 10, fontSize: 15, color: 'var(--gray)' }}>
          Vas a borrar <strong style={{ color: 'var(--white)' }}>{proyecto.nombre}</strong>.
          Esta acción no se puede deshacer.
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
