import NeuralexiaLogo from './NeuralexiaLogo.jsx'

/* ══ HEADER STICKY — firma NEURALEXIA + nombre de app ══
   Cumple con CLAUDE.md: logo D1 22x28, "NEURALEXIA" Georgia Bold 15 #C9A84C ls3,
   subtag "Ecosistema Digital" Arial 9 #666666 uppercase, separador 1px #2A2A2A,
   nombre app #EEEEEE 15 bold. */
export default function Header() {
  return (
    <header
      className="sticky top-0 flex items-center gap-4 px-4 md:px-6 py-3"
      style={{
        zIndex: 100,
        background: 'var(--dark)',
        borderBottom: '2px solid var(--gold)',
      }}
    >
      <NeuralexiaLogo width={22} height={28} />
      <div className="flex flex-col leading-tight">
        <span
          style={{
            fontFamily: 'Georgia, serif',
            fontWeight: 700,
            fontSize: 15,
            color: 'var(--gold)',
            letterSpacing: 3,
          }}
        >
          NEURALEXIA
        </span>
        <span
          style={{
            fontFamily: 'Arial, sans-serif',
            fontSize: 9,
            color: 'var(--muted)',
            textTransform: 'uppercase',
            letterSpacing: 1.4,
          }}
        >
          Ecosistema Digital
        </span>
      </div>
      <div className="kalvo-divider" />
      <span
        style={{
          color: 'var(--white)',
          fontSize: 15,
          fontWeight: 700,
          letterSpacing: 0.6,
        }}
      >
        KALVO OS APEX
      </span>
    </header>
  )
}
