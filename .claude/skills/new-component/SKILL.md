---
name: new-component
description: Create a React component following the project's structure (folder, PascalCase file, CSS module with a BEM block, translations, test ids). Use it when adding a component.
---

# New component

Follow the "Code structure and naming", "Shared components", "CSS" and "Tests" sections of CLAUDE.md.

1. **Look for an existing component first**, in `app/_components/_basics/` and in the feature's `_components/`. If one is close, propose to extend it (a variant, a prop) rather than creating a new one, and ask.
2. **Choose the folder**, named in kebab-case:
   - used across the app: `app/_components/_basics/<name>/`;
   - used by several components of a feature: `app/<feature>/_components/<name>/`;
   - used by one component only: in that component's `_components/<name>/`.
3. **Create the files:**
   - `<Name>.tsx`: the component in PascalCase, its props typed as `<Name>Props`, exported by default. Add `"use client"` only when it needs state, effects or event handlers.
   - `<name>.module.scss`: one BEM block named after the component (`.<name>`, `&__element`, `&--modifier`), with sys variables and the mixins of `app/mixins.scss`.
4. **Text:** every visible string goes through `translate(key, namespace)`, with its key in `app/_dictionaries/fr/`. A shared component keeps its generic text in `components.fr.json`, under its name; the text of a page comes as a prop.
5. **Tests:** add `data-testid` to the elements a test needs. Write a test only for behaviour or conditional display, not for a component that only displays its props.
6. Run the `/check` skill.
