import { useState } from 'react'
import { X, KeyRound, ShieldCheck, Sparkles } from 'lucide-react'

import Header from './components/Layout/Header.jsx'
import Footer from './components/Layout/Footer.jsx'
import Sidebar from './components/Layout/Sidebar.jsx'
import BottomNav from './components/Layout/BottomNav.jsx'

import ResumenDia from './components/Home/ResumenDia.jsx'
import CasosList from './components/Casos/CasosList.jsx'
import KanbanBoard from './components/Proyectos/KanbanBoard.jsx'
import InversionDashboard from './components/Inversiones/InversionDashboard.jsx'
import AgendaSemanal from './components/Agenda/AgendaSemanal.jsx'

import { getApiKey, setApiKey, hasApiKey } from './services/claudeApi.js'
import { useLocalStorage } from './hooks/useLocalStorage.js'

/* ══ TÍTULOS POR VISTA ══ */
const VIEW_TITLES = {
  home:        'Inicio',
  casos:       'Casos',
  proyectos:   'Proyectos',
  inversiones: 'Inversiones',
  agenda:      'Agenda',
}

/* ══ APP — orquestador de vistas + settings ══ */
export default function App() {
  const [view, setView] = useLocalStorage('kalvo_active_view', 'home')
  const [settingsOpen, setSettingsOpen] = useState(false)

  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'var(--dark)' }}>
      <Header />

      <div className="flex flex-1 min-h-0">
        <Sidebar
          active={view}
          onNavigate={setView}
          onOpenSettings={() => setSettingsOpen(true)}
        />

        <main
          className="flex-1 min-w-0 px-4 md:px-8 py-6 pb-24 md:pb-8"
          style={{ maxWidth: 1100, marginLeft: 'auto', marginRight: 'auto', width: '100%' }}
        >
          {/* ══ Encabezado de vista activa ══ */}
          <div className="flex items-center justify-between mb-5">
            <div className="flex flex-col">
              <span style={{ fontSize: 12, color: 'var(--muted)', letterSpacing: 2, textTransform: 'uppercase' }}>
                Panel
              </span>
              <h1 style={{ fontFamily: 'Georgia, serif', fontSize: 28, color: 'var(--white)', letterSpacing: 0.5 }}>
                {VIEW_TITLES[view] || 'Inicio'}
              </h1>
            </div>
            {view === 'home' && (
              <ApiBadge onClick={() => setSettingsOpen(true)} />
            )}
          </div>

          {/* ══ Render de la vista activa ══ */}
          {view === 'home' && (
            <div className="flex flex-col gap-5">
              <ResumenDia onOpenSettings={() => setSettingsOpen(true)} />
              <DailyHints />
            </div>
          )}
          {view === 'casos'       && <CasosList />}
          {view === 'proyectos'   && <KanbanBoard />}
          {view === 'inversiones' && <InversionDashboard />}
          {view === 'agenda'      && <AgendaSemanal />}
        </main>
      </div>

      <Footer />
      <BottomNav active={view} onNavigate={setView} />

      {settingsOpen && (
        <SettingsModal onClose={() => setSettingsOpen(false)} />
      )}
    </div>
  )
}

/* ══ Tarjeta secundaria con indicaciones para Rafael ══ */
function DailyHints() {
  return (
    <section className="kalvo-card kalvo-fade-up">
      <header className="flex items-center gap-2 mb-3">
        <Sparkles size={18} color="var(--gold)" />
        <h3 style={{ fontFamily: 'Georgia, serif', fontSize: 18 }}>
          Bienvenido, Dr. Vanegas
        </h3>
      </header>
      <p style={{ color: 'var(--gray)', fontSize: 15, margin: 0 }}>
        MVP completo: estructura PWA, Casos, Proyectos, Resumen del Día con Claude,
        Agenda semanal e Inversiones (mock). Listo para <code>npm run build</code>.
      </p>
    </section>
  )
}

/* ══ Badge de estado de la API key ══ */
function ApiBadge({ onClick }) {
  const ok = hasApiKey()
  return (
    <button
      onClick={onClick}
      className="kalvo-chip"
      style={{
        borderColor: ok ? 'rgba(16,185,129,0.45)' : 'rgba(201,168,76,0.45)',
        color: ok ? 'var(--success)' : 'var(--gold)',
      }}
    >
      {ok ? <ShieldCheck size={14} /> : <KeyRound size={14} />}
      <span>{ok ? 'Claude API conectada' : 'Conectar Claude API'}</span>
    </button>
  )
}

/* ══ MODAL DE CONFIGURACIÓN — captura API key en runtime ══ */
function SettingsModal({ onClose }) {
  const [draft, setDraft] = useState(getApiKey())
  const [saved, setSaved] = useState(false)

  const onSave = () => {
    setApiKey(draft)
    setSaved(true)
    setTimeout(onClose, 600)
  }

  return (
    <div
      className="fixed inset-0 flex items-end md:items-center justify-center px-3 py-6"
      style={{ background: 'rgba(0,0,0,0.65)', zIndex: 200 }}
      onClick={onClose}
    >
      <div
        className="kalvo-card w-full md:max-w-md"
        style={{ background: 'var(--dark2)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex items-center justify-between mb-3">
          <h3 style={{ fontFamily: 'Georgia, serif', fontSize: 20, color: 'var(--white)' }}>
            Configuración
          </h3>
          <button onClick={onClose} aria-label="Cerrar" style={{ color: 'var(--gray)' }}>
            <X size={20} />
          </button>
        </header>

        <label
          htmlFor="api-key"
          style={{ fontSize: 14, color: 'var(--gray)', display: 'block', marginBottom: 8 }}
        >
          Clave Anthropic (se guarda local en este dispositivo)
        </label>
        <input
          id="api-key"
          type="password"
          autoComplete="off"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="sk-ant-..."
          className="w-full"
        />
        <p style={{ fontSize: 12, color: 'var(--muted)', marginTop: 8 }}>
          Nunca se transmite a servidores propios. Se utiliza únicamente para
          generar el Resumen del Día con el modelo claude-sonnet-4-20250514.
        </p>

        <div className="flex justify-end gap-2 mt-4">
          <button className="kalvo-btn" onClick={onClose}>Cancelar</button>
          <button className="kalvo-btn kalvo-btn-primary" onClick={onSave}>
            {saved ? 'Guardado ✓' : 'Guardar'}
          </button>
        </div>
      </div>
    </div>
  )
}
