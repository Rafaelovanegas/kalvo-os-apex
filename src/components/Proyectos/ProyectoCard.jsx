import { useState } from 'react'
import {
  Pencil,
  ExternalLink,
  GripVertical,
  Move,
  Layers3,
} from 'lucide-react'

/* ══════════════════════════════════════════════════════════════
   ══ PROYECTO CARD — tarjeta de un build dentro de su columna   ══
   ══ Drag nativo HTML5 en desktop · botón Mover en móvil        ══
   ══════════════════════════════════════════════════════════════ */

export default function ProyectoCard({
  proyecto,
  columnas,
  onEdit,
  onMove,
  onDragStart,
  onDragEnd,
}) {
  const [moveOpen, setMoveOpen] = useState(false)

  const handleDragStart = (e) => {
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('text/plain', proyecto.id)
    onDragStart?.(proyecto.id)
  }

  return (
    <article
      draggable
      onDragStart={handleDragStart}
      onDragEnd={onDragEnd}
      className="kalvo-fade-up"
      style={{
        background: 'var(--dark)',
        border: '1px solid var(--dark3)',
        borderRadius: 'var(--radius)',
        padding: 12,
        cursor: 'grab',
        userSelect: 'none',
      }}
    >
      <header className="flex items-start gap-2 mb-2">
        <GripVertical
          size={16}
          color="var(--muted)"
          className="hidden md:block shrink-0"
          style={{ marginTop: 3 }}
          aria-hidden="true"
        />
        <h4
          style={{
            fontFamily: 'Georgia, serif',
            fontSize: 17,
            color: 'var(--white)',
            lineHeight: 1.3,
            flex: 1,
            wordBreak: 'break-word',
          }}
        >
          {proyecto.nombre || 'Sin nombre'}
        </h4>
        <button
          onClick={() => onEdit(proyecto)}
          aria-label="Editar proyecto"
          className="p-1.5 shrink-0"
          style={{
            color: 'var(--gold)',
            background: 'transparent',
            border: '1px solid var(--dark3)',
            borderRadius: 8,
          }}
        >
          <Pencil size={14} />
        </button>
      </header>

      {proyecto.descripcion && (
        <p
          style={{
            fontSize: 14,
            color: 'var(--gray)',
            margin: '0 0 10px 0',
            lineHeight: 1.45,
            whiteSpace: 'pre-wrap',
          }}
        >
          {proyecto.descripcion}
        </p>
      )}

      {proyecto.stack && (
        <div className="flex items-start gap-2 mb-2" style={{ fontSize: 13, color: 'var(--gray)' }}>
          <Layers3 size={14} style={{ marginTop: 3, color: 'var(--muted)' }} />
          <span>{proyecto.stack}</span>
        </div>
      )}

      <div className="flex items-center gap-2 flex-wrap">
        {proyecto.url ? (
          <a
            href={proyecto.url}
            target="_blank"
            rel="noopener noreferrer"
            className="kalvo-chip"
            style={{ color: 'var(--gold)', borderColor: 'rgba(201,168,76,0.45)' }}
          >
            <ExternalLink size={12} />
            Abrir en Vercel
          </a>
        ) : (
          <span
            className="kalvo-chip"
            style={{ color: 'var(--muted)', borderStyle: 'dashed' }}
          >
            Sin URL
          </span>
        )}

        {/* Botón Mover — visible solo en móvil, abre menú de columnas */}
        <div className="md:hidden ml-auto relative">
          <button
            onClick={() => setMoveOpen((v) => !v)}
            className="kalvo-chip"
            style={{ color: 'var(--white)', borderColor: 'var(--dark3)' }}
          >
            <Move size={12} />
            Mover
          </button>
          {moveOpen && (
            <div
              role="menu"
              className="absolute right-0 mt-2 flex flex-col"
              style={{
                background: 'var(--dark2)',
                border: '1px solid var(--dark3)',
                borderRadius: 'var(--radius)',
                padding: 6,
                minWidth: 180,
                zIndex: 50,
                boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
              }}
            >
              {columnas
                .filter((c) => c !== proyecto.estado)
                .map((c) => (
                  <button
                    key={c}
                    onClick={() => { onMove(proyecto.id, c); setMoveOpen(false) }}
                    className="text-left px-3 py-2"
                    style={{
                      fontSize: 14,
                      color: 'var(--white)',
                      borderRadius: 8,
                      background: 'transparent',
                      border: 0,
                    }}
                  >
                    {c}
                  </button>
                ))}
            </div>
          )}
        </div>
      </div>
    </article>
  )
}
