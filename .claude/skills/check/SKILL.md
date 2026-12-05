---
name: check
description: Run the same checks as the CI (Prettier, ESLint, BEM lint, type check, tests) and report which ones fail. Use it before saying a task is done.
---

# Check

Run `npm run check` from the project root. It runs the CI checks listed in `scripts/run-checks.js`, all of them even when one fails, then prints the end of each failing check's output.

Then report:

- one line per check: passed or failed;
- for a failed check, its errors (file, line, message), not the whole output.

Fix the failures your changes caused, and report the others. Files that Prettier flags are formatted by `npm run prettify`.
