# Naeb Promotion Agent: Build Plan

Last updated: 2026-12-05. Live version: https://claude.ai/artifact/Pi2q4niaCrNWR3nNftTmro

## Overview

The build runs in 8 phases with 30 prompts in total, about 8 to 10 weeks for two founders part time. Each prompt is written to be pasted into Claude Code inside this repo, one at a time, in order.

**What we are building:** a promotion-readiness assistant. It checks each employee against the client's own promotion rubric, cites evidence for every score, and recommends Ready, Ready in 6 months, or Not yet. A manager or HR committee always makes the final decision.

**Stack:** Next.js (App Router, TypeScript) on Vercel, Supabase (Postgres, Auth, Storage, Row Level Security), the Claude API for extraction and scoring, Tailwind for the UI. Arabic and English from day one.

| Phase | What you get at the end | Prompts | Time |
| --- | --- | --- | --- |
| 0. Project setup | Repo, app skeleton, Supabase connected, CLAUDE.md | 3 | 2 days |
| 1. Data model and rubric engine | Tables for clients, employees, rubrics; rubric builder with 4 templates | 4 | 1 week |
| 2. Data ingestion | Import employees, reviews, KPIs, feedback, self-submissions | 4 | 1 week |
| 3. AI pipeline | Eligibility check, evidence extraction, scoring, recommendation | 5 | 2 weeks |
| 4. HR dashboard and approvals | Case file per employee, approval flow, employee development report | 5 | 1.5 weeks |
| 5. Fairness, audit and security | Blind scoring, bias report, audit log, access control, Arabic polish | 4 | 1 week |
| 6. Shadow mode and testing | Back-test on past promotion cycles, consistency tests, test suite | 3 | 1 week |
| 7. Pilot and launch | Client onboarding flow, monitoring, demo data, launch checklist | 2 | 1 week |
| **Total** | | **30** | **8 to 10 weeks** |

Phases 0 to 4 are the product. Phases 5 and 6 are what make it safe to sell. Do not skip them before a real client uses it.

## Progress

One box per prompt. Claude Code ticks a box after writing its checkpoint in `docs/CHECKPOINTS.md`.

**Phase 0: Project setup**

- [ ] 0.1 Scaffold the app
- [ ] 0.2 Connect Supabase and auth
- [ ] 0.3 Expand CLAUDE.md

**Phase 1: Data model and rubric engine**

- [ ] 1.1 Core tables
- [ ] 1.2 Rubric data model
- [ ] 1.3 Rubric templates
- [ ] 1.4 Rubric builder screen

**Phase 2: Data ingestion**

- [ ] 2.1 Employee import
- [ ] 2.2 Evidence tables and import
- [ ] 2.3 Document uploads
- [ ] 2.4 Employee self-submission

**Phase 3: AI pipeline**

- [ ] 3.1 Eligibility check
- [ ] 3.2 AI client and anonymizer
- [ ] 3.3 Evidence extraction
- [ ] 3.4 Scoring
- [ ] 3.5 Recommendation and batch runner

**Phase 4: HR dashboard and approvals**

- [ ] 4.1 Cycle dashboard
- [ ] 4.2 Employee case file
- [ ] 4.3 Approval workflow
- [ ] 4.4 Employee development report
- [ ] 4.5 Re-run and manager input

**Phase 5: Fairness, audit and security**

- [ ] 5.1 Audit log
- [ ] 5.2 Bias report
- [ ] 5.3 Access control and data protection
- [ ] 5.4 Arabic and RTL polish

**Phase 6: Shadow mode and testing**

- [ ] 6.1 Back-test (shadow mode)
- [ ] 6.2 Consistency and robustness tests
- [ ] 6.3 Automated test suite

**Phase 7: Pilot and launch**

- [ ] 7.1 Client onboarding flow
- [ ] 7.2 Monitoring, demo data and launch checklist

---

## Phase 0: Project setup (3 prompts)

Goal: an empty but running app, connected to Supabase, with a CLAUDE.md that keeps every later prompt on track. Before starting, create a new Supabase project.

**Prompt 0.1: Scaffold the app**

```text
Create a Next.js 15 app (App Router, TypeScript, Tailwind, ESLint) in this repo for "Naeb Promotion Agent", a B2B tool that helps HR teams decide promotion readiness. Set up folders: /app, /components, /lib (supabase, ai, rubric, scoring), /supabase/migrations, /tests. Add Arabic and English support with next-intl and RTL layout switching. Add a .env.example with SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY, ANTHROPIC_API_KEY. Make it run with npm run dev and show a simple placeholder home page.
```

**Prompt 0.2: Connect Supabase and auth**

```text
Connect the app to Supabase using @supabase/ssr. Add email login for HR users with a login page, a logout button and middleware that protects every route under /app/(dashboard). Create a migration with an organizations table (id, name, created_at) and a profiles table (id = auth user id, organization_id, full_name, role: 'hr_admin' | 'manager' | 'committee' | 'viewer'). Enable Row Level Security so users only see rows from their own organization.
```

**Prompt 0.3: Expand CLAUDE.md**

```text
Expand the existing CLAUDE.md at the repo root (keep its build-plan, checkpoint and hard-rules sections exactly) so it also explains: what the product does (promotion-readiness assistant, AI recommends, humans decide), the stack, folder structure, coding conventions, and these hard rules: (1) the AI never makes a final decision, (2) every AI score must cite evidence ids, (3) personal attributes (name, gender, nationality, age, photo) are never sent to the scoring step, (4) every AI call and human decision is written to an audit log, (5) all data access goes through RLS by organization. Keep it under 150 lines.
```

---

## Phase 1: Data model and rubric engine (4 prompts)

Goal: each client can define what "deserves a promotion" means for them. This is the customization layer, so it comes before any AI.

**Prompt 1.1: Core tables**

```text
Create Supabase migrations for: departments; job_levels (name, rank, track e.g. sales/engineering/operations/management); employees (organization_id, employee_code, department_id, current_level_id, hire_date, level_since_date, manager_id, plus a separate employee_personal table for name, gender, nationality, birth_date that the scoring code never reads); promotion_cycles (name, start_date, end_date, status). Add RLS by organization on every table and seed one demo organization with 20 fake employees.
```

**Prompt 1.2: Rubric data model**

```text
Create the rubric model: rubrics (organization_id, name, from_level_id, to_level_id, version, is_active); rubric_hard_rules (rubric_id, type: 'min_months_in_level' | 'no_disciplinary_months' | 'required_certification' | 'min_rating', value, description); rubric_criteria (rubric_id, name_en, name_ar, weight_percent, description, and level_descriptors as JSON describing what scores 1 to 5 look like). Rubrics are versioned: editing an active rubric creates a new version so past decisions keep the rubric they were judged by. Validate that weights sum to 100.
```

**Prompt 1.3: Rubric templates**

```text
Add 4 ready-made rubric templates as seed data and a function to copy one into an organization: Sales (results 50%, client relationships 20%, skills 15%, leadership 15%), Operations, Technical/Engineering, and People Manager. Each template has 4 to 6 criteria with clear 1-to-5 descriptors in English and Arabic, plus sensible hard rules (e.g. 12 months in level, no disciplinary action in 12 months).
```

**Prompt 1.4: Rubric builder screen**

```text
Build a Rubrics page for hr_admin users: list rubrics, create from template or from scratch, edit criteria (name, weight, descriptors) and hard rules, see a live weight total that must equal 100, and publish a new version. Show a read-only preview of how the rubric will look to managers. Support Arabic RTL.
```

---

## Phase 2: Data ingestion (4 prompts)

Goal: get each employee's evidence into the system. Start with CSV and Excel uploads, since most Saudi mid-market clients can export from Jisr, Bayzat or SAP. Direct HRIS integrations come after the first paying client.

**Prompt 2.1: Employee import**

```text
Build an Import page where hr_admin uploads a CSV or XLSX of employees. Show a column-mapping step (their column names to our fields), validate rows (missing codes, unknown departments, bad dates), show errors per row, and upsert by employee_code. Personal fields go to employee_personal only. Keep an import_batches table recording who imported what and when.
```

**Prompt 2.2: Evidence tables and import**

```text
Create an evidence table: id, organization_id, employee_id, cycle_id, source_type ('performance_review' | 'kpi' | 'feedback_360' | 'training' | 'disciplinary' | 'self_submission' | 'manager_note'), period_start, period_end, author_role, content_text, numeric_value, target_value, file_path, language, created_at. Extend the Import page so HR can upload performance reviews, KPI results and 360 feedback as CSV/XLSX, mapped to employees by employee_code.
```

**Prompt 2.3: Document uploads**

```text
Let HR attach PDF and DOCX files to an employee (review forms, certificates, project reports). Store them in Supabase Storage in an organization-scoped bucket, extract text server-side, detect Arabic or English, and save each file as an evidence row with content_text filled. Show extraction failures clearly so HR can re-upload.
```

**Prompt 2.4: Employee self-submission**

```text
Add a simple form, reached by a secure one-time link HR sends, where an employee submits their own promotion case for a cycle: key achievements (up to 5, each with a short description and measurable result), projects, certificates (file upload), and why they feel ready. Save each item as self_submission evidence. The employee cannot see scores or other employees.
```

---

## Phase 3: AI pipeline (5 prompts)

Goal: the core engine. It runs in four steps per employee: eligibility (plain code), evidence extraction (AI), scoring (AI), recommendation (AI). Each step saves its output, so a manager can see exactly how the result was reached.

**Prompt 3.1: Eligibility check**

```text
In /lib/scoring/eligibility.ts write a pure TypeScript function (no AI) that checks an employee against a rubric's hard rules and returns { eligible: boolean, results: [{ rule_id, passed, actual_value, explanation }] }. Save results in an eligibility_results table per employee per cycle. Ineligible employees skip the AI steps but still get a report explaining which rule failed. Add unit tests for every rule type.
```

**Prompt 3.2: AI client and anonymizer**

```text
In /lib/ai create: (1) a Claude API client using the Anthropic SDK with retries, timeouts and token logging to an ai_calls table (model, prompt_version, input_tokens, output_tokens, latency, cost); (2) an anonymizer that builds the scoring input from evidence only, replaces the employee with an id like EMP-7F3A, and strips names, gender words, nationality and ages from free text (including Arabic names found in the employee_personal table). Add tests proving no personal field reaches the prompt.
```

**Prompt 3.3: Evidence extraction**

```text
Write the extraction step: for each employee in a cycle, send the anonymized evidence (Arabic and English) plus the rubric criteria to Claude and get structured JSON back: for each criterion, a list of evidence items { evidence_id, quote_or_summary, signal: 'positive' | 'negative' | 'neutral', strength: 1-3 }. Use tool use / JSON schema so output is always valid. Reject any item whose evidence_id does not exist. Save to an extracted_evidence table. Store the prompt in /lib/ai/prompts with a version number.
```

**Prompt 3.4: Scoring**

```text
Write the scoring step: for each criterion, send the extracted evidence and the criterion's 1-to-5 descriptors to Claude and get { criterion_id, score: 1-5 | null, confidence: 'low' | 'medium' | 'high', reasoning, cited_evidence_ids[] }. Rules in the prompt: score only from cited evidence, return null with 'insufficient evidence' when evidence is missing, never guess. Compute the weighted total in code, not in the AI. Save to criterion_scores. Run at temperature 0.
```

**Prompt 3.5: Recommendation and batch runner**

```text
Write the recommendation step: from the eligibility result, criterion scores and weighted total, produce { recommendation: 'ready' | 'ready_in_6_months' | 'not_yet' | 'needs_more_evidence', top_strengths[3], gaps[3], development_plan[] (concrete actions with timeframe), summary_en, summary_ar }. Thresholds for each recommendation come from rubric settings, not from the AI. Then build a cycle runner (Supabase Edge Function or a queued API route) that processes all employees in a cycle with progress tracking, safe retries, and a status per employee.
```

---

## Phase 4: HR dashboard and approvals (5 prompts)

Goal: the screens managers and HR actually use. The case file is the heart of the product: every score is one click away from its evidence.

**Prompt 4.1: Cycle dashboard**

```text
Build a Cycle page: create a promotion cycle, choose which rubrics and departments it covers, start the AI run, and see progress. Show a table of employees with department, current level, target level, recommendation badge, weighted score, confidence and review status, with filters and sorting. Add counts at the top: ready, ready in 6 months, not yet, needs more evidence, awaiting decision.
```

**Prompt 4.2: Employee case file**

```text
Build the Employee Case File page: header with level, time in level and recommendation; eligibility checklist; one card per criterion showing score, weight, confidence, reasoning, and the cited evidence (click to open the original review text or file); strengths, gaps and development plan; and a toggle to show or hide the employee's name for the reviewer. Personal details stay hidden by default until the reviewer has entered their decision.
```

**Prompt 4.3: Approval workflow**

```text
Add a configurable approval flow per organization (e.g. manager, then HR, then committee). Each approver chooses approve promotion / defer / decline, and must write a reason of at least 30 characters when their decision differs from the AI recommendation. Save each step in a decisions table. Notify the next approver by email. The final decision is always the last human step, never the AI.
```

**Prompt 4.4: Employee development report**

```text
Generate a shareable report for the employee after the final decision, in Arabic or English: the decision, what they did well, the gaps for the next level, and a 6-month development plan. It must not show raw scores, other employees, or internal reviewer comments. HR can edit the text before sending and export it as PDF.
```

**Prompt 4.5: Re-run and manager input**

```text
Let a manager add a manager_note or upload missing evidence when the result is 'needs_more_evidence' or when they disagree, then re-run the AI for that one employee. Keep every run as a version so reviewers can compare before and after. Show which new evidence changed which score.
```

---

## Phase 5: Fairness, audit and security (4 prompts)

Goal: make the product safe to put in front of a real HR team and their legal department. This phase is what clients will ask about in the first sales call.

**Prompt 5.1: Audit log**

```text
Create an append-only audit_log table (no update or delete allowed, enforced by RLS and a trigger): actor, action, entity, entity_id, before, after, timestamp, ip. Log every rubric change, import, AI run (with prompt_version and model), score, human decision, override reason, report sent, and every time someone views an employee's personal details. Add an Audit page for hr_admin with filters and CSV export.
```

**Prompt 5.2: Bias report**

```text
Build a Fairness Report per cycle: compare AI recommendation rates and final decision rates by gender, nationality group, age band and department (joined from employee_personal only inside this report, never in scoring). Flag any group whose 'ready' rate is below 80% of the highest group's rate (four-fifths rule), and flag groups with fewer than 5 people as too small to judge. Also show how often humans overrode the AI, by reviewer. Export as PDF.
```

**Prompt 5.3: Access control and data protection**

```text
Review and harden security: RLS on every table with tests per role (hr_admin, manager, committee, viewer); managers see only their own team; encrypt employee_personal columns; signed, expiring URLs for files; rate limits on AI and import routes; a data retention setting per organization with a job that deletes evidence older than the setting; and a 'delete employee data' action that removes personal data and evidence while keeping anonymized audit entries. Write SECURITY.md describing all of this for clients.
```

**Prompt 5.4: Arabic and RTL polish**

```text
Go through every page and report in Arabic: fix RTL layout issues, number and date formats (Gregorian with optional Hijri), mixed Arabic and English text in evidence, and PDF fonts. Make sure AI summaries in Arabic read naturally for Saudi HR teams. List any text still hard-coded in English and move it to translation files.
```

---

## Phase 6: Shadow mode and testing (3 prompts)

Goal: prove the agent agrees with a client's good past decisions before it touches a live cycle. The back-test report doubles as your strongest sales material.

**Prompt 6.1: Back-test (shadow mode)**

```text
Add a Shadow Mode for a cycle: HR imports a past cycle's evidence plus the actual promotion outcomes (promoted / not promoted). The agent runs without showing results to approvers, then a Back-test Report shows the agreement rate, a confusion table (AI vs actual), and a list of every disagreement with the AI reasoning next to the actual outcome, so HR can judge whether the AI or the past decision was wrong. Add a column for HR to label each disagreement.
```

**Prompt 6.2: Consistency and robustness tests**

```text
Write an evaluation script (npm run eval) with a fixed set of 30 synthetic employee profiles in Arabic and English. Check: (1) the same profile run 3 times gives the same recommendation, (2) changing only the name, gender or nationality in the raw data changes nothing, (3) removing key evidence moves the result to 'needs_more_evidence', (4) every score cites valid evidence ids. Output a pass/fail table and fail CI if any check fails.
```

**Prompt 6.3: Automated test suite**

```text
Add Vitest unit tests for eligibility, weighting and thresholds, integration tests for RLS per role and for the import flow, and Playwright end-to-end tests for: create rubric from template, import employees, run a cycle, review a case file, approve with override reason, send employee report. Set up a GitHub Actions workflow that runs lint, type check, tests and evals on every pull request.
```

---

## Phase 7: Pilot and launch (2 prompts)

Goal: onboard the first client in days, not weeks, and see problems before they do. Pilot with one department, with a human deciding everything.

**Prompt 7.1: Client onboarding flow**

```text
Build a guided onboarding wizard for a new organization: (1) company details and approval flow, (2) pick rubric templates and adjust them, (3) import employees, (4) import last cycle's data for shadow mode, (5) invite managers and HR users by email. Show a checklist of what is done and what is missing. Add a superadmin area for NaebAI staff to create organizations, view usage (employees, AI runs, cost per cycle) and impersonate in read-only mode for support.
```

**Prompt 7.2: Monitoring, demo data and launch checklist**

```text
Add error tracking (Sentry), uptime checks, and an alert when an AI run fails or a cycle's cost goes over a set limit. Create a polished demo organization with 40 realistic Saudi-context employees in Arabic and English across Sales, Operations and Engineering, with a finished cycle, for sales demos. Finally, write LAUNCH.md: a checklist covering backups, environment variables, RLS tests passing, evals passing, SECURITY.md reviewed, data processing agreement ready, and the pilot success criteria.
```

---

## How to run the prompts

- **One prompt per step.** Paste a prompt, let Claude Code finish, run the app, and check the result before the next prompt. Claude Code writes a checkpoint, ticks the box, commits, tags and pushes after every prompt (rules in `CLAUDE.md`).
- **Expect follow-ups.** The 30 prompts are the main steps. Plan for 2 to 4 short fix-up messages after most of them ("the import fails on Arabic column names"); that is normal.
- **Keep CLAUDE.md current.** When a decision changes (a new table, a new rule), ask Claude Code to update CLAUDE.md so later prompts follow it.
- **Use fake data until Phase 5 is done.** No real employee data enters the system before the audit log, RLS tests and encryption are in place.
- **Gate before selling.** Do not run a live cycle for a client until the back-test agreement rate looks good to their HR team and the bias report shows no flags you cannot explain.
- **Fit with the roadmap.** The current NaebAI roadmap focuses on finance ops until about 10 paying clients, so agree between the founders when this build starts and how much time it gets.
