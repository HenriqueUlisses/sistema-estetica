# Estética Automotiva

Sistema de gestão completo para estéticas automotivas: CRM, agendamento com prevenção de sobreposição, orçamentos em PDF, fluxo de caixa, programa de fidelidade e check-in com mapa de avarias.

## Stack

| Camada | Tecnologia |
| --- | --- |
| Frontend | Next.js 15 (App Router) + React 19 + TypeScript + Tailwind + shadcn/ui |
| Estado/Data | TanStack Query v5 + Server Actions |
| Backend/DB | Supabase (PostgreSQL 16 + Auth + Storage + RLS) |
| Validação | Zod + React Hook Form |
| Calendário | FullCalendar (resource-timegrid) |
| PDF | @react-pdf/renderer |
| Testes | Vitest + Testing Library + Playwright |

## Quick start

```bash
# 1. Pré-requisitos
node -v   # >= 20
npm -v
npx supabase --version

# 2. Instalar
npm install
cp .env.example .env.local

# 3. Subir Supabase local
npx supabase start
npm run db:push
npm run db:types

# 4. Rodar dev server
npm run dev
```

## Estrutura

Ver [docs/ARVORE-DE-ARQUIVOS.md](./docs/ARVORE-DE-ARQUIVOS.md) e [docs/SCHEMA.md](./docs/SCHEMA.md).

## Scripts

| Comando | Ação |
| --- | --- |
| `npm run dev` | Dev server com Turbopack |
| `npm run build` / `start` | Build produção e serve |
| `npm run typecheck` | TypeScript strict |
| `npm run lint` / `format` | ESLint / Prettier |
| `npm test` / `test:e2e` | Vitest / Playwright |
| `npm run db:push` | Aplica migrations no Supabase |
| `npm run db:types` | Gera tipos TypeScript do schema |
