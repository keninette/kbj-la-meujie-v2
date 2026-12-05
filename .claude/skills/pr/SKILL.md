---
name: pr
description: Review the branch (bugs with /code-review, project rules with the rules-reviewer agent), fix what they find, then push and open the pull request. Use it when I ask to push or to open a pull request.
---

# Pull request

The branch and commit conventions are in the "Git" section of CLAUDE.md; this skill only gives the steps.

**Windows PowerShell 5.1 breaks the double quotes inside an argument it passes to `git` or `gh`.** So write each commit message and the pull request's body to a file in the scratchpad with the Write tool (UTF-8, unlike PowerShell's cmdlets), and pass it with `git commit -F <file>` or `gh pr create --body-file <file>`. In the pull request's title, escape each double quote as `\"`.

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
7. **Switch back to plan mode** (`EnterPlanMode`), ready for the next task, also when you stopped at an earlier step.
8. **Give me the link** to the pull request, as the last line.
