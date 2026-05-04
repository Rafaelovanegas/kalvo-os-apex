import {
  LayoutDashboard,
  Scale,
  Rocket,
  TrendingUp,
  CalendarDays,
} from 'lucide-react'

/* ══ BOTTOM NAV MÓVIL ══
   Visible < md. Fija al fondo. */
const ITEMS = [
  { id: 'home',        label: 'Inicio',  icon: LayoutDashboard },
  { id: 'casos',       label: 'Casos',   icon: Scale },
  { id: 'proyectos',   label: 'Builds',  icon: Rocket },
  { id: 'inversiones', label: 'Activos', icon: TrendingUp },
  { id: 'agenda',      label: 'Agenda',  icon: CalendarDays },
]

export default function BottomNav({ active, onNavigate }) {
  return (
    <nav
      className="md:hidden fixed bottom-0 left-0 right-0 grid grid-cols-5"
      style={{
        background: 'var(--dark2)',
        borderTop: '1px solid var(--dark3)',
        zIndex: 90,
        paddingBottom: 'env(safe-area-inset-bottom)',
      }}
    >
      {ITEMS.map(({ id, label, icon: Icon }) => {
        const isActive = active === id
        return (
          <button
            key={id}
            onClick={() => onNavigate(id)}
            className="flex flex-col items-center justify-center gap-1 py-2"
            style={{
              color: isActive ? 'var(--gold)' : 'var(--gray)',
              fontSize: 11,
              letterSpacing: 0.4,
              borderTop: isActive ? '2px solid var(--gold)' : '2px solid transparent',
            }}
          >
            <Icon size={20} />
            <span>{label}</span>
          </button>
        )
      })}
    </nav>
  )
}
