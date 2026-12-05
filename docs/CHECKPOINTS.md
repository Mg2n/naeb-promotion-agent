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
