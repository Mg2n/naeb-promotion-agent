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
