import { useMemo, useState } from 'react'
import {
  TrendingUp,
  TrendingDown,
  Wallet,
  Info,
  X,
  Save,
  RefreshCw,
} from 'lucide-react'

import { useLocalStorage } from '../../hooks/useLocalStorage.js'
import ActivoCard from './ActivoCard.jsx'

/* ══════════════════════════════════════════════════════════════
   ══ INVERSION DASHBOARD — datos mock + edición de posiciones   ══
   ══ V2 (futura): integración con Yahoo Finance — ver TODOs     ══
   ══════════════════════════════════════════════════════════════ */

const STORAGE_KEY = 'kalvo_inversiones_v1'

/* ══ Activos mock — los precios y variación se reemplazarán en V2
     por una llamada real a Yahoo Finance. Las unidades sí persisten
     localmente porque las edita el usuario. ══ */
const MOCK_ACTIVOS = [
  {
    id: 'btc',
    ticker: 'BTC',
    nombre: 'Bitcoin',
    categoria: 'Cripto',
    precio: 1248000,        // MXN
    variacionDia: 2.4,      // %
    unidades: 0.15,
    unidad: 'BTC',
    moneda: 'MXN',
  },
  {
    id: 'spx',
    ticker: 'SPX',
    nombre: 'S&P 500',
    categoria: 'Índice global',
    precio: 95800,          // MXN equivalente
    variacionDia: 0.8,
    unidades: 12,
    unidad: 'pts',
    moneda: 'MXN',
  },
  {
    id: 'cetes',
    ticker: 'CETES',
    nombre: 'CETES 28d',
    categoria: 'Renta fija MX',
    precio: 10,             // MXN por título
    variacionDia: 0.02,
    unidades: 50000,
    unidad: 'títulos',
    moneda: 'MXN',
  },
]

/* ══ Reset / hidratación: si no hay nada en storage, usar MOCK_ACTIVOS.
     Si hay datos guardados, conservarlos pero asegurarse de que todos
     los activos mock estén presentes (por si añadimos uno nuevo después). ══ */
function hydrate(stored) {
  if (!Array.isArray(stored) || stored.length === 0) return MOCK_ACTIVOS
  const byId = Object.fromEntries(stored.map((a) => [a.id, a]))
  return MOCK_ACTIVOS.map((m) => ({
    ...m,
    ...(byId[m.id] || {}),
    /* Estos campos nunca se sobrescriben con storage — son mock vivos
       que en V2 vendrán de Yahoo Finance: */
    precio: m.precio,
    variacionDia: m.variacionDia,
  }))
}

export default function InversionDashboard() {
  const [stored, setStored] = useLocalStorage(STORAGE_KEY, MOCK_ACTIVOS)
  const activos = useMemo(() => hydrate(stored), [stored])

  const [editing, setEditing] = useState(null)

  /* ══ Agregados del portafolio ══ */
  const portfolio = useMemo(() => {
    const valor = activos.reduce((acc, a) => acc + a.precio * a.unidades, 0)
    /* Cambio absoluto del día estimado a partir del % de cada activo */
    const cambioAbs = activos.reduce(
      (acc, a) => acc + (a.precio * a.unidades * a.variacionDia) / 100,
      0,
    )
    const cambioPct = valor > 0 ? (cambioAbs / valor) * 100 : 0
    return { valor, cambioAbs, cambioPct }
  }, [activos])

  const handleEdit = (activo) => setEditing(activo)
  const closeEdit = () => setEditing(null)

  const handleSave = (activo) => {
    setStored((prev) => {
      const list = Array.isArray(prev) && prev.length > 0 ? prev : MOCK_ACTIVOS
      const idx = list.findIndex((a) => a.id === activo.id)
      if (idx === -1) return [...list, activo]
      const next = [...list]
      next[idx] = { ...next[idx], unidades: activo.unidades }
      return next
    })
    closeEdit()
  }

  const handleResetMock = () => setStored(MOCK_ACTIVOS)

  return (
    <div className="flex flex-col gap-4 kalvo-fade-up">
      {/* Resumen del portafolio */}
      <PortfolioSummary {...portfolio} />

      {/* Banner V2 — Yahoo Finance */}
      <div
        className="flex items-start gap-3 px-3 py-3"
        style={{
          background: 'rgba(201,168,76,0.08)',
          border: '1px dashed rgba(201,168,76,0.45)',
          borderRadius: 'var(--radius)',
          color: 'var(--gray)',
          fontSize: 14,
        }}
      >
        <Info size={16} color="var(--gold)" style={{ marginTop: 2 }} />
        <div>
          <strong style={{ color: 'var(--white)' }}>Datos de demostración.</strong>{' '}
          Integración con Yahoo Finance disponible en V2. Solo las unidades
          (cantidad poseída) se guardan localmente al editarlas.
        </div>
      </div>

      {/* Lista de activos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {activos.map((a) => (
          <ActivoCard key={a.id} activo={a} onEdit={handleEdit} />
        ))}
      </div>

      {/* Acciones secundarias */}
      <div className="flex items-center justify-end">
        <button
          className="kalvo-btn"
          onClick={handleResetMock}
          style={{ fontSize: 14, padding: '8px 14px' }}
        >
          <RefreshCw size={14} />
          Restaurar demo
        </button>
      </div>

      {editing && (
        <EditPositionModal
          activo={editing}
          onSave={handleSave}
          onClose={closeEdit}
        />
      )}
    </div>
  )
}

/* ══ Resumen agregado del portafolio ══ */
function PortfolioSummary({ valor, cambioAbs, cambioPct }) {
  const isUp = cambioAbs >= 0
  const Trend = isUp ? TrendingUp : TrendingDown
  const color = isUp ? '#10B981' : '#F4858B'

  return (
    <section
      className="kalvo-card"
      style={{
        background: 'linear-gradient(135deg, rgba(201,168,76,0.08), transparent)',
        border: '1px solid rgba(201,168,76,0.35)',
      }}
    >
      <header className="flex items-center gap-2 mb-3">
        <Wallet size={20} color="var(--gold)" />
        <h2 style={{ fontFamily: 'Georgia, serif', fontSize: 22, color: 'var(--white)' }}>
          Portafolio
        </h2>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <Stat
          label="Valor total"
          value={new Intl.NumberFormat('es-MX', {
            style: 'currency',
            currency: 'MXN',
            maximumFractionDigits: 0,
          }).format(valor)}
          big
        />
        <Stat
          label="Cambio del día"
          value={
            <span style={{ color, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Trend size={18} />
              {isUp ? '+' : ''}
              {new Intl.NumberFormat('es-MX', {
                style: 'currency',
                currency: 'MXN',
                maximumFractionDigits: 0,
              }).format(cambioAbs)}
            </span>
          }
        />
        <Stat
          label="Variación %"
          value={
            <span style={{ color }}>
              {isUp ? '+' : ''}{cambioPct.toFixed(2)}%
            </span>
          }
        />
      </div>
    </section>
  )
}

function Stat({ label, value, big = false }) {
  return (
    <div
      style={{
        background: 'var(--dark)',
        border: '1px solid var(--dark3)',
        borderRadius: 'var(--radius)',
        padding: '12px 14px',
      }}
    >
      <div
        style={{
          fontSize: 11,
          color: 'var(--muted)',
          letterSpacing: 1.4,
          textTransform: 'uppercase',
        }}
      >
        {label}
      </div>
      <div
        style={{
          marginTop: 6,
          fontFamily: big ? 'Georgia, serif' : 'inherit',
          fontSize: big ? 26 : 18,
          fontWeight: 700,
          color: 'var(--white)',
        }}
      >
        {value}
      </div>
    </div>
  )
}

/* ══ Modal de edición de posición — solo unidades ══ */
function EditPositionModal({ activo, onSave, onClose }) {
  const [unidades, setUnidades] = useState(String(activo.unidades))

  const handleSave = () => {
    const num = Number(unidades.replace(',', '.'))
    if (!Number.isFinite(num) || num < 0) return
    onSave({ ...activo, unidades: num })
  }

  const valorEstimado =
    Number(unidades.replace(',', '.')) > 0
      ? activo.precio * Number(unidades.replace(',', '.'))
      : 0

  return (
    <div
      className="fixed inset-0 flex items-end md:items-center justify-center px-3 py-4"
      style={{ background: 'rgba(0,0,0,0.65)', zIndex: 200 }}
      onClick={onClose}
    >
      <div
        className="kalvo-card w-full md:max-w-md"
        style={{ background: 'var(--dark2)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <header
          className="flex items-center justify-between mb-3 pb-3"
          style={{ borderBottom: '1px solid var(--dark3)' }}
        >
          <h3 style={{ fontFamily: 'Georgia, serif', fontSize: 20, color: 'var(--white)' }}>
            Editar posición · {activo.ticker}
          </h3>
          <button
            onClick={onClose}
            aria-label="Cerrar"
            style={{ color: 'var(--gray)', background: 'transparent', border: 0 }}
          >
            <X size={22} />
          </button>
        </header>

        <label className="flex flex-col gap-1.5">
          <span style={{ fontSize: 14, color: 'var(--gray)' }}>
            Unidades poseídas ({activo.unidad || activo.ticker})
          </span>
          <input
            type="number"
            step="any"
            min="0"
            value={unidades}
            onChange={(e) => setUnidades(e.target.value)}
            className="w-full"
            inputMode="decimal"
          />
        </label>

        <div
          className="mt-3 px-3 py-2"
          style={{
            background: 'var(--dark)',
            border: '1px solid var(--dark3)',
            borderRadius: 'var(--radius)',
            fontSize: 14,
            color: 'var(--gray)',
          }}
        >
          Valor estimado:{' '}
          <strong style={{ color: 'var(--white)' }}>
            {new Intl.NumberFormat('es-MX', {
              style: 'currency',
              currency: 'MXN',
              maximumFractionDigits: 2,
            }).format(valorEstimado)}
          </strong>
        </div>

        <div className="flex flex-col-reverse md:flex-row md:justify-end gap-2 mt-4 pt-3"
             style={{ borderTop: '1px solid var(--dark3)' }}>
          <button className="kalvo-btn" onClick={onClose}>Cancelar</button>
          <button className="kalvo-btn kalvo-btn-primary" onClick={handleSave}>
            <Save size={16} />
            Guardar
          </button>
        </div>
      </div>
    </div>
  )
}

/* ══════════════════════════════════════════════════════════════
   ══ TODO V2 — Integración con Yahoo Finance                    ══
   ══                                                            ══
   ══ Reemplazar `precio` y `variacionDia` con datos en vivo:    ══
   ══   GET https://query1.finance.yahoo.com/v7/finance/quote    ══
   ══   ?symbols=BTC-MXN,^GSPC                                   ══
   ══ CETES requiere fuente alterna (Banxico SIE).               ══
   ══ Cachear 60s para no saturar.                               ══
   ══ Mantener `unidades` en localStorage como ahora.            ══
   ══════════════════════════════════════════════════════════════ */
