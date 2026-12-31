import { defineConfig } from "@playwright/test";

export default defineConfig({
    testDir: "./e2e",
    workers: 1,
    webServer: [{
        command: "npm --prefix Frontend run dev -- --port 5174 --strictPort",
        url: "http://localhost:5174",
        reuseExistingServer: false,
        env: {
            VITE_API_URL: "http://localhost:5002"
        }
    },
    {
        cwd: "./Backend",
        command: "npx tsx src/scripts/startE2e.ts",
        url: "http://localhost:5002/api/health",
        reuseExistingServer: false,
        env: {
            PORT: "5002",
            FRONTEND_URL: "http://localhost:5174",
            BREVO_API_KEY: "playwright-test-placeholder",
            EMAIL_FROM_ADDRESS: "playwright@example.com"
        }
    }
    ],
    use: {
        browserName: "chromium",
        baseURL: "http://localhost:5174"
    }
});
