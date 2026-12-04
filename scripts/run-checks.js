/*
 * Runs the same checks as the CI and reports the ones that fail: `npm run check`.
 * With --on-stop, it's Claude Code's Stop hook (.claude/settings.json): it runs only when
 * files changed since the last run, and sends the failures back to Claude.
 */
import { execSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

const CHECKS = [
  ["Prettier", "npx prettier . --check"],
  ["ESLint", "npm run lint"],
  ["BEM lint", "npm run bem-lint"],
  ["TypeScript", "npm run typecheck"],
  ["Tests", "npm run test"],
];
const CACHE_FOLDER = "node_modules/.cache";
const LAST_RUN_FILE = `${CACHE_FOLDER}/run-checks.hash`;
const isStopHook = process.argv.includes("--on-stop");

process.chdir(`${import.meta.dirname}/..`);

const run = (command) => execSync(command, { encoding: "utf8", stdio: "pipe" });

/** Changes from the last commit, new files included */
const getChangesHash = () => {
  const newFiles = run("git ls-files --others --exclude-standard")
    .split("\n")
    .filter(Boolean);

  return createHash("sha1")
    .update(run("git diff HEAD"))
    .update(newFiles.map((file) => file + readFileSync(file, "utf8")).join())
    .digest("hex");
};

const changesHash = getChangesHash();

if (isStopHook) {
  // Set when Claude is already going on because of this hook: checking again could loop
  const { stop_hook_active: isStopHookActive } = JSON.parse(
    readFileSync(0, "utf8"),
  );
  const hasChanges = run("git status --porcelain") !== "";
  const lastRunHash = existsSync(LAST_RUN_FILE)
    ? readFileSync(LAST_RUN_FILE, "utf8")
    : "";

  if (isStopHookActive || !hasChanges || changesHash === lastRunHash) {
    process.exit(0);
  }
}

mkdirSync(CACHE_FOLDER, { recursive: true });
writeFileSync(LAST_RUN_FILE, changesHash);

const failures = [];
for (const [name, command] of CHECKS) {
  try {
    run(command);
    console.log(`✔ ${name}`);
  } catch (error) {
    console.log(`✘ ${name}`);
    const output = `${error.stdout}${error.stderr}`.trim().split("\n");
    failures.push(`## ${name} (${command})\n${output.slice(-30).join("\n")}`);
  }
}

if (failures.length === 0) {
  process.exit(0);
}

const report = failures.join("\n\n");
if (isStopHook) {
  console.error(
    `Some CI checks fail. Fix the ones your changes caused, and tell the user about the others.\n\n${report}`,
  );
  process.exit(2);
}
console.log(`\n${report}`);
process.exit(1);
