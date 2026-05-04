import {
  Pencil,
  Trash2,
  Gavel,
  CalendarClock,
  MapPin,
  AlertTriangle,
  CheckCircle2,
  Hourglass,
  PlayCircle,
} from 'lucide-react'

/* ══════════════════════════════════════════════════════════════
   ══ CASO CARD — vista compacta de un expediente               ══
   ══ Resalta audiencias en menos de 7 días con borde borgoña    ══
   ══════════════════════════════════════════════════════════════ */

const ESTATUS_META = {
  'Activo':   { color: '#10B981', icon: PlayCircle },
  'En espera':{ color: '#F59E0B', icon: Hourglass },
  'Resuelto': { color: '#7BA3D4', icon: CheckCircle2 },
}

const CIUDAD_COLOR = {
  'Guadalajara': '#C9A84C',
  'Colima':      '#6B1E2E',
  'Tecomán':     '#E8C87A',
  'Otra':        '#AAAAAA',
}

/* ══ Cálculo de días faltantes para la audiencia ══ */
function daysUntil(dateStr) {
  if (!dateStr) return null
  const target = new Date(dateStr + 'T00:00:00')
  if (Number.isNaN(target.getTime())) return null
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const diff = Math.round((target - today) / 86400000)
  return diff
}

function formatFecha(dateStr) {
  if (!dateStr) return 'Sin fecha'
  const d = new Date(dateStr + 'T00:00:00')
  if (Number.isNaN(d.getTime())) return dateStr
  return d.toLocaleDateString('es-MX', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

export default function CasoCard({ caso, onEdit, onDelete }) {
  const days = daysUntil(caso.proximaAudiencia)
  const isUrgent = days !== null && days >= 0 && days <= 7
  const isPast = days !== null && days < 0

  const meta = ESTATUS_META[caso.estatus] || ESTATUS_META['Activo']
  const StatusIcon = meta.icon
  const ciudadColor = CIUDAD_COLOR[caso.ciudad] || '#AAAAAA'

  return (
    <article
      className="kalvo-card kalvo-fade-up"
      style={{
        borderColor: isUrgent ? 'var(--burg)' : 'var(--dark3)',
        boxShadow: isUrgent ? '0 0 0 1px rgba(107,30,46,0.55)' : 'none',
        position: 'relative',
      }}
    >
      {isUrgent && (
        <div
          className="flex items-center gap-2 mb-3 px-3 py-2"
          style={{
            background: 'rgba(107,30,46,0.18)',
            border: '1px solid rgba(107,30,46,0.55)',
            borderRadius: 'var(--radius)',
            color: '#F4C7CD',
            fontSize: 14,
          }}
        >
          <AlertTriangle size={16} />
          <span>
            <strong>Audiencia en {days === 0 ? 'hoy' : `${days} día${days === 1 ? '' : 's'}`}</strong>
          </span>
        </div>
      )}

      {isPast && (
        <div
          className="flex items-center gap-2 mb-3 px-3 py-2"
          style={{
            background: 'rgba(245,158,11,0.10)',
            border: '1px solid rgba(245,158,11,0.45)',
            borderRadius: 'var(--radius)',
            color: '#FCD79A',
            fontSize: 14,
          }}
        >
          <AlertTriangle size={16} />
          <span>Audiencia pasada — actualizar estatus</span>
        </div>
      )}

      <header className="flex items-start justify-between gap-3 mb-2">
        <div className="min-w-0 flex-1">
          <h3
            style={{
              fontFamily: 'Georgia, serif',
              fontSize: 19,
              color: 'var(--white)',
              lineHeight: 1.25,
              wordBreak: 'break-word',
            }}
          >
            {caso.nombre || 'Sin nombre'}
          </h3>
          <p
            style={{
              fontSize: 14,
              color: 'var(--gray)',
              marginTop: 2,
              fontFamily: 'monospace',
              letterSpacing: 0.4,
            }}
          >
            Exp. {caso.numeroExpediente || '—'}
          </p>
        </div>
        <div className="flex gap-1 shrink-0">
          <button
            onClick={() => onEdit(caso)}
            aria-label="Editar caso"
            className="p-2"
            style={{
              color: 'var(--gold)',
              border: '1px solid var(--dark3)',
              borderRadius: 'var(--radius)',
              background: 'transparent',
            }}
          >
            <Pencil size={16} />
          </button>
          <button
            onClick={() => onDelete(caso)}
            aria-label="Eliminar caso"
            className="p-2"
            style={{
              color: '#E8B6BE',
              border: '1px solid var(--dark3)',
              borderRadius: 'var(--radius)',
              background: 'transparent',
            }}
          >
            <Trash2 size={16} />
          </button>
        </div>
      </header>

      <div className="flex flex-wrap gap-2 mb-3">
        <span className="kalvo-chip" style={{ color: meta.color, borderColor: meta.color + '55' }}>
          <StatusIcon size={13} />
          {caso.estatus}
        </span>
        <span className="kalvo-chip" style={{ color: ciudadColor, borderColor: ciudadColor + '55' }}>
          <MapPin size={13} />
          {caso.ciudad}
        </span>
        {caso.tipoDelito && (
          <span className="kalvo-chip">
            <Gavel size={13} />
            {caso.tipoDelito}
          </span>
        )}
      </div>

      <div className="flex flex-col gap-1.5" style={{ fontSize: 14, color: 'var(--gray)' }}>
        {caso.juzgado && (
          <div className="flex items-start gap-2">
            <Gavel size={14} style={{ marginTop: 3, color: 'var(--muted)' }} />
            <span>{caso.juzgado}</span>
          </div>
        )}
        <div className="flex items-start gap-2">
          <CalendarClock size={14} style={{ marginTop: 3, color: 'var(--muted)' }} />
          <span>
            Próxima audiencia: <strong style={{ color: 'var(--white)' }}>{formatFecha(caso.proximaAudiencia)}</strong>
          </span>
        </div>
      </div>

      {caso.notas && (
        <p
          style={{
            marginTop: 12,
            paddingTop: 12,
            borderTop: '1px dashed var(--dark3)',
            fontSize: 14,
            color: 'var(--gray)',
            lineHeight: 1.5,
            whiteSpace: 'pre-wrap',
          }}
        >
          {caso.notas}
        </p>
      )}
    </article>
  )
}
