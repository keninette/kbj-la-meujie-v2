---
name: check
description: Run the same checks as the CI (Prettier, ESLint, BEM lint, type check, tests) and report which ones fail. Use it before saying a task is done.
---

# Check

Run the CI checks from the project root, in this order. Run all of them, even when one fails:

1. `npx prettier . --check`
2. `npm run lint`
3. `npm run bem-lint`
4. `npm run typecheck`
5. `npm run test`

Then report:

- one line per check: passed or failed;
- for a failed check, its errors (file, line, message), not the whole output.

Don't fix anything unless asked. Files that Prettier flags are formatted by `npm run prettify`.
