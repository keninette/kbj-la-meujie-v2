---
name: new-component
description: Create a React component following the project's structure (folder, PascalCase file, CSS module with a BEM block, translations, test ids). Use it when adding a component.
---

# New component

The rules are in CLAUDE.md; this skill only gives the steps.

1. **Look for an existing component first**, in `app/_components/_basics/` and in the feature's `_components/` (its `_shared/` first). If one is close, propose to extend it (a variant, a prop) rather than creating a new one, and ask. See "Shared components".
2. **Choose its folder and name**, following "Code structure and naming".
3. **Create the component and its CSS module**, following "Code structure and naming" and "CSS".
4. **Put its text in the dictionary**, following the `translate` rule of "Code structure and naming".
5. **Add its test ids and tests**, following "Tests".
6. Run the `/check` skill.
