---
name: wip
description: Save unfinished work to pick it up later, maybe on another computer - commit it as WIP with a note for Claude, push, and open a draft pull request. Use it when I ask to commit as WIP, or to save the work because I have to stop.
---

# Work in progress

The branch and commit conventions are in the "Git" section of CLAUDE.md; this skill only gives the steps. No review and no `/check`: the work is unfinished, and the note says what's left.

**Windows PowerShell 5.1 breaks the double quotes inside an argument it passes to `git` or `gh`.** So write the commit message and the pull request's body to a file in the scratchpad with the Write tool, and pass it with `git commit -F <file>` or `gh pr create --body-file <file>`.

1. **Check the branch.** Stop if it's `main`.
2. **Read the uncommitted changes** (`git status`, `git diff`) and work out what we were doing, with the conversation if there is one. Look for what's left half-done (e.g. a renamed field still read under its old name).
3. **Commit everything** with a message in the format of the commit messages, starting with `WIP:` after the issue (`Feat #25 - WIP: …`), and a body written for Claude:
   - the goal;
   - what's done, file by file if it helps;
   - what's unfinished, with the file and line, and what breaks until then;
   - the next steps.
4. **Push**: `git push -u origin <branch>`.
5. **Open a draft pull request**, unless `gh pr view` finds one already open: `gh pr create --draft --base main`, titled like the branch's main commit, with a short summary of the branch and a "To pick up" line that points to the WIP commit.
6. **Give me the link** to the pull request, as the last line, and tell me what's unfinished in one or two lines.

To pick up the work later: `git log -1` on the branch shows the note.
