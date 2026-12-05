# Checkpoints

One entry per build-plan prompt, newest first. Claude Code adds an entry after every prompt (see `CLAUDE.md`). To go back to any checkpoint: `git checkout checkpoint-X.Y`.

## Template

```markdown
## Prompt X.Y: <title>

- **Date:** YYYY-MM-DD
- **Status:** Done | Partial
- **Commit / tag:** <short hash> / checkpoint-X.Y

**What was built**
- ...

**Files added or changed**
- `path/to/file`: what it does

**How to test it**
1. ...

**Checks run**
- Lint: pass/fail · Type check: pass/fail · Tests: x passed, y failed · `npm run dev`: starts / fails

**Decisions made**
- Anything chosen that later prompts should follow (library, table name, pattern).

**Known issues / to do**
- ...

**Fixes after review**
- (added later if the user asks for fixes on this prompt)

**Next:** Prompt X.Y: <title>
```

---

<!-- New entries go below this line, newest first. -->

## Prompt 0.2: Connect Supabase and auth

- **Date:** 2026-12-05
- **Status:** Partial (code done and tested locally; not yet run against a real Supabase project)
- **Commit / tag:** see tag / checkpoint-0.2

**What was built**
- Supabase connection with `@supabase/ssr` (server-side clients only; keys are never sent to the browser).
- Email and password login page at `/login`, a sign-out button, and a placeholder dashboard at `/dashboard` (in `app/(dashboard)`).
- `middleware.ts` refreshes the session on every request and sends signed-out users to `/login?next=...`. It is deny-by-default: only `/` and `/login` are public, so every page in `app/(dashboard)` (and any new page) needs a login. Signed-in users who open `/login` go to `/dashboard`.
- The dashboard layout checks the user again and shows their organization name, name and role. If the user has no profile row, it shows a "not linked to an organization" message instead of the page.
- Migration creating `organizations` and `profiles`, with Row Level Security so users only see their own organization.
- All new text is in English and Arabic.

**Files added or changed**
- `lib/supabase/env.ts`: reads `SUPABASE_URL` / `SUPABASE_ANON_KEY`, with a clear error if missing.
- `lib/supabase/server.ts`: `createClient()` for server components and server actions (acts as the user, so RLS applies).
- `lib/supabase/middleware.ts`: `updateSession()`, the public path list, `LOGIN_PATH`, `HOME_AFTER_LOGIN`.
- `lib/supabase/types.ts`: `UserRole`, `Organization`, `Profile`.
- `middleware.ts`: runs `updateSession` on every route except static files.
- `app/login/page.tsx`, `app/login/LoginForm.tsx`, `app/login/actions.ts`: login form and the `login` / `logout` server actions. The `next` redirect only accepts same-site paths.
- `app/(dashboard)/layout.tsx`, `app/(dashboard)/dashboard/page.tsx`: protected layout and placeholder dashboard.
- `components/LogoutButton.tsx`. `app/page.tsx`: adds an "HR sign in" link.
- `supabase/migrations/20261205120000_organizations_and_profiles.sql`: `user_role` enum, `organizations`, `profiles`, `current_organization_id()` helper, RLS policies.
- `messages/en.json`, `messages/ar.json`: `Login` and `Dashboard` text. `README.md`: database setup and how to add a test HR user. `.env.example`: note on publishable keys.

**How to test it**
1. Create a Supabase project for Naeb. Put its URL and anon (or publishable) key in `.env.local`.
2. Run `supabase/migrations/20261205120000_organizations_and_profiles.sql` in the Supabase SQL editor.
3. Add a user (Authentication > Users > Add user, auto-confirm), then link it with the SQL in `README.md` > Database.
4. `npm run dev`, open http://localhost:3000/dashboard: you are sent to `/login`.
5. Sign in: you land on `/dashboard` with your organization name and role in the header. Try a wrong password: you see an error.
6. Click Sign out: you are back on `/login`, and `/dashboard` redirects again.

**Checks run**
- Lint: pass · Type check: pass · `npm run build`: pass · `npm run dev`: starts.
- Routes (with placeholder env values): `/` 200, `/login` 200, `/dashboard` 307 to `/login?next=%2Fdashboard`, unknown pages also 307 to login; `/login` in Arabic renders `dir="rtl"`.
- Migration and RLS tested in PGlite (Postgres 17 in WebAssembly) with a stand-in `auth` schema: migration applies; org A user sees 1 org and 2 profiles, org B user sees 1 and 1; a user can change their own `full_name` but not their `role`; nobody can edit another user's row or insert organizations; a user with no profile sees nothing; `anon` is denied. This test script is not in the repo yet (Prompt 5.3 adds proper RLS tests).
- Not run: real login against Supabase, migration on a real Supabase project.

**Decisions made**
- Env var names stay as in `.env.example` (no `NEXT_PUBLIC_` prefix). All Supabase calls run on the server. If a later prompt needs a browser client, add `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
- Use `supabase.auth.getClaims()` (verifies the JWT) on the server, never `getSession()`.
- Routes are protected by default; add a path to `PUBLIC_PATHS` in `lib/supabase/middleware.ts` only when it must be public (e.g. the employee self-submission link in 2.4).
- No public sign-up. Profiles are created by NaebAI staff or hr_admin, never by the user, so nobody can choose their own organization or role.
- RLS pattern for every later table: `organization_id = (select public.current_organization_id())`.
- For now, signed-in users can only update `profiles.full_name`. All other writes to these two tables use the service role until hr_admin screens exist.

**Known issues / to do**
- No Supabase project for Naeb exists yet, so the migration has not been applied and login has not been tested end to end. The four existing projects in the account are for other apps and were not touched.
- The middleware throws if `SUPABASE_URL` / `SUPABASE_ANON_KEY` are missing, so `npm run dev` needs `.env.local` filled in from now on.
- No password reset or invite flow yet (onboarding in 7.1 covers invites).
- PostCSS audit warning from 0.1 still open.

**Fixes after review**
- 

**Next:** Finish 0.2 (create the project, apply the migration, test login), then Prompt 0.3: Expand CLAUDE.md

## Prompt 0.1: Scaffold the app

- **Date:** 2026-12-05
- **Status:** Done
- **Commit / tag:** see tag / checkpoint-0.1

**What was built**
- Next.js 15.5 app (App Router, TypeScript, Tailwind v4, ESLint, Turbopack) scaffolded with `create-next-app@15` at the repo root.
- Arabic and English with `next-intl` v4. The language is stored in a `NEXT_LOCALE` cookie (falls back to the browser's Accept-Language, then English). `<html>` gets `lang` and `dir="rtl"` for Arabic.
- Placeholder home page in both languages with a language switcher.
- Empty folders for later prompts: `lib/supabase`, `lib/ai`, `lib/rubric`, `lib/scoring`, `supabase/migrations`, `tests` (each holds a `.gitkeep`).

**Files added or changed**
- `package.json`, `package-lock.json`: Next 15.5.29, React 19.1, next-intl; scripts `dev`, `build`, `start`, `lint`, `typecheck`.
- `next.config.ts`: wires in the next-intl plugin.
- `i18n/config.ts`: locales (`en`, `ar`), default locale, cookie name, `getDirection()`.
- `i18n/request.ts`: picks the locale per request and loads `messages/<locale>.json`.
- `i18n/actions.ts`: `setLocale` server action used by the switcher.
- `messages/en.json`, `messages/ar.json`: all UI text. `global.d.ts` types message keys from `en.json`.
- `app/layout.tsx`: sets `lang`/`dir`, loads Geist + IBM Plex Sans Arabic fonts, wraps the app in `NextIntlClientProvider`.
- `app/page.tsx`: placeholder home page. `app/globals.css`: theme and Arabic font order.
- `components/LanguageSwitcher.tsx`: English / العربية buttons.
- `.env.example`: `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `ANTHROPIC_API_KEY`. `.gitignore` still ignores `.env*` but allows `.env.example`.

**How to test it**
1. `npm install`, then `npm run dev` and open http://localhost:3000.
2. You see the English placeholder page, left to right.
3. Click العربية: the page switches to Arabic and the layout flips right to left. Reload: the choice is remembered.
4. Click English to switch back.

**Checks run**
- Lint: pass · Type check (`npm run typecheck`): pass · Tests: none yet · `npm run build`: pass · `npm run dev`: starts; `/` returns `lang="en" dir="ltr"` by default and `lang="ar" dir="rtl"` with the `NEXT_LOCALE=ar` cookie or an Arabic Accept-Language header.

**Decisions made**
- No locale prefix in URLs (`/` not `/en`). This keeps routes like `app/(dashboard)` from Prompt 0.2 simple and leaves `middleware.ts` free for Supabase auth.
- All UI text goes in `messages/en.json` and `messages/ar.json`; no hard-coded strings in components.
- Use Tailwind logical classes (`ms-`, `me-`, `ps-`, `pe-`, `text-start`, `border-s`) instead of left/right so RTL works without extra code.
- Default language is English; Arabic browsers get Arabic automatically.

**Known issues / to do**
- `npm audit` reports a high-severity PostCSS advisory in the copy bundled inside Next 15. The only fix is Next 16, and the plan pins Next 15. It affects build-time CSS processing of untrusted CSS, which this app does not do. Revisit if a Next 15 patch fixes it.
- The fonts are fetched from Google Fonts at build time, so `npm run build` needs internet.

**Fixes after review**
- 

**Next:** Prompt 0.2: Connect Supabase and auth
