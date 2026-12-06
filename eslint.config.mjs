import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // The files where eslint-config-next sets up the "import" plugin
    files: ["**/*.{js,jsx,mjs,ts,tsx,mts,cts}"],
    rules: {
      // Imports go one way: a file needed by two others that import each other goes in its own file.
      "import/no-cycle": "error",
    },
  },
  {
    // Not the tests: they may import a sub-component directly
    files: ["app/**/*.{ts,tsx}"],
    rules: {
      // A component's _components/ belong to it: what another one needs moves up first
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              // Up, then into another folder's _components/: "../sibling/_components/…"
              // (a feature's own "../_components/…" stays allowed)
              regex: "^(\\.\\./)+(?!\\.\\./|_components/).*_components/",
              message:
                "Don't import from another component's _components/: move it up to the closest _components/ shared by its users (or _shared/).",
            },
            {
              // Two _components/ levels: "@/app/feature/_components/_shared/x/_components/…",
              // or "@components/x/_components/…" (the alias of app/_components/)
              regex: "(_components|^@components)/.+/_components/",
              message:
                "Import only your own sub-components, with a relative path (./_components/…); move the others up first.",
            },
          ],
        },
      ],
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    ".history/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
