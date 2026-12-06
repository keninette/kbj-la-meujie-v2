---
name: mockup
description: Show design options for a screen of the app as mockups on a Claude design canvas (a claude.ai artifact made from the "Design" type), before any code is written. Use it when I ask for mockups, an artifact, a canvas, or to show me design options or ideas; not to change the code.
---

# Mockup

The design rules are in the "Workflow" section of CLAUDE.md, and the canvas's own rules in the Design type's instructions; this skill only gives the steps and the conventions of our canvas.

1. **Ask first** how I want to see it (the design rule of "Workflow"): mockups on a canvas, or a change in the code in the page (maybe a duplicated block per suggestion). Skip it if I already said. In the code, follow the usual plan workflow, not this skill.
2. **Pick the canvas.** For the combat tracker, add to the existing one: https://claude.ai/artifact/DzuNcg1f6dWvzwK8W2BY4K (slug `694355a9-6d31-485c-bf5c-1fb93102a29c`). For another subject, create one from the Design type (`create_from_type`), titled after the subject.
3. **Read the type's instructions before any change**: its SKILL.md (`describe_type` with the Design type's slug `bcd2878f-a88d-4094-a616-8e39d8a5fd8a`, no file), and `artifact-type/reference/format.md` before a first artboard. They change with the type's releases: where they differ from this skill, follow them.
4. **Read the canvas**: `project/canvas.json`, and the artboards closest to the subject, to start from their markup (`CombatPage.dc.html`: the page with the drawer open; `PickThenTrim.dc.html`: the turn form with a column beside it; `CharacterSummary.dc.html`).
5. **Draw the options**, following the conventions below.
6. **Send them**, as the type's SKILL.md says:
   - work in one folder of the session's scratchpad (`<scratchpad>/mockup/`), each file at its canvas path (`project/…`);
   - read `project/canvas.json` again right before each send that changes it, and place the new frames from that copy, never from memory: I move and resize frames by hand;
   - `publish_files`, mode `patch`: first the index with the first artboard, then one artboard per send;
   - in a file I may have edited, keep my hand edits.
7. **Hand over.** Don't verify the canvas unless I ask (the type's rule). Give the canvas's link, then one line per artboard with its `#artboard-<path>` link, then the trade-offs of each option, in the reply, not in the artboards.
8. **After**: when I pick one, write the code plan (plan validation in "Workflow"), on its own branch ("Git").

## Conventions of the combat tracker canvas

- **Colors**: the app's. The artboards use hexes (no CSS variables there), approximations of the sys variables of `app/variables.sys.scss`; the code uses the variable, never the hex:
  - `#2f3850` text, dark squares, tooltips: `--color-text--dark`, `--color-surface--icon`;
  - `#59627a` labels: `--color-text--muted`;
  - `#fffbf5` cards and panels: `--color-surface--card`, `--color-surface--field`;
  - `#e8e8e9` tiles, grey chips, HP bar track: `--color-highlight`;
  - `#3b5bdb` main button, highlighted fieldset: `--color-button--fab`, `--color-border--dark`;
  - `#b8c7f1` avatars: `--color-chip-border`; `#4caf50` HP bar: `--color-hp--high`;
  - not from a sys variable: `#d3d4d8` borders (the app's are `--color-border--light`, pink), `#f4f1ec` page and drawer background (the app has a gradient), `#fde5ea` / `#a52c42` condition chips, `#e3e8fb` / `#1a52c1` reaction chips and avatar letters.
- **Font**: `Inter, system-ui, sans-serif`, 14 px, like the other artboards.
- **Copy in French** (`<html lang="fr">`), as literal text.
- **Dummy data**: round 2, Lae'zel's turn (Guerrière · githyanki, PV 31/34, CA 17, initiative 19, vitesse 9 m), then Kagha (17), Gobelin archer (14), Ours-hibou (11) and Astarion (8). Their stats (HP, AC, saves, reactions, conditions, passives) are in `CharacterSummary.dc.html`: reuse them, don't invent others.
- **A character's stats**: `<dc-import name="CharacterSummary" who="Kagha" show-header="{{ false }}" show-sample-tooltip="{{ … }}" hint-size="360px,230px"></dc-import>`. `who`: one of the four; `showHeader` (default `true`): avatar, name, kind and HP; `showSampleTooltip` (default `true`): one tooltip open, set for Kagha only. For another look, add a prop to it, never a copy.
- **The turn drawer**: a header ("Tour de Lae'zel", close button), the fieldsets on the left (Attaque highlighted, Soin, Sort utilisé, Infliger un état), and a "Historique du tour" column (280–300 px) on the right, with "Enregistrer" at its bottom. In the page, it's 720 px wide, on the right, over the page.
- **Sizes**: 1440 × 900 for the whole page (my 15" laptop), 1240 × 800 for the drawer with a column beside it, about 480 wide for the form alone.
- **Layout**: one row of artboards per question, with a `title1` note above it (the question, in French), and the type's spacing between frames and rows.
- **Titles**: `<letter> · <what it shows>`, in French, the letters going on from the canvas's last one (A, B, C…).
- `is_interactive: true` on an artboard whose controls work, its state in the class.
- **Data stays inside the class** (in `renderVals()` or a method like `data()`), never in a top-level `const` of the script: two artboards on one page (an import) would clash.
