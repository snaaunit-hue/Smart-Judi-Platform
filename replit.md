# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Auth**: Custom HMAC token (bcryptjs for password hashing)

## Structure

```text
artifacts-monorepo/
├── artifacts/
│   ├── api-server/         # Express API server
│   └── smartjudi/          # SmartJudi Platform - React+Vite frontend (RTL Arabic)
├── lib/
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
├── scripts/                # Utility scripts
├── pnpm-workspace.yaml
├── tsconfig.base.json
├── tsconfig.json
└── package.json
```

## SmartJudi Platform

**منصة القضاء الذكية** — A comprehensive judicial and Sharia management platform for Yemen.

### Features
- Role-based access: Lawyer, Sharia Secretary, Trainee, Citizen
- Case archive with parties, hearings, and accounting
- Inheritance calculator (Islamic jurisprudence)
- Smart contract templates (marriage, divorce, partnership, endowment)
- AI legal assistant (RAG-style)
- Legal library (hierarchical law/article browsing)
- Real estate records
- Training materials hub
- Public lawyer/notary directory
- Full RTL Arabic UI with Hijri date support

### Demo Accounts (password: demo123)
- Lawyer: `lawyer@smartjudi.ye`
- Sharia Secretary: `secretary@smartjudi.ye`
- Trainee: `trainee@smartjudi.ye`
- Citizen: `citizen@smartjudi.ye`

## Database Schema Tables
- `users` - User accounts with roles
- `governorates` / `districts` - Yemen geography
- `cases` - Legal cases
- `parties` - Case parties (plaintiff/defendant)
- `hearings` - Case hearing schedule
- `law_categories` / `laws` / `chapters` / `sections` / `articles` - Legal library
- `contract_templates` / `contracts` - Smart contracts
- `accounting` - Financial records per case
- `ai_logs` - AI query history
- `real_estate` - Real estate property records
- `training_materials` - Training content

## API Routes

- `POST /api/auth/register` - Register user
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Current user
- `GET /api/cases` - List cases
- `POST /api/cases` - Create case
- `GET /api/cases/:id` - Case detail with parties/hearings
- `POST /api/cases/:id/parties` - Add party
- `POST /api/cases/:id/hearings` - Add hearing
- `POST /api/inheritance/calculate` - Calculate inheritance
- `GET /api/laws` - Browse laws
- `GET /api/laws/articles/search` - Search articles
- `GET /api/contracts/templates` - Contract templates
- `POST /api/contracts` - Create contract
- `POST /api/ai/query` - AI legal assistant
- `GET /api/training/materials` - Training materials
- `GET /api/governorates` - Yemen governorates
- `GET /api/lawyers/directory` - Lawyer directory
- `GET /api/dashboard/stats` - Dashboard statistics

## TypeScript & Composite Projects

Every package extends `tsconfig.base.json` which sets `composite: true`. The root `tsconfig.json` lists all packages as project references.

- **Always typecheck from the root** — run `pnpm run typecheck`
- **`emitDeclarationOnly`** — we only emit `.d.ts` files during typecheck
- **Project references** — when package A depends on package B, A's `tsconfig.json` must list B in `references`

## Root Scripts

- `pnpm run build` — runs `typecheck` first, then recursively runs `build` in all packages
- `pnpm run typecheck` — runs `tsc --build --emitDeclarationOnly` using project references

## Package Commands

- `pnpm --filter @workspace/db run push` — Push DB schema changes
- `pnpm --filter @workspace/api-spec run codegen` — Regenerate API client from OpenAPI spec
- `pnpm --filter @workspace/api-server run dev` — Run API server dev mode
- `pnpm --filter @workspace/smartjudi run dev` — Run frontend dev server
