# Sistema Estética Automotiva

Sistema Full Stack de gestão para estéticas automotivas — agendamento inteligente com prevenção de sobreposição, CRM com histórico por veículo, orçamentos em PDF, fluxo de caixa, programa de fidelidade e check-in com mapa de avarias.

> Projeto monorepo simples: a aplicação fica em [estetica-automotiva/](estetica-automotiva/).

---

## Stack

| Camada       | Tecnologia                                                                 |
| ------------ | -------------------------------------------------------------------------- |
| Frontend     | Next.js 15 (App Router) + React 19 + TypeScript 5 + Tailwind + shadcn/ui   |
| Estado/Data  | TanStack Query v5 + Server Actions                                         |
| Backend/DB   | Supabase (PostgreSQL 15 + Auth + Storage + RLS + Edge Functions)           |
| Validação    | Zod + React Hook Form                                                      |
| Calendário   | FullCalendar (resource-timegrid)                                           |
| PDF          | `@react-pdf/renderer`                                                      |
| Testes       | Vitest + Testing Library + Playwright                                      |
| Qualidade    | ESLint + Prettier + Husky + lint-staged + Commitlint                       |

---

## Pré-requisitos

1. **Node.js 20+** (recomendo via [nvm](https://github.com/nvm-sh/nvm))
   ```bash
   nvm install 20 && nvm use 20
   node -v
   ```
2. **Docker Desktop** rodando antes de iniciar o Supabase local.
3. **Supabase CLI** — em macOS use Homebrew (o pacote npm não publica binário para `darwin-arm64`):
   ```bash
   brew install supabase/tap/supabase
   supabase --version    # >= 2.100
   ```
4. **Git**.

---

## Setup do ambiente

```bash
# 1. Clonar
git clone <repo-url> sistema-estetica
cd sistema-estetica/estetica-automotiva

# 2. Instalar dependências (≈ 600 MB — Playwright + react-pdf são grandes)
npm install

# 3. Copiar variáveis de ambiente
cp .env.example .env.local

# 4. Subir Supabase local (Docker precisa estar aberto)
supabase start
# Primeira execução baixa imagens (~5 min). No fim imprime URLs e chaves.

# 5. Atualizar .env.local com os valores impressos por `supabase status`:
#    NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
#    NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon key>
#    SUPABASE_SERVICE_ROLE_KEY=<service_role key>

# 6. Gerar tipos TypeScript a partir do schema vivo
npm run db:types

# 7. Rodar a aplicação
npm run dev   # http://localhost:3000
```

### Endpoints locais

| Serviço         | URL                            |
| --------------- | ------------------------------ |
| App Next.js     | http://localhost:3000          |
| Supabase API    | http://127.0.0.1:54321         |
| Supabase Studio | http://127.0.0.1:54323         |
| Inbucket (mail) | http://127.0.0.1:54324         |

---

## Migrations e tipos

```bash
supabase db reset       # zera e reaplica tudo (dev)
supabase migration up   # aplica novas migrations
npm run db:types        # regenera src/types/database.ts
```

> Sempre que alterar uma migration: `supabase db reset` + `npm run db:types`.

---

## Scripts

| Comando                | Ação                                       |
| ---------------------- | ------------------------------------------ |
| `npm run dev`          | Dev server (Turbopack)                     |
| `npm run build`        | Build produção                             |
| `npm run start`        | Serve build produção                       |
| `npm run typecheck`    | TypeScript strict                          |
| `npm run lint`         | ESLint                                     |
| `npm run format`       | Prettier write                             |
| `npm test`             | Vitest (unit)                              |
| `npm run test:e2e`     | Playwright                                 |
| `npm run db:push`      | Aplica migrations remotas                  |
| `npm run db:reset`     | Reseta DB local                            |
| `npm run db:types`     | Gera `src/types/database.ts`               |

---

## Estrutura

```
sistema-estetica/
├── README.md
└── estetica-automotiva/
    ├── docs/
    │   ├── ARVORE-DE-ARQUIVOS.md
    │   └── SCHEMA.md
    ├── src/
    │   ├── app/                # App Router (auth, app)
    │   ├── components/         # UI + layout
    │   ├── features/           # domínios (agendamentos, fidelidade, ...)
    │   ├── lib/                # supabase, format, validators, auth
    │   └── types/database.ts   # tipos gerados
    └── supabase/
        ├── config.toml         # major_version = 15
        ├── migrations/
        └── seed.sql
```

Detalhes em [estetica-automotiva/docs/ARVORE-DE-ARQUIVOS.md](estetica-automotiva/docs/ARVORE-DE-ARQUIVOS.md) e [estetica-automotiva/docs/SCHEMA.md](estetica-automotiva/docs/SCHEMA.md).

---

## Decisões técnicas

- **Multi-tenant via RLS**: toda tabela de negócio tem `tenant_id` + política usando `current_tenant_id()` resolvida via `tenant_users`.
- **Anti-overlap de agendamentos**: coluna `fim` populada por trigger `BEFORE INSERT/UPDATE` + `EXCLUDE USING GIST (tstzrange(inicio, fim, '[)') WITH &&)` por box e por funcionário.
- **Tipos do Supabase**: `supabase gen types typescript --local`. Compatibilidade requer `@supabase/ssr >= 0.6` com `@supabase/supabase-js >= 2.106`.
- **Lógica pura de domínio** isolada em `features/*` com cobertura unitária (`findConflict`, `calcularFidelidade`).

---

## Troubleshooting

| Sintoma                                       | Causa provável                              | Solução                                                  |
| --------------------------------------------- | ------------------------------------------- | -------------------------------------------------------- |
| `supabase start` falha com `major_version`    | versão inválida em `config.toml`            | usar `major_version = 15`                                |
| `from('tabela')` retorna `never` no TS        | `@supabase/ssr` desatualizado               | `npm i @supabase/ssr@latest @supabase/supabase-js@latest`|
| `generation expression is not immutable`      | `tstzrange()` em coluna gerada              | usar coluna normal + trigger                             |
| Imagens do Docker travadas                    | Docker Desktop não está aberto              | abrir Docker e rodar `supabase start` novamente          |
