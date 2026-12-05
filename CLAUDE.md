# Naeb Promotion Agent

Promotion-readiness assistant for HR teams. The AI recommends; humans decide.

The build plan is `docs/BUILD_PLAN.md`: 8 phases, 30 prompts, done in order. The project history is `docs/CHECKPOINTS.md`.

## Working on the build plan

- Do one prompt at a time. When the user says "do the next prompt", find the first unchecked prompt in the Progress list of `docs/BUILD_PLAN.md`, do only that one, then stop.
- Before starting a prompt, read the latest entry in `docs/CHECKPOINTS.md` to see where things stand and any known issues.

## Checkpoint after every prompt (required)

When a prompt is finished, and before telling the user you are done:

1. Check the work: run lint, type check and any tests that exist, and make sure `npm run dev` starts (once the app exists). Fix what fails, or record it under Known issues.
2. Add a new entry at the **top** of `docs/CHECKPOINTS.md`, using the template in that file. Be specific: real file names, real commands, real results.
3. Tick the prompt's box in the Progress list of `docs/BUILD_PLAN.md`.
4. Commit everything with the message `checkpoint: prompt X.Y - <short title>`.
5. Tag the commit `checkpoint-X.Y` (for example `checkpoint-0.1`) so the user can go back to it.
6. Push the commit and the tag to `origin` (`git push && git push --tags`).
7. Reply to the user with a short summary: what was built, how to test it, any known issues, and the next prompt.

If a prompt only partly worked, still write the checkpoint, mark the status as Partial, and do not tick the box.

Fix-up messages after a prompt (for example "the import fails on Arabic names") are added to the same prompt's checkpoint entry under "Fixes after review", then committed and pushed. Move the tag only if the user asks.

## Hard rules

1. The AI never makes a final promotion decision. A human always does.
2. Every AI score cites evidence ids.
3. Personal attributes (name, gender, nationality, age, photo) never reach the scoring step.
4. Every AI call and human decision goes to the audit log (from Phase 5 on).
5. All data access is limited to the user's organization through Row Level Security.
6. Never commit secrets. Keys live in `.env.local`, which is git-ignored.
7. Use fake data only until Phase 5 is complete.

Prompt 0.3 expands this file with the stack, folder structure and coding conventions. Keep every section above when doing so.
