import {
  LayoutDashboard,
  Scale,
  Rocket,
  TrendingUp,
  CalendarDays,
  Settings,
} from 'lucide-react'
import KalvoIcon from './KalvoIcon.jsx'

/* ══ SIDEBAR DESKTOP ══
   Visible en md+. Navegación principal de los 5 destinos. */
const ITEMS = [
  { id: 'home',        label: 'Inicio',     icon: LayoutDashboard },
  { id: 'casos',       label: 'Casos',      icon: Scale },
  { id: 'proyectos',   label: 'Proyectos',  icon: Rocket },
  { id: 'inversiones', label: 'Inversiones',icon: TrendingUp },
  { id: 'agenda',      label: 'Agenda',     icon: CalendarDays },
]

export default function Sidebar({ active, onNavigate, onOpenSettings }) {
  return (
    <aside
      className="hidden md:flex flex-col w-64 shrink-0"
      style={{
        background: 'var(--dark2)',
        borderRight: '1px solid var(--dark3)',
        minHeight: '100%',
      }}
    >
      <div
        className="flex items-center gap-3 px-5 py-5"
        style={{ borderBottom: '1px solid var(--dark3)' }}
      >
        <KalvoIcon size={36} />
        <div className="flex flex-col leading-tight">
          <span style={{ fontFamily: 'Georgia, serif', fontWeight: 700, fontSize: 18, color: 'var(--gold)', letterSpacing: 2 }}>
            APEX
          </span>
          <span style={{ fontSize: 11, color: 'var(--muted)', letterSpacing: 1.4, textTransform: 'uppercase' }}>
            Kalvo OS
          </span>
        </div>
      </div>

      <nav className="flex-1 py-4 px-3 flex flex-col gap-1">
        {ITEMS.map(({ id, label, icon: Icon }) => {
          const isActive = active === id
          return (
            <button
              key={id}
              onClick={() => onNavigate(id)}
              className="flex items-center gap-3 px-4 py-3 text-left rounded-kalvo transition-colors"
              style={{
                background: isActive ? 'rgba(201,168,76,0.10)' : 'transparent',
                color: isActive ? 'var(--gold)' : 'var(--white)',
                border: isActive ? '1px solid rgba(201,168,76,0.35)' : '1px solid transparent',
                fontSize: 16,
                fontWeight: isActive ? 600 : 500,
              }}
            >
              <Icon size={20} />
              <span>{label}</span>
            </button>
          )
        })}
      </nav>

      <button
        onClick={onOpenSettings}
        className="flex items-center gap-3 px-5 py-4"
        style={{
          borderTop: '1px solid var(--dark3)',
          color: 'var(--gray)',
          fontSize: 15,
        }}
      >
        <Settings size={18} />
        <span>Configuración</span>
      </button>
    </aside>
  )
}
