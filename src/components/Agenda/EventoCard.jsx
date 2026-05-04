import { Gavel, Users, Heart, Plane, MapPin } from 'lucide-react'

/* ══════════════════════════════════════════════════════════════
   ══ EVENTO CARD — bloque compacto dentro de una columna día    ══
   ══ Color de borde izquierda = ciudad                          ══
   ══════════════════════════════════════════════════════════════ */

const TIPO_META = {
  'Audiencia': { icon: Gavel, color: '#F4C7CD' },
  'Reunión':   { icon: Users, color: '#7BA3D4' },
  'Personal':  { icon: Heart, color: '#A78BFA' },
  'Viaje':     { icon: Plane, color: '#F0A050' },
}

const CIUDAD_COLOR = {
  'Guadalajara': '#C9A84C',
  'Colima':      '#6B1E2E',
  'Tecomán':     '#E8C87A',
  'Otra':        '#666666',
}

export default function EventoCard({ evento, onEdit }) {
  const meta = TIPO_META[evento.tipo] || TIPO_META['Reunión']
  const Icon = meta.icon
  const ciudadColor = CIUDAD_COLOR[evento.ciudad] || '#666666'

  return (
    <button
      onClick={() => onEdit(evento)}
      className="text-left w-full"
      style={{
        background: 'var(--dark)',
        border: '1px solid var(--dark3)',
        borderLeft: '3px solid ' + ciudadColor,
        borderRadius: 'var(--radius)',
        padding: '8px 10px',
        cursor: 'pointer',
        display: 'flex',
        flexDirection: 'column',
        gap: 4,
      }}
    >
      <div className="flex items-center gap-1.5" style={{ fontSize: 13, color: 'var(--gold)' }}>
        <span style={{ fontFamily: 'monospace', fontWeight: 700, letterSpacing: 0.4 }}>
          {evento.hora || '--:--'}
        </span>
      </div>
      <div className="flex items-start gap-1.5">
        <Icon size={13} color={meta.color} style={{ marginTop: 3, flexShrink: 0 }} />
        <span
          style={{
            fontSize: 14,
            color: 'var(--white)',
            lineHeight: 1.3,
            wordBreak: 'break-word',
          }}
        >
          {evento.titulo}
        </span>
      </div>
      {evento.ciudad && (
        <div className="flex items-center gap-1" style={{ fontSize: 12, color: 'var(--gray)' }}>
          <MapPin size={11} color={ciudadColor} />
          {evento.ciudad}
        </div>
      )}
    </button>
  )
}
