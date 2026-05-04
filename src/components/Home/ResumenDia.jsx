import { useEffect, useRef, useState } from 'react'
import {
  Sparkles,
  AlertCircle,
  KeyRound,
  RefreshCw,
  Loader2,
  Inbox,
  Clock,
} from 'lucide-react'

import { useLocalStorage } from '../../hooks/useLocalStorage.js'
import {
  hasApiKey,
  generarResumenDia,
  tieneDatosParaResumir,
  todayISO,
} from '../../services/claudeApi.js'

/* ══════════════════════════════════════════════════════════════
   ══ RESUMEN DEL DÍA — síntesis ejecutiva con Claude API        ══
   ══ - Auto-genera al abrir la app la primera vez del día        ══
   ══ - Cachea el resumen del día para no quemar API innecesario ══
   ══ - Estados UI: sin clave, sin datos, cargando, error, OK    ══
   ══════════════════════════════════════════════════════════════ */

const RESUMEN_KEY = 'kalvo_resumen_dia_v1'
const CASOS_KEY     = 'kalvo_casos_v1'
const PROYECTOS_KEY = 'kalvo_proyectos_v1'
const EVENTOS_KEY   = 'kalvo_eventos_v1'

export default function ResumenDia({ onOpenSettings }) {
  const [resumen, setResumen] = useLocalStorage(RESUMEN_KEY, null)
  const [casos]     = useLocalStorage(CASOS_KEY, [])
  const [proyectos] = useLocalStorage(PROYECTOS_KEY, [])
  const [eventos]   = useLocalStorage(EVENTOS_KEY, [])

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const inFlight = useRef(false)

  const apiOk = hasApiKey()
  const today = todayISO()
  const isFresh = resumen && resumen.date === today
  const tieneDatos = tieneDatosParaResumir({ casos, proyectos, eventos })

  /* ══ Disparar generación. inFlight evita dobles llamadas en strict-mode. ══ */
  const generate = async () => {
    if (inFlight.current) return
    if (!apiOk || !tieneDatos) return
    inFlight.current = true
    setLoading(true)
    setError(null)
    try {
      const { text } = await generarResumenDia({ casos, proyectos, eventos })
      setResumen({
        date: today,
        text,
        generatedAt: new Date().toISOString(),
        counts: {
          casos: casos.length,
          proyectos: proyectos.length,
          eventos: eventos.length,
        },
      })
    } catch (e) {
      const msg = e?.code === 'NO_API_KEY'
        ? 'Falta la clave Anthropic.'
        : (e?.message || 'No se pudo generar el resumen.')
      setError(msg)
    } finally {
      setLoading(false)
      inFlight.current = false
    }
  }

  /* ══ Auto-generación: una vez al día si hay clave + datos y no está fresco ══ */
  useEffect(() => {
    if (apiOk && tieneDatos && !isFresh && !loading && !error) {
      generate()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apiOk, tieneDatos, isFresh])

  /* ══ Render por estado ══ */

  if (!apiOk) {
    return (
      <Shell>
        <State
          icon={KeyRound}
          title="Conecta tu clave Anthropic"
          tone="warn"
          body="El Resumen del Día se genera con Claude (sonnet-4) usando tus casos, proyectos y eventos. Tu clave se guarda solo en este dispositivo."
          cta={{ label: 'Configurar clave', onClick: onOpenSettings }}
        />
      </Shell>
    )
  }

  if (!tieneDatos) {
    return (
      <Shell>
        <State
          icon={Inbox}
          title="Aún no hay nada para resumir"
          body="Crea al menos un caso, proyecto activo o evento del día. El asistente sintetizará en cuanto tenga material."
        />
      </Shell>
    )
  }

  if (loading) {
    return (
      <Shell>
        <div className="flex items-center gap-3" style={{ color: 'var(--gray)', fontSize: 15 }}>
          <Loader2 size={18} className="kalvo-spin" color="var(--gold)" />
          Sintetizando con Claude…
        </div>
        <Skeleton />
      </Shell>
    )
  }

  if (error) {
    return (
      <Shell>
        <State
          icon={AlertCircle}
          title="No se pudo generar el resumen"
          tone="danger"
          body={error}
          cta={{ label: 'Reintentar', onClick: generate, icon: RefreshCw }}
          ctaSecondary={{ label: 'Configurar clave', onClick: onOpenSettings }}
        />
      </Shell>
    )
  }

  if (isFresh) {
    return (
      <Shell
        actions={
          <button
            className="kalvo-btn"
            onClick={generate}
            aria-label="Regenerar resumen"
            style={{ padding: '6px 12px', fontSize: 14 }}
          >
            <RefreshCw size={14} />
            Regenerar
          </button>
        }
      >
        <p
          style={{
            fontSize: 16,
            color: 'var(--white)',
            lineHeight: 1.6,
            whiteSpace: 'pre-wrap',
            margin: 0,
          }}
        >
          {resumen.text}
        </p>
        <Footer generatedAt={resumen.generatedAt} counts={resumen.counts} />
      </Shell>
    )
  }

  /* Fallback: hay datos y clave pero aún no se ha generado (caso raro). */
  return (
    <Shell>
      <State
        icon={Sparkles}
        title="Listo para sintetizar"
        body="Pulsa Generar para obtener el resumen ejecutivo de hoy."
        cta={{ label: 'Generar resumen', onClick: generate, icon: Sparkles }}
      />
    </Shell>
  )
}

/* ══════════════════════════════════════════════════════════════
   ══ SUBCOMPONENTES                                             ══
   ══════════════════════════════════════════════════════════════ */

/* Tarjeta contenedora con encabezado fijo */
function Shell({ children, actions }) {
  return (
    <section className="kalvo-card kalvo-fade-up">
      <header className="flex items-center justify-between gap-3 mb-3">
        <div className="flex items-center gap-2 min-w-0">
          <Sparkles size={20} color="var(--gold)" />
          <h2
            style={{
              fontFamily: 'Georgia, serif',
              fontSize: 22,
              color: 'var(--white)',
              lineHeight: 1.2,
            }}
          >
            Resumen del Día
          </h2>
        </div>
        <div className="shrink-0 flex items-center gap-2">{actions}</div>
      </header>
      {children}
    </section>
  )
}

/* Estado genérico con ícono, título y CTAs opcionales */
function State({ icon: Icon, title, body, tone, cta, ctaSecondary }) {
  const palette = {
    warn:   { bg: 'rgba(201,168,76,0.10)', border: 'rgba(201,168,76,0.45)', accent: 'var(--gold)' },
    danger: { bg: 'rgba(107,30,46,0.18)',  border: 'rgba(107,30,46,0.55)',  accent: '#F4C7CD' },
    info:   { bg: 'transparent',           border: 'var(--dark3)',          accent: 'var(--muted)' },
  }
  const p = palette[tone] || palette.info

  return (
    <div
      className="flex flex-col md:flex-row md:items-center gap-3 p-3"
      style={{
        background: p.bg,
        border: '1px dashed ' + p.border,
        borderRadius: 'var(--radius)',
      }}
    >
      <Icon size={22} color={p.accent} className="shrink-0" />
      <div className="flex-1 min-w-0">
        <p style={{ margin: 0, fontSize: 16, color: 'var(--white)', fontWeight: 600 }}>{title}</p>
        {body && (
          <p style={{ margin: '4px 0 0 0', fontSize: 14, color: 'var(--gray)', lineHeight: 1.5 }}>
            {body}
          </p>
        )}
      </div>
      {(cta || ctaSecondary) && (
        <div className="flex flex-col-reverse md:flex-row gap-2 shrink-0">
          {ctaSecondary && (
            <button className="kalvo-btn" onClick={ctaSecondary.onClick}>
              {ctaSecondary.label}
            </button>
          )}
          {cta && (
            <button className="kalvo-btn kalvo-btn-primary" onClick={cta.onClick}>
              {cta.icon && <cta.icon size={16} />}
              {cta.label}
            </button>
          )}
        </div>
      )}
    </div>
  )
}

/* Footer con metadata: hora de generación + contadores */
function Footer({ generatedAt, counts }) {
  const hora = generatedAt
    ? new Date(generatedAt).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })
    : null
  return (
    <footer
      className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-3 pt-3"
      style={{ borderTop: '1px dashed var(--dark3)', fontSize: 13, color: 'var(--muted)' }}
    >
      {hora && (
        <span className="flex items-center gap-1">
          <Clock size={12} />
          Generado {hora}
        </span>
      )}
      {counts && (
        <span>
          {counts.casos} casos · {counts.proyectos} proyectos · {counts.eventos} eventos
        </span>
      )}
    </footer>
  )
}

/* Skeleton de líneas para el estado de carga */
function Skeleton() {
  return (
    <div className="mt-3 flex flex-col gap-2" aria-hidden="true">
      {[100, 95, 88, 70].map((w, i) => (
        <div
          key={i}
          style={{
            height: 12,
            width: w + '%',
            borderRadius: 6,
            background: 'linear-gradient(90deg, var(--dark3) 0%, #333 50%, var(--dark3) 100%)',
            backgroundSize: '200% 100%',
            animation: 'kalvoShimmer 1.4s ease-in-out infinite',
          }}
        />
      ))}
    </div>
  )
}
