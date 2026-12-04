import type { Config } from "jest";
import nextJest from "next/jest.js";

const createJestConfig = nextJest({
  // Provide the path to your Next.js app to load next.config.js and .env files in your test environment
  dir: "./",
});

// Add any custom config to be passed to Jest
const config: Config = {
  coverageProvider: "v8",
  testEnvironment: "jsdom",
  // The tsconfig.json aliases that next/jest doesn't map
  moduleNameMapper: {
    "^@lib/(.*)$": "<rootDir>/app/_lib/$1",
    "^@components/(.*)$": "<rootDir>/app/_components/$1",
  },
  // Test fixtures live in _fixtures/ folders under __tests__ but aren't test suites themselves.
  // .history/ holds the editor's local history: old copies of the tests.
  testPathIgnorePatterns: [
    "/node_modules/",
    "/__tests__/(.+/)?_fixtures/",
    "/\\.history/",
  ],
  // Add more setup options before each test is run
  // setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
};

// createJestConfig is exported this way to ensure that next/jest can load the Next.js config which is async
export default createJestConfig(config);
