import NeuralexiaLogo from './NeuralexiaLogo.jsx'

/* ══ FOOTER — firma NEURALEXIA + copyright ══
   Cumple con CLAUDE.md: borde superior 1px #2A2A2A, logo D1 16x20, NEURALEXIA 11 bold #C9A84C,
   nombre app 11 #666, copyright 10 #444. */
export default function Footer() {
  return (
    <footer
      className="px-4 md:px-6 py-3 mt-8 flex flex-col md:flex-row gap-2 md:items-center md:justify-between"
      style={{
        borderTop: '1px solid var(--dark3)',
        background: 'var(--dark)',
      }}
    >
      <div className="flex items-center gap-2">
        <NeuralexiaLogo width={16} height={20} />
        <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--gold)', letterSpacing: 1.4 }}>
          NEURALEXIA
        </span>
        <span style={{ fontSize: 11, color: 'var(--muted)' }}> · KALVO OS APEX</span>
      </div>
      <div style={{ fontSize: 10, color: '#444444' }}>
        © 2025 Rafael Vanegas Campa · Derechos Reservados
      </div>
    </footer>
  )
}
