---
name: run-worktree
description: Open a git worktree in a new VS Code window and start the app from it, next to the main project that may already be running: no Docker, its database, a free port. Use it when I ask to run, open or test a branch from a worktree.
---

# Run a worktree

The branch names, and what to ask before creating one, are in the "Git" section of CLAUDE.md; this skill only gives the steps. The main project is the first line of `git worktree list`. Never change its files or its branch.

1. **Get the worktree.** Use the one I name, or the current one if it's a worktree. Otherwise ask for the branch, and look for it in `git worktree list`: if the main project has it, run it there (`npm run dev`) instead of this skill; if a worktree has it, use that one. Else create the worktree next to the main project, named after the branch's `<issue>-<description>`: `git worktree add <main project>/../kbj-la-meujie-v2-<issue>-<description> <branch>`, or for a new branch `git worktree add -b <branch> <main project>/../kbj-la-meujie-v2-<issue>-<description> main`.
2. **Install the dependencies** if `node_modules` is missing: `npm ci`.
3. **Copy `.env.local`** from the main project if it's missing.
4. **Open the worktree in a new VS Code window**, unless this session already runs in it: `code -n <worktree>`, even if a later step stops: I can work on the branch without running it. Never add it to the current window or its workspace: I start a new Claude session in that window to work on its branch.
5. **Check the database is running**, without starting Docker: `Test-NetConnection localhost -Port <port of DATABASE_URL> -InformationLevel Quiet`. Docker would start a second container, named after the worktree's folder, on the same port. If it's down, stop and tell me to start the main project (`npm run dev` there).
6. **Don't run the migrations**: the database is the main project's, and its schema is the one of the main project's branch. If `app/_lib/database/migrations/meta/_journal.json` differs between the worktree and the main project, stop and tell me: the worktree's queries wouldn't match the database.
7. **Start Next.js** in the background (`run_in_background`): `npm run dev --ignore-scripts`. `--ignore-scripts` skips `predev` (Docker and migrations). Without a port given (`-p`, `PORT`), Next.js takes the first free one from 3000. The server never exits, so don't wait for the task to end: wait for the `Local:` line in its output (with Monitor), and read the port there.
8. **Give me the URL** (`http://localhost:<port>`), as the last line.

To stop it, stopping the background task isn't enough on Windows: Next.js keeps running. Kill the processes that listen on the port, with their tree, then check the port is free: `Get-NetTCPConnection -State Listen -LocalPort <port> | Select-Object -ExpandProperty OwningProcess -Unique | ForEach-Object { taskkill /PID $_ /T /F }`.
