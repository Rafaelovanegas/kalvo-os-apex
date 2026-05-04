import { TrendingUp, TrendingDown, Pencil } from 'lucide-react'

/* ══════════════════════════════════════════════════════════════
   ══ ACTIVO CARD — fila de un activo en el dashboard            ══
   ══════════════════════════════════════════════════════════════ */

/* Formato moneda MXN sin decimales para grandes cifras */
function fmtMoney(value, currency = 'MXN', digits = 2) {
  if (value === null || value === undefined || Number.isNaN(value)) return '—'
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency,
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value)
}

function fmtUnits(value) {
  if (value === null || value === undefined) return '0'
  return new Intl.NumberFormat('es-MX', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 6,
  }).format(value)
}

export default function ActivoCard({ activo, onEdit }) {
  const valor = activo.precio * activo.unidades
  const isUp = activo.variacionDia >= 0
  const Trend = isUp ? TrendingUp : TrendingDown
  const trendColor = isUp ? '#10B981' : '#F4858B'

  return (
    <article
      className="kalvo-card kalvo-fade-up"
      style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
    >
      <header className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="flex items-center justify-center shrink-0"
            style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              background: 'var(--dark)',
              border: '1px solid var(--dark3)',
              fontFamily: 'Georgia, serif',
              fontSize: 16,
              fontWeight: 700,
              color: 'var(--gold)',
              letterSpacing: 0.5,
            }}
          >
            {activo.ticker}
          </div>
          <div className="min-w-0">
            <h3
              style={{
                fontFamily: 'Georgia, serif',
                fontSize: 18,
                color: 'var(--white)',
                lineHeight: 1.2,
              }}
            >
              {activo.nombre}
            </h3>
            <span
              className="kalvo-chip"
              style={{
                marginTop: 6,
                padding: '2px 8px',
                fontSize: 11,
                color: 'var(--gray)',
                borderColor: 'var(--dark3)',
              }}
            >
              {activo.categoria}
            </span>
          </div>
        </div>

        <button
          onClick={() => onEdit(activo)}
          aria-label="Editar posición"
          className="p-2 shrink-0"
          style={{
            color: 'var(--gold)',
            background: 'transparent',
            border: '1px solid var(--dark3)',
            borderRadius: 'var(--radius)',
          }}
        >
          <Pencil size={16} />
        </button>
      </header>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        <Cell
          label="Precio actual"
          value={fmtMoney(activo.precio, activo.moneda, activo.precio < 1000 ? 2 : 0)}
        />
        <Cell
          label="Variación día"
          value={
            <span style={{ color: trendColor, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <Trend size={14} />
              {isUp ? '+' : ''}{activo.variacionDia.toFixed(2)}%
            </span>
          }
        />
        <Cell
          label="Posición"
          value={`${fmtUnits(activo.unidades)} ${activo.unidad || activo.ticker}`}
        />
        <Cell
          label="Valor de posición"
          value={fmtMoney(valor, activo.moneda, 2)}
          emphasis
          full
        />
      </div>
    </article>
  )
}

function Cell({ label, value, emphasis = false, full = false }) {
  return (
    <div
      className={full ? 'col-span-2 md:col-span-3' : ''}
      style={{
        background: 'var(--dark)',
        border: '1px solid var(--dark3)',
        borderRadius: 'var(--radius)',
        padding: '10px 12px',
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
          fontSize: emphasis ? 22 : 16,
          color: 'var(--white)',
          fontFamily: emphasis ? 'Georgia, serif' : 'inherit',
          fontWeight: emphasis ? 700 : 600,
          marginTop: 4,
          wordBreak: 'break-word',
        }}
      >
        {value}
      </div>
    </div>
  )
}
