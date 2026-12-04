import { defineConfig } from "drizzle-kit";

process.loadEnvFile(".env.local");

export default defineConfig({
  dialect: "postgresql",
  schema: "./app/_lib/**/*.entity.ts",
  out: "./app/_lib/database/migrations",
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
});
