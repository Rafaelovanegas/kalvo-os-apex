# KALVO OS APEX

Panel de control personal e inteligente · NEURALEXIA Ecosistema Digital
© 2025 Rafael Vanegas Campa · Derechos Reservados

---

## Stack

- React 18 + Vite
- Tailwind CSS + variables CSS NEURALEXIA
- Lucide React (íconos)
- localStorage (persistencia MVP)
- Claude API (`claude-sonnet-4-20250514`) para Resumen del Día (Fase 4)
- PWA: `manifest.json` + service worker `sw.js`

## Comandos

```bash
npm install
npm run dev          # http://localhost:5173
npm run build
npm run preview
```

## Variables de entorno

Copia `.env.example` a `.env.local`:

```
VITE_ANTHROPIC_API_KEY=sk-ant-...
```

> La clave también puede capturarse en runtime desde `Configuración`
> (modal de la app). Se guarda en `localStorage` del dispositivo.

## Despliegue en Vercel

1. Subir el repo `Rafaelovanegas/kalvo-os-apex` a GitHub.
2. En Vercel: **Import Project** → seleccionar el repo.
3. Framework preset: **Vite**.
4. Build command: `npm run build` · Output: `dist`.
5. **Environment Variables** → agregar `VITE_ANTHROPIC_API_KEY`.
6. Deploy.

## Estado de fases

- [x] Fase 1 — Estructura base + ícono + PWA
- [x] Fase 2 — Módulo CASOS (CRUD + filtros + alerta)
- [x] Fase 3 — Módulo PROYECTOS (Kanban)
- [x] Fase 4 — RESUMEN DEL DÍA con Claude API
- [x] Fase 5 — Módulo AGENDA (vista semanal)
- [x] Fase 6 — Módulo INVERSIONES (mock)
