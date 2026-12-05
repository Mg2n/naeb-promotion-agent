# Naeb Promotion Agent

A promotion-readiness assistant for HR teams, by NaebAI.

It checks each employee against the company's own promotion rubric, cites evidence for every score, and recommends **Ready**, **Ready in 6 months** or **Not yet**. A manager or HR committee always makes the final decision.

## Status

Phase 0. App skeleton, Supabase connection and HR login are in place.

- Build plan (8 phases, 30 prompts): [docs/BUILD_PLAN.md](docs/BUILD_PLAN.md)
- Checkpoints after each prompt: [docs/CHECKPOINTS.md](docs/CHECKPOINTS.md)
- Next step: finish Prompt 0.2 (apply the migration to the Naeb Supabase project), then Prompt 0.3

## Planned stack

Next.js (TypeScript) · Supabase (Postgres, Auth, Storage, RLS) · Claude API · Tailwind · Arabic and English

## Run it locally

```bash
npm install
cp .env.example .env.local   # fill in the Supabase URL and anon key
npm run dev                  # http://localhost:3000
```

Other scripts: `npm run lint`, `npm run typecheck`, `npm run build`.

## Database

Migrations live in `supabase/migrations/`. Apply them in order in the Supabase SQL editor (or with `supabase db push`).

There is no sign-up page. To add an HR user for testing:

1. Supabase dashboard > Authentication > Users > Add user (email + password, auto-confirm).
2. In the SQL editor, link the user to an organization:

```sql
with org as (insert into organizations (name) values ('Demo Company') returning id)
insert into profiles (id, organization_id, full_name, role)
select u.id, org.id, 'Demo HR Admin', 'hr_admin'
from auth.users u, org
where u.email = 'hr@example.com';
```
