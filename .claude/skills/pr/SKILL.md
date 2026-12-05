---
name: pr
description: Review the branch (bugs with /code-review, project rules with the rules-reviewer agent), fix what they find, then push and open the pull request. Use it when I ask to push or to open a pull request.
---

# Pull request

The branch and commit conventions are in the "Git" section of CLAUDE.md; this skill only gives the steps.

1. **Check the branch.** Stop if it's `main`. If there are uncommitted changes, ask whether to commit them first.
2. **Run the `/check` skill.** If a check fails, report it and stop.
3. **Review the branch** (`main...HEAD`), both at the same time:
   - `/code-review high`, for bugs;
   - the `rules-reviewer` agent, for the rules of CLAUDE.md.
4. **Fix what they find**, then run `/check` again. Ask before committing the fixes. Keep a list of what you didn't fix, and why.
5. **Push**: `git push -u origin <branch>`.
6. **Open the pull request**, unless `gh pr view` finds one already open: `gh pr create --base main`, with:
   - a title in the format of the commit messages;
   - a body with a short summary of the changes, then a "Review" section: what the review found and fixed, and what it left, and why.

   Write the body to a file in the scratchpad and pass it with `--body-file`, not `--body`: Windows PowerShell 5.1 breaks the quotes inside an argument it passes to `gh`.

7. **Switch back to plan mode** (`EnterPlanMode`), ready for the next task, also when you stopped at an earlier step.
8. **Give me the link** to the pull request, as the last line.
