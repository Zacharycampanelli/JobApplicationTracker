import { config } from "dotenv";

const result = config({
  path: ".env.test.local",
  override: true,
});

if (result.error) {
  throw new Error("Cannot start browser tests: test environment file is missing or unreadable.");
}

const databaseUrlValue = result.parsed?.DATABASE_URL;

if (!databaseUrlValue || !URL.canParse(databaseUrlValue)) {
  throw new Error("The test environment needs a valid DATABASE_URL.");
}

const databaseUrl = new URL(databaseUrlValue);
const isLocal = ["localhost", "127.0.0.1", "[::1]"].includes(
    databaseUrl.hostname,
);

const isTestDatabase = databaseUrl.pathname === "/job_tracker_test";

if (!isLocal || !isTestDatabase) {
    throw new Error("Browser tests require the local job_tracker_test database.");
}

if (process.env.NODE_ENV !== "test") {
  throw new Error("Browser tests require NODE_ENV=test.");
}

await import("../server");
