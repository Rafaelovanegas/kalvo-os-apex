/* ══════════════════════════════════════════════════════════════
   ══ SERVICIO CLAUDE API — KALVO OS APEX                       ══
   ══ Modelo: claude-sonnet-4-20250514                          ══
   ══ Endpoint: POST https://api.anthropic.com/v1/messages       ══
   ══════════════════════════════════════════════════════════════ */

const API_KEY_STORAGE = 'kalvo_anthropic_api_key'
const MODEL = 'claude-sonnet-4-20250514'
const ENDPOINT = 'https://api.anthropic.com/v1/messages'
const ANTHROPIC_VERSION = '2023-06-01'

export function getApiKey() {
  /* Prioridad: variable de entorno (Vercel) → localStorage (runtime). */
  const fromEnv = import.meta.env?.VITE_ANTHROPIC_API_KEY
  if (fromEnv) return fromEnv
  try {
    return window.localStorage.getItem(API_KEY_STORAGE) || ''
  } catch {
    return ''
  }
}

export function setApiKey(key) {
  try {
    window.localStorage.setItem(API_KEY_STORAGE, key.trim())
  } catch {
    /* ignorar */
  }
}

export function hasApiKey() {
  return Boolean(getApiKey())
}

/* ══ Llamada genérica al endpoint Messages. ══ */
export async function callClaude({ system, messages, maxTokens = 600 }) {
  const apiKey = getApiKey()
  if (!apiKey) {
    const err = new Error('NO_API_KEY')
    err.code = 'NO_API_KEY'
    throw err
  }

  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': ANTHROPIC_VERSION,
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: maxTokens,
      system,
      messages,
    }),
  })

  if (!res.ok) {
    const text = await res.text().catch(() => '')
    /* Mensajes de error legibles para los códigos más comunes */
    let label = `HTTP ${res.status}`
    if (res.status === 401 || res.status === 403) label = 'Clave inválida o sin permisos'
    else if (res.status === 429) label = 'Límite de uso alcanzado — reintentar en unos minutos'
    else if (res.status >= 500) label = 'Error del servidor de Anthropic'
    const err = new Error(`${label}${text ? ': ' + text.slice(0, 160) : ''}`)
    err.code = `CLAUDE_HTTP_${res.status}`
    throw err
  }

  const data = await res.json()
  const content = Array.isArray(data?.content) ? data.content : []
  return content.map((b) => b?.text || '').join('').trim()
}

/* ══════════════════════════════════════════════════════════════
   ══ RESUMEN DEL DÍA — system prompt y armado de contexto       ══
   ══════════════════════════════════════════════════════════════ */

const SYSTEM_RESUMEN_DIA = `Eres el asistente ejecutivo personal de Rafael Vanegas Campa, abogado penalista mexicano con despacho en Guadalajara y Colima. Cada mañana recibes un JSON con sus casos legales activos, proyectos tecnológicos en curso y eventos del día. Tu tarea es generar un resumen ejecutivo en español, máximo 5 líneas, con tono profesional y directo. Destaca primero las urgencias (audiencias en menos de 7 días, proyectos con fecha límite próxima), luego el resto. No uses listas largas. No uses emojis. Sé preciso.`

function daysUntil(dateStr) {
  if (!dateStr) return null
  const target = new Date(dateStr + 'T00:00:00')
  if (Number.isNaN(target.getTime())) return null
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return Math.round((target - today) / 86400000)
}

function todayISO() {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  return d.toISOString().slice(0, 10)
}

/* ══ Construye el JSON que se envía como mensaje user ══ */
export function buildResumenContext({ casos = [], proyectos = [], eventos = [] }) {
  const today = todayISO()
  const fechaLegible = new Date().toLocaleDateString('es-MX', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  })

  /* Solo casos no resueltos. Marcar urgencia si audiencia ≤7 días. */
  const casosCtx = casos
    .filter((c) => c.estatus !== 'Resuelto')
    .map((c) => {
      const dias = daysUntil(c.proximaAudiencia)
      return {
        nombre: c.nombre,
        expediente: c.numeroExpediente,
        estatus: c.estatus,
        ciudad: c.ciudad,
        tipoDelito: c.tipoDelito || null,
        juzgado: c.juzgado || null,
        proximaAudiencia: c.proximaAudiencia || null,
        diasParaAudiencia: dias,
        urgente: dias !== null && dias >= 0 && dias <= 7,
      }
    })

  /* Proyectos activos en desarrollo o en pruebas. */
  const proyectosCtx = proyectos
    .filter((p) => p.estado === 'En desarrollo' || p.estado === 'En pruebas' || p.estado === 'Por iniciar')
    .map((p) => ({
      nombre: p.nombre,
      estado: p.estado,
      stack: p.stack || null,
      url: p.url || null,
    }))

  /* Eventos del día actual (Fase 5 los poblará; aquí filtramos por fecha). */
  const eventosHoy = eventos
    .filter((e) => e.fecha === today)
    .map((e) => ({
      hora: e.hora || null,
      titulo: e.titulo,
      tipo: e.tipo,
      ciudad: e.ciudad || null,
    }))

  return {
    fecha: fechaLegible,
    fechaISO: today,
    perfil: {
      nombre: 'Rafael Vanegas Campa',
      rol: 'Abogado penalista · Empresario · Desarrollador IA',
      despachos: ['Guadalajara', 'Colima'],
    },
    casosActivos: casosCtx,
    proyectosActivos: proyectosCtx,
    eventosHoy,
  }
}

/* ══ Llamada de alto nivel — invocada por ResumenDia ══ */
export async function generarResumenDia({ casos, proyectos, eventos }) {
  const context = buildResumenContext({ casos, proyectos, eventos })

  const userMessage = [
    'Estos son mis datos para generar el resumen ejecutivo de hoy.',
    'Responde en español, máximo 5 líneas, sin listas largas ni emojis.',
    'JSON de contexto:',
    '```json',
    JSON.stringify(context, null, 2),
    '```',
  ].join('\n')

  const text = await callClaude({
    system: SYSTEM_RESUMEN_DIA,
    messages: [{ role: 'user', content: userMessage }],
    maxTokens: 400,
  })

  return { text, context }
}

/* ══ Util pública para detectar si hay datos suficientes para resumir ══ */
export function tieneDatosParaResumir({ casos = [], proyectos = [], eventos = [] }) {
  const ctx = buildResumenContext({ casos, proyectos, eventos })
  return (
    ctx.casosActivos.length > 0 ||
    ctx.proyectosActivos.length > 0 ||
    ctx.eventosHoy.length > 0
  )
}

export { todayISO }
