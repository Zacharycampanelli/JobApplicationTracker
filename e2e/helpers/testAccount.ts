import { randomUUID } from "node:crypto";

import type { APIRequestContext } from "@playwright/test";

export const createTestAccount = async (request: APIRequestContext) => {
  const account = {
    name: "Playwright Test User",
    email: `playwright-${randomUUID()}@example.com`,
    password: "Playwright-test-password-123!"
  };

  const response = await request.post(
  "http://localhost:5002/api/auth/register",
  {
    headers: {
      Origin: "http://localhost:5174"
    },
    data: account
  }
);

if (response.status() !== 201) {
  throw new Error(`Test account registration failed: ${response.status()}`);
}

return account;
};

export const deleteTestAccount = async (
  request: APIRequestContext,
  account: { email: string; password: string }
) => {
  const loginResponse = await request.post(
    "http://localhost:5002/api/auth/login",
    {
      headers: {
        Origin: "http://localhost:5174"
      },
      data: account
    }
  );

  if (loginResponse.status() !== 200) {
    throw new Error("Could not sign in to clean up the test account.");
  }

  const deleteResponse = await request.delete(
  "http://localhost:5002/api/users/me",
  {
    headers: {
      Origin: "http://localhost:5174"
    },
    data: {
      password: account.password
    }
  }
);

if (deleteResponse.status() !== 200) {
  throw new Error("Could not delete the disposable test account.");
}
};
