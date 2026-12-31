import { test, expect } from "@playwright/test";
import { createTestAccount, deleteTestAccount } from "./helpers/testAccount";

test("shows the login form", async ({ page }) => {
    await page.goto("/login");

    await expect(page.getByRole("button", { name: "Sign in to Dashboard" })
    ).toBeVisible();
});

test("signs in and logs out", async ({ page, request }) => {
    const account = await createTestAccount(request);

    try {
        await page.goto("/login");

        await page.getByLabel("EMAIL ADDRESS").fill(account.email);
        await page.getByLabel("PASSWORD", { exact: true }).fill(account.password);
        await page.getByRole("button", { name: "Sign in to Dashboard" }).click();

        await expect(page).toHaveURL("http://localhost:5174/");

        await page.getByRole("button", { name: "Logout", exact: true }).click();
        await expect(page).toHaveURL("http://localhost:5174/login");

        
    } finally {
        await deleteTestAccount(request, account);
    }
})