import { useMemo, useState } from 'react'
import {
  Plus,
  ChevronLeft,
  ChevronRight,
  CalendarRange,
  CalendarDays,
} from 'lucide-react'

import { useLocalStorage } from '../../hooks/useLocalStorage.js'
import EventoCard from './EventoCard.jsx'
import EventoForm from './EventoForm.jsx'

/* ══════════════════════════════════════════════════════════════
   ══ AGENDA SEMANAL — vista de 7 días, lunes a domingo          ══
   ══ Compatible con el contexto de Resumen del Día (Fase 4)     ══
   ══════════════════════════════════════════════════════════════ */

const STORAGE_KEY = 'kalvo_eventos_v1'

const DIAS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']
const MESES = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
]

/* ══ Devuelve el lunes de la semana de la fecha dada ══ */
function startOfWeek(date) {
  const d = new Date(date)
  d.setHours(0, 0, 0, 0)
  const day = d.getDay() /* 0=Dom..6=Sáb */
  const diff = day === 0 ? -6 : 1 - day
  d.setDate(d.getDate() + diff)
  return d
}

function isoOf(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function addDays(date, days) {
  const d = new Date(date)
  d.setDate(d.getDate() + days)
  return d
}

function formatRange(start, end) {
  const sameMonth = start.getMonth() === end.getMonth()
  const sameYear = start.getFullYear() === end.getFullYear()
  if (sameMonth && sameYear) {
    return `${start.getDate()} — ${end.getDate()} de ${MESES[start.getMonth()]} ${start.getFullYear()}`
  }
  if (sameYear) {
    return `${start.getDate()} ${MESES[start.getMonth()]} — ${end.getDate()} ${MESES[end.getMonth()]} ${start.getFullYear()}`
  }
  return `${start.getDate()} ${MESES[start.getMonth()]} ${start.getFullYear()} — ${end.getDate()} ${MESES[end.getMonth()]} ${end.getFullYear()}`
}

export default function AgendaSemanal() {
  const [eventos, setEventos] = useLocalStorage(STORAGE_KEY, [])

  /* Ancla: lunes de la semana actualmente visible */
  const [anchor, setAnchor] = useState(() => startOfWeek(new Date()))

  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [confirmDelete, setConfirmDelete] = useState(null)
  const [defaultFecha, setDefaultFecha] = useState('')

  /* ══ Días de la semana visible + agrupación de eventos por fecha ══ */
  const days = useMemo(
    () => Array.from({ length: 7 }, (_, i) => addDays(anchor, i)),
    [anchor],
  )

  const todayISO = isoOf(new Date())

  const eventosPorFecha = useMemo(() => {
    const map = {}
    for (const d of days) map[isoOf(d)] = []
    for (const ev of eventos) {
      if (ev.fecha && map[ev.fecha]) {
        map[ev.fecha].push(ev)
      }
    }
    /* Orden por hora ascendente; eventos sin hora al final */
    for (const k of Object.keys(map)) {
      map[k].sort((a, b) => {
        const ha = a.hora || '99:99'
        const hb = b.hora || '99:99'
        return ha.localeCompare(hb)
      })
    }
    return map
  }, [eventos, days])

  const total = eventos.length
  const totalSemana = days.reduce((acc, d) => acc + (eventosPorFecha[isoOf(d)]?.length || 0), 0)

  /* ══ Handlers CRUD ══ */
  const openNew = (fecha = '') => {
    setEditing(null)
    setDefaultFecha(fecha || todayISO)
    setFormOpen(true)
  }
  const openEdit = (e) => { setEditing(e); setDefaultFecha(''); setFormOpen(true) }
  const closeForm = () => { setFormOpen(false); setEditing(null); setDefaultFecha('') }

  const handleSave = (evento) => {
    setEventos((prev) => {
      const idx = prev.findIndex((x) => x.id === evento.id)
      if (idx === -1) return [...prev, evento]
      const next = [...prev]
      next[idx] = evento
      return next
    })
    closeForm()
  }

  const handleDelete = (evento) => setConfirmDelete(evento)
  const handleDeleteConfirm = () => {
    if (!confirmDelete) return
    setEventos((prev) => prev.filter((e) => e.id !== confirmDelete.id))
    setConfirmDelete(null)
    closeForm()
  }

  /* ══ Navegación de semanas ══ */
  const prevWeek = () => setAnchor((a) => addDays(a, -7))
  const nextWeek = () => setAnchor((a) => addDays(a, 7))
  const goToday = () => setAnchor(startOfWeek(new Date()))

  const isCurrentWeek = isoOf(anchor) === isoOf(startOfWeek(new Date()))

  return (
    <div className="flex flex-col gap-4 kalvo-fade-up">
      {/* Barra superior: navegación + acción */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            className="kalvo-btn"
            onClick={prevWeek}
            aria-label="Semana anterior"
            style={{ padding: '8px 10px' }}
          >
            <ChevronLeft size={16} />
          </button>
          <button
            className="kalvo-btn"
            onClick={goToday}
            disabled={isCurrentWeek}
            style={{ opacity: isCurrentWeek ? 0.5 : 1, padding: '8px 14px' }}
          >
            <CalendarDays size={14} />
            Hoy
          </button>
          <button
            className="kalvo-btn"
            onClick={nextWeek}
            aria-label="Semana siguiente"
            style={{ padding: '8px 10px' }}
          >
            <ChevronRight size={16} />
          </button>

          <div className="hidden md:flex items-center gap-2 ml-2">
            <CalendarRange size={16} color="var(--muted)" />
            <span style={{ fontSize: 15, color: 'var(--white)' }}>
              {formatRange(days[0], days[6])}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span
            className="kalvo-chip"
            style={{ color: 'var(--white)', borderColor: 'var(--dark3)' }}
          >
            {totalSemana} esta semana · {total} totales
          </span>
          <button className="kalvo-btn kalvo-btn-primary" onClick={() => openNew()}>
            <Plus size={18} />
            Nuevo evento
          </button>
        </div>
      </div>

      {/* Rango móvil debajo de la barra de navegación */}
      <div className="md:hidden flex items-center gap-2" style={{ fontSize: 14, color: 'var(--gray)' }}>
        <CalendarRange size={14} color="var(--muted)" />
        {formatRange(days[0], days[6])}
      </div>

      {/* Cuadrícula semanal — scroll horizontal con snap en móvil */}
      <div
        className="grid gap-3 overflow-x-auto pb-2"
        style={{
          gridTemplateColumns: 'repeat(7, minmax(160px, 1fr))',
          scrollSnapType: 'x mandatory',
          WebkitOverflowScrolling: 'touch',
        }}
      >
        {days.map((d, idx) => {
          const iso = isoOf(d)
          const isToday = iso === todayISO
          const items = eventosPorFecha[iso] || []
          return (
            <div
              key={iso}
              className="flex flex-col"
              style={{
                background: 'var(--dark2)',
                border: isToday ? '1px solid var(--gold)' : '1px solid var(--dark3)',
                boxShadow: isToday ? '0 0 0 1px rgba(201,168,76,0.35)' : 'none',
                borderRadius: 'var(--radius-lg)',
                minHeight: 320,
                scrollSnapAlign: 'start',
              }}
            >
              <header
                className="flex items-center justify-between px-3 py-2"
                style={{ borderBottom: '1px solid var(--dark3)' }}
              >
                <div className="flex flex-col leading-tight">
                  <span style={{
                    fontSize: 11,
                    color: isToday ? 'var(--gold)' : 'var(--muted)',
                    letterSpacing: 1.4,
                    textTransform: 'uppercase',
                  }}>
                    {DIAS[idx]}
                  </span>
                  <span
                    style={{
                      fontFamily: 'Georgia, serif',
                      fontSize: 20,
                      color: isToday ? 'var(--gold)' : 'var(--white)',
                      fontWeight: 700,
                    }}
                  >
                    {d.getDate()}
                  </span>
                </div>
                <button
                  onClick={() => openNew(iso)}
                  aria-label={`Nuevo evento ${iso}`}
                  style={{
                    color: 'var(--gold)',
                    background: 'transparent',
                    border: '1px solid var(--dark3)',
                    borderRadius: 8,
                    padding: 6,
                  }}
                >
                  <Plus size={14} />
                </button>
              </header>

              <div className="flex flex-col gap-2 p-2 flex-1">
                {items.length === 0 ? (
                  <button
                    onClick={() => openNew(iso)}
                    className="text-center"
                    style={{
                      flex: 1,
                      minHeight: 60,
                      border: '1px dashed var(--dark3)',
                      borderRadius: 'var(--radius)',
                      color: 'var(--muted)',
                      fontSize: 12,
                      background: 'transparent',
                      padding: 12,
                    }}
                  >
                    Vacío · pulsa para añadir
                  </button>
                ) : (
                  items.map((ev) => (
                    <EventoCard key={ev.id} evento={ev} onEdit={openEdit} />
                  ))
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Leyenda de colores por ciudad */}
      <div
        className="flex flex-wrap items-center gap-4 px-3 py-2"
        style={{
          background: 'var(--dark2)',
          border: '1px solid var(--dark3)',
          borderRadius: 'var(--radius)',
          fontSize: 13,
          color: 'var(--gray)',
        }}
      >
        <span style={{ color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: 1.2, fontSize: 11 }}>
          Ciudades
        </span>
        <Legend color="#C9A84C" label="Guadalajara" />
        <Legend color="#6B1E2E" label="Colima" />
        <Legend color="#E8C87A" label="Tecomán" />
        <Legend color="#666666" label="Otra" />
      </div>

      {formOpen && (
        <EventoForm
          initial={editing || (defaultFecha ? { fecha: defaultFecha } : null)}
          onSave={handleSave}
          onClose={closeForm}
          onDelete={handleDelete}
        />
      )}

      {confirmDelete && (
        <ConfirmDeleteModal
          evento={confirmDelete}
          onCancel={() => setConfirmDelete(null)}
          onConfirm={handleDeleteConfirm}
        />
      )}
    </div>
  )
}

/* ══ Item de leyenda ══ */
function Legend({ color, label }) {
  return (
    <span className="flex items-center gap-1.5">
      <span
        style={{
          width: 10,
          height: 10,
          borderRadius: 3,
          background: color,
          display: 'inline-block',
        }}
      />
      {label}
    </span>
  )
}

/* ══ Confirmación de borrado ══ */
function ConfirmDeleteModal({ evento, onCancel, onConfirm }) {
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
          Eliminar evento
        </h3>
        <p style={{ marginTop: 10, fontSize: 15, color: 'var(--gray)' }}>
          Vas a borrar <strong style={{ color: 'var(--white)' }}>{evento.titulo}</strong>{' '}
          ({evento.fecha}{evento.hora ? ' · ' + evento.hora : ''}). Esta acción no se puede deshacer.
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
