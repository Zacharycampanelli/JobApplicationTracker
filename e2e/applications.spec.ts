import { test, expect } from "@playwright/test";

import {
    createTestAccount,
    deleteTestAccount
} from "./helpers/testAccount";

test("creates, edits, and deletes an application", async ({ page, request }) => {
    const account = await createTestAccount(request);

    try {
        await page.goto("/login");

        await page.getByLabel("EMAIL ADDRESS").fill(account.email);
        await page.getByLabel("PASSWORD", { exact: true }).fill(account.password);
        await page.getByRole("button", { name: "Sign in to Dashboard" }).click();

        await expect(page).toHaveURL("http://localhost:5174/");

        await page.goto("/applications/add");

        await page.getByLabel("* COMPANY NAME").fill("Playwright Example Company");
        await page.getByLabel("JOB TITLE").fill("Software Engineer");

        await page.getByRole("button", {
            name: "Add Application",
            exact: true
        }).click();

        await expect(page).toHaveURL("http://localhost:5174/applications");
        await expect(page.getByRole("heading", { name: "Software Engineer", exact: true })).toBeVisible();

        await page.getByRole("button", {
            name: "Edit Playwright Example Company application",
            exact: true
        }).click();

        await page.getByLabel("* JOB TITLE", { exact: true })
            .fill("Junior Developer — Updated");

        await page.getByRole("button", {
            name: "Update Application",
            exact: true
        }).click();

        await expect(page).toHaveURL("http://localhost:5174/applications");

        await expect(
            page.getByRole("heading", {
                name: "Junior Developer — Updated",
                exact: true
            })
        ).toBeVisible();

        await page.getByRole("button", {
            name: "Edit Playwright Example Company application",
            exact: true
        }).click();

        await page.getByRole("button", {
            name: "Delete Application",
            exact: true
        }).click();

        const deleteDialog = page.getByRole("dialog", {
            name: "Delete application?",
            exact: true
        });

        await expect(deleteDialog).toBeVisible();

        await deleteDialog.getByRole("button", {
            name: "Yes, delete",
            exact: true
        }).click();

        await expect(page).toHaveURL("http://localhost:5174/applications");

        await expect(page.getByRole("heading", { name: "Junior Developer — Updated", exact: true })).toHaveCount(0);
    } finally {
        await deleteTestAccount(request, account);
    }
});
