# Naeb Promotion Agent

A promotion-readiness assistant for HR teams, by NaebAI.

It checks each employee against the company's own promotion rubric, cites evidence for every score, and recommends **Ready**, **Ready in 6 months** or **Not yet**. A manager or HR committee always makes the final decision.

## Status

Phase 0. The app skeleton runs; Supabase and auth come next.

- Build plan (8 phases, 30 prompts): [docs/BUILD_PLAN.md](docs/BUILD_PLAN.md)
- Checkpoints after each prompt: [docs/CHECKPOINTS.md](docs/CHECKPOINTS.md)
- Next step: Prompt 0.2 in the build plan

## Planned stack

Next.js (TypeScript) · Supabase (Postgres, Auth, Storage, RLS) · Claude API · Tailwind · Arabic and English

## Run it locally

```bash
npm install
cp .env.example .env.local   # fill in keys (not needed yet)
npm run dev                  # http://localhost:3000
```

Other scripts: `npm run lint`, `npm run typecheck`, `npm run build`.
