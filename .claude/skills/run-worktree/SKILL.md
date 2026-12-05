---
name: run-worktree
description: Start the app from a git worktree, next to the main project that may already be running: no Docker, its database, a free port. Use it when I ask to run, open or test a branch from a worktree.
---

# Run a worktree

The branch names are in the "Git" section of CLAUDE.md; this skill only gives the steps. The main project is the first line of `git worktree list`. Never change its files or its branch.

1. **Get the worktree.** Use the one I name, or the current one if it's a worktree. Otherwise ask for the branch, and create the worktree next to the main project, named after the issue: `git worktree add ../kbj-la-meujie-v2-<issue> <branch>` (add `-b <branch> main` for a new branch).
2. **Install the dependencies** if `node_modules` is missing: `npm ci`.
3. **Copy `.env.local`** from the main project if it's missing.
4. **Check the database is running**, without starting Docker: `Test-NetConnection localhost -Port <port of DATABASE_URL> -InformationLevel Quiet`. Docker would start a second container, named after the worktree's folder, on the same port. If it's down, stop and tell me to start the main project (`npm run dev` there).
5. **Don't run the migrations**: the database is the main project's. If the branch adds some (`git diff --name-only main...HEAD -- app/_lib/database/migrations`), stop and ask me.
6. **Start Next.js** in the background (`run_in_background`): `npm run dev --ignore-scripts`. `--ignore-scripts` skips `predev` (Docker and migrations). Without a port given (`-p`, `PORT`), Next.js takes the first free one from 3000. Wait for `Ready`, and read the port in the `Local:` line.
7. **Give me the URL** (`http://localhost:<port>`), as the last line.

To stop it, stopping the background task isn't enough on Windows: Next.js keeps running. Kill the process that listens on the port, with its tree: `taskkill /PID (Get-NetTCPConnection -State Listen -LocalPort <port>).OwningProcess /T /F`.
