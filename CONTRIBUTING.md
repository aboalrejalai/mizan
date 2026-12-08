# Contributing to Mizan

Thanks for helping. This page covers how work is planned, branched, committed and checked.

## Plans first

Every piece of work starts as a plan file in [`.agents/plans/`](.agents/plans/), named `NNN-slug.plan.md` (for example `003-live-demo.plan.md`). A plan has:

- frontmatter with `goal`, `status`, `risk`, `branch` and `milestone`
- an overview (now, after, for the owner), requirements and decisions
- tasks as `- [ ] TASK-NNN: title`, each with a **Done** line, a **Check** you can run, and the **Files** it touches
- an implementation log with the evidence for each finished task

A task is ticked (`- [x]`) only after its check passes, and the result goes in the log. Each task maps to one GitHub issue in the plan's milestone, labelled `plan-NNN`.

## Branches

- `feat/NNN-slug` for a plan, for example `feat/002-mizan-ui`
- `fix/short-slug` for a bug fix outside a plan
- `docs/short-slug` for documentation only

Branch from `main`. Open a pull request back to `main` when the plan is ready for review.

## Commits

- One task per commit where possible. Start the subject with the task id: `TASK-012: Prepaid freeze and postpaid bill line`.
- Subject in the imperative, under 72 characters. Explain the why in the body if it is not obvious.
- Reference the issue: `(#12)`.
- Never commit `.dev.vars`, `.secrets/`, keys or tokens.

## Checks to run before a pull request

```bash
bun install --frozen-lockfile
bun run typecheck
bun test
bun run build
```

CI runs the same steps on every push and pull request ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)).

For UI changes, also open the affected routes with `bun run dev` and attach a screenshot to the pull request.

## Code rules

- Shared logic goes in `src/core/` as plain TypeScript with Bun tests next to it. No UI imports there.
- UI uses shadcn/ui components from `src/components/ui/` and Saudi Soft tokens (`bg-primary`, `text-muted-foreground`, ...), not raw hex colours.
- Arabic first and RTL: use logical classes (`ms`, `me`, `ps`, `pe`, `start`, `end`). Numbers use English digits. IDs, masked numbers and URLs get `dir="ltr"`.
- Light mode only.
- Any number that is not measured is labelled as an illustration (مثال توضيحي) on screen, and every researched number in the docs carries its source.
- No real operator brand in the product (the operator is "مشغّل تجريبي", Demo Operator).

## Reporting bugs and ideas

Use the issue templates. Security problems go through private reporting, see [SECURITY.md](SECURITY.md).

By contributing you agree to follow the [Code of Conduct](CODE_OF_CONDUCT.md) and that your contribution is licensed under the [MIT License](LICENSE).
