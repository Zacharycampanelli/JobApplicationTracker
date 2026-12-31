import jwt from "jsonwebtoken";
import request from "supertest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import app from "../../app";
import { prisma } from "../../lib/prisma";
import { sendPasswordResetEmail } from "../../services/emailService";
import { generateToken } from "../../utils/generateToken";
import { comparePassword, hashPassword } from "../../utils/hash";

beforeEach(() => {
  vi.stubEnv("FRONTEND_URL", "http://localhost:5173");
});

afterEach(() => {
  vi.resetAllMocks();
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

vi.mock("../../services/emailService", () => ({
  sendPasswordResetEmail: vi.fn(),
}));

vi.mock("../../lib/prisma", () => ({
  prisma: {
    user: {
      findUnique: vi.fn(),
      update: vi.fn(),
    },
    passwordResetToken: {
      findUnique: vi.fn(),
      deleteMany: vi.fn(),
      create: vi.fn(),
    },
    $transaction: vi.fn(),
  },
}));

vi.mock("../../utils/hash", () => ({
  comparePassword: vi.fn(),
  hashPassword: vi.fn(),
}));

vi.mock("../../utils/generateToken", () => ({
  generateToken: vi.fn(),
}));

vi.mock("jsonwebtoken", async (importOriginal) => {
  const actual = await importOriginal<{ default: typeof jwt }>();

  return {
    ...actual,
    default: {
      ...actual.default,
      verify: vi.fn(),
    },
  };
});

describe("Authentication payload validation", () => {
  it.each([
    {
      description: "password is an array",
      endpoint: "/api/auth/register",
      body: { name: "Test User", email: "user@example.com", password: ["password"] },
      expectedError: "Name, email and password are required",
    },
    {
      description: "email is a number",
      endpoint: "/api/auth/login",
      body: { email: 8888888888, password: "passwordfifteen" },
      expectedError: "Email and password are required",
    },
    {
      description: "email is an object",
      endpoint: "/api/auth/forgot-password",
      body: { email: {} },
      expectedError: "Email is required",
    },
    {
      description: "password is null",
      endpoint: "/api/auth/reset-password",
      body: { token: "valid-token", password: null },
      expectedError: "Token and password are required",
    },
  ])("returns 400 for $description", async ({ endpoint, body, expectedError }) => {
    const response = await request(app).post(endpoint).set("Origin", "http://localhost:5173").send(body);

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ error: expectedError });
    expect(prisma.user.findUnique).not.toHaveBeenCalled();
  });
});

describe("POST /api/auth/register", () => {
  it("Expects a password with minimum length of 15 characters", async () => {
    const body = { name: "Test User", email: "user1@example.com", password: "shortat14chars" };

    const response = await request(app).post("/api/auth/register").set("Origin", "http://localhost:5173").send(body);

    expect(response.status).toBe(400);
    expect(prisma.user.findUnique).not.toHaveBeenCalled();
    expect(response.body).toEqual({ error: "Password must be at least 15 characters long" });
  });
});

describe("POST /api/auth/login", () => {
  it.each([
    {
      description: "an empty body",
      body: {},
    },
    {
      description: "missing password",
      body: { email: "user1@example.com" },
    },
    {
      description: "missing email",
      body: { password: "password1!" },
    },
  ])("returns 400 for $description", async ({ body }) => {
    const response = await request(app).post("/api/auth/login").set("Origin", "http://localhost:5173").send(body);

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ error: "Email and password are required" });
  });

  it("returns 401 for invalid credentials", async () => {
    const body = {
      email: "user1@example.com",
      password: "password1!",
    };

    vi.mocked(prisma.user.findUnique).mockResolvedValue(null);

    const response = await request(app).post("/api/auth/login").set("Origin", "http://localhost:5173").send(body);

    expect(response.status).toBe(401);
    expect(response.body).toEqual({ error: "Invalid credentials" });
    expect(prisma.user.findUnique).toHaveBeenCalledWith({
      where: {
        email: body.email,
      },
    });
  });

  it("returns 401 when the password is incorrect", async () => {
    const body = { email: "user1@example.com", password: "wrong-password" };

    const user = {
      id: 1,
      email: "user1@example.com",
      password: "stored-password-hash",
      name: "User 1",
      createdAt: new Date("2026-01-01"),
      updatedAt: new Date("2026-01-01"),
      sessionVersion: 3,
    };

    vi.mocked(prisma.user.findUnique).mockResolvedValue(user);
    vi.mocked(comparePassword).mockResolvedValue(false);

    const response = await request(app).post("/api/auth/login").set("Origin", "http://localhost:5173").send(body);

    expect(response.status).toBe(401);
    expect(response.body).toEqual({ error: "Invalid credentials" });
    expect(comparePassword).toHaveBeenCalledWith(body.password, user.password);
  });

  it.each([
    { environment: "test", secure: false },
    { environment: "production", secure: true },
  ])(
    "sets the correct cookie security in $environment",
    async ({ environment, secure }) => {
      vi.stubEnv("NODE_ENV", environment);
      const body = { email: "user1@example.com", password: "password1!" };

      const user = {
        id: 1,
        email: "user1@example.com",
        password: "password1!",
        name: "User 1",
        createdAt: new Date("2026-01-01"),
        updatedAt: new Date("2026-01-01"),
        sessionVersion: 3,
      };

      const token = "abc123";

      vi.mocked(prisma.user.findUnique).mockResolvedValue(user);
      vi.mocked(comparePassword).mockResolvedValue(true);
      vi.mocked(generateToken).mockReturnValue(token);

      const response = await request(app).post("/api/auth/login").set("Origin", "http://localhost:5173").send(body);

      expect(response.status).toBe(200);
      expect(response.body).toEqual({
        message: "Login successful",
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          createdAt: user.createdAt.toISOString(),
        },
      });
      expect(generateToken).toHaveBeenCalledWith(user.id, user.sessionVersion);
      expect(response.body).not.toHaveProperty("token");

      expect(response.headers["set-cookie"]).toEqual(
        expect.arrayContaining([
          expect.stringContaining(`authToken=${token}`),
        ]),
      );

      const cookies = response.headers["set-cookie"] as unknown as string[];
      const authCookie = cookies.find((cookie) =>
        cookie.startsWith("authToken="),
      );

      expect(authCookie).toContain("HttpOnly");
      expect(authCookie).toContain("SameSite=Lax");
      expect(authCookie).toContain("Path=/api");
      expect(authCookie).toContain("Max-Age=604800");

      expect(authCookie?.split("; ").includes("Secure")).toBe(secure);
    },
  );

  it("returns 500 when the user lookup fails", async () => {
    const body = {
      email: "user1@example.com",
      password: "password1!",
    };

    const databaseError = new Error("Database unavailable");

    const consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => { });

    vi.mocked(prisma.user.findUnique).mockRejectedValue(databaseError);

    const response = await request(app).post("/api/auth/login").set("Origin", "http://localhost:5173").send(body);

    expect(response.status).toBe(500);
    expect(response.body).toEqual({ error: "Failed to login" });
    expect(consoleErrorSpy).toHaveBeenCalledWith("Error logging in:", databaseError);
  });

  it("normalizes email with uppercase before logging in", async () => {
    const body = { email: " User1@Example.Com ", password: "password1!" };

    vi.mocked(prisma.user.findUnique).mockResolvedValue(null);

    const response = await request(app).post("/api/auth/login").set("Origin", "http://localhost:5173").send(body);

    expect(response.status).toBe(401);
    expect(response.body).toEqual({ error: "Invalid credentials" });
    expect(prisma.user.findUnique).toHaveBeenCalledWith({ where: { email: "user1@example.com" } });
  });
});

describe("GET /api/auth/me", () => {
  it("returns 401 when no authorization token is provided", async () => {
    const response = await request(app).get("/api/auth/me");

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      error: "Not authorized, no token provided",
    });
  });

  it("returns 401 when an invalid authorization token is provided", async () => {
    vi.mocked(jwt.verify).mockImplementation(() => {
      throw new jwt.JsonWebTokenError("jwt malformed");
    });
    const consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => { });
    const response = await request(app).get("/api/auth/me").set("Cookie", "authToken=invalid-token");

    expect(response.status).toBe(401);
    expect(response.body).toEqual({ error: "Not authorized, token failed" });
    expect(consoleErrorSpy).toHaveBeenCalled();
  });

  it("returns 401 when the authenticated user no longer exists", async () => {
    vi.mocked(jwt.verify).mockImplementation(() => ({ userId: 1, sessionVersion: 0 }));
    vi.mocked(prisma.user.findUnique).mockResolvedValue(null);

    const response = await request(app).get("/api/auth/me").set("Cookie", "authToken=valid-token");

    expect(response.status).toBe(401);
    expect(response.body).toEqual({ error: "Not authorized, user not found" });
    expect(prisma.user.findUnique).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 1 },
      }),
    );
  });

  it("returns the authenticated user", async () => {
    vi.mocked(jwt.verify).mockImplementation(() => ({ userId: 1, sessionVersion: 0 }));
    const user = {
      id: 1,
      name: "User 1",
      email: "user1@example.com",
      createdAt: new Date("2026-01-01"),
      updatedAt: new Date("2026-01-02"),
      profile: null,
      preferences: null,
    };
    vi.mocked(prisma.user.findUnique)
      .mockResolvedValueOnce({ sessionVersion: 0 } as never)
      .mockResolvedValueOnce(user as never);

    const response = await request(app).get("/api/auth/me").set("Cookie", "authToken=valid-token");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      id: user.id,
      name: user.name,
      email: user.email,
      createdAt: user.createdAt.toISOString(),
      updatedAt: user.updatedAt.toISOString(),
      profile: user.profile,
      preferences: user.preferences,
    });
    expect(prisma.user.findUnique).toHaveBeenCalledWith(expect.objectContaining({ where: { id: 1 } }));
  });

  it("returns 500 when user lookup fails", async () => {
    vi.mocked(jwt.verify).mockImplementation(() => ({ userId: 1, sessionVersion: 0 }));
    const databaseError = new Error("Error fetching current user");
    const consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => { });

    vi.mocked(prisma.user.findUnique)
      .mockResolvedValueOnce({ sessionVersion: 0 } as never)
      .mockRejectedValueOnce(databaseError);

    const response = await request(app).get("/api/auth/me").set("Cookie", "authToken=valid-token");

    expect(response.status).toBe(500);
    expect(response.body).toEqual({ error: "Failed to fetch user" });
    expect(consoleErrorSpy).toHaveBeenCalledWith("Error fetching current user:", databaseError);
  });

  it("returns 401 when the session version no longer matches", async () => {
    vi.mocked(jwt.verify).mockImplementation(() => ({ userId: 1, sessionVersion: 0 }));
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce({ sessionVersion: 1 } as never);

    const response = await request(app).get("/api/auth/me").set("Cookie", "authToken=valid-token");

    expect(response.status).toBe(401);
    expect(response.body).toEqual({ error: "Not authorized, session has expired" });
    expect(prisma.user.findUnique).toHaveBeenCalledTimes(1);
  });
});

describe("POST /api/auth/reset-password", () => {
  it("updates the password and increments the session version", async () => {
    const body = {
      token: "token-123",
      password: "new-password-12345!",
    };

    vi.mocked(prisma.passwordResetToken.findUnique).mockResolvedValue({
      id: 1,
      userId: 1,
      tokenHash: "stored-token-hash",
      createdAt: new Date(),
      expiresAt: new Date(Date.now() + 15 * 60 * 1000),
    });

    vi.mocked(hashPassword).mockResolvedValue("new-password-hash!");

    vi.mocked(prisma.$transaction).mockResolvedValue([]);
    const response = await request(app).post("/api/auth/reset-password").set("Origin", "http://localhost:5173").send(body);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ message: "Password reset successful" });
    expect(hashPassword).toHaveBeenCalledWith(body.password);
    expect(prisma.user.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 1 },
        data: {
          password: "new-password-hash!",
          sessionVersion: { increment: 1 },
        },
      }),
    );
    expect(prisma.passwordResetToken.deleteMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { userId: 1 },
      }),
    );
  });
});

describe("POST /api/auth/forgot-password", () => {
  it("requests cleanup of tokens that expired before now", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    const now = new Date("2026-09-17T12:00:00Z");
    vi.setSystemTime(now);

    try {
      vi.mocked(prisma.user.findUnique).mockResolvedValue({
        id: 1,
        email: "user1@example.com",
      } as never);

      const response = await request(app)
        .post("/api/auth/forgot-password")
        .set("Origin", "http://localhost:5173")
        .send({ email: "user1@example.com" });

      expect(response.status).toBe(200);
      expect(prisma.passwordResetToken.deleteMany).toHaveBeenCalledWith({
        where: {
          expiresAt: { lt: now },
        },
      });
      expect(prisma.passwordResetToken.create).toHaveBeenCalledTimes(1);
    } finally {
      vi.useRealTimers();
    }
  });

  it("allows a retry after the reset email fails", async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValue({
      id: 1,
      email: "user1@example.com",
    } as never);

    vi.mocked(sendPasswordResetEmail).mockRejectedValueOnce(
      new Error("Email provider unavailable"),
    );

    const response = await request(app)
      .post("/api/auth/forgot-password")
      .set("Origin", "http://localhost:5173")
      .send({ email: "user1@example.com" });

    expect(sendPasswordResetEmail).toHaveBeenCalledTimes(1);
    expect(response.status).toBe(500);
    expect(response.body).toEqual({ error: "Failed to request password reset" });

    vi.mocked(sendPasswordResetEmail).mockResolvedValueOnce({});
    const retryResponse = await request(app)
      .post("/api/auth/forgot-password")
      .set("Origin", "http://localhost:5173")
      .send({ email: "user1@example.com" });

    expect(sendPasswordResetEmail).toHaveBeenCalledTimes(2);
    expect(retryResponse.status).toBe(200);
    expect(retryResponse.body).toEqual({
      message: "If an account exists for that email, a reset link has been sent.",
    });
  });
});

describe("PATCH /api/auth/change-password", () => {
  it("does not change if an incorrect password is provided", async () => {
    vi.mocked(jwt.verify).mockImplementation(() => ({ userId: 1, sessionVersion: 0 }));

    const body = {
      oldPassword: "incorrect-password",
      newPassword: "new-password-12345!",
    };

    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce({ sessionVersion: 0 } as never).mockResolvedValueOnce({ id: 1, password: "stored-password-hash" } as never);

    vi.mocked(comparePassword).mockResolvedValue(false);

    const response = await request(app).patch("/api/auth/change-password").set("Origin", "http://localhost:5173").set("Cookie", "authToken=token-123").send(body);

    expect(response.status).toBe(401);
    expect(response.body).toEqual({ error: "Invalid credentials" });
    expect(prisma.$transaction).not.toHaveBeenCalled();
    expect(comparePassword).toHaveBeenCalledWith(body.oldPassword, "stored-password-hash");
  });

  it("updates the password and invalidates existing sessions", async () => {
    vi.mocked(jwt.verify).mockImplementation(() => ({ userId: 1, sessionVersion: 0 }));

    const body = {
      oldPassword: "current-password",
      newPassword: "new-password-12345!",
    };

    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce({ sessionVersion: 0 } as never).mockResolvedValueOnce({ id: 1, password: "stored-password-hash" } as never);

    vi.mocked(comparePassword).mockResolvedValue(true);
    vi.mocked(hashPassword).mockResolvedValue("new-password-hash!");
    vi.mocked(prisma.$transaction).mockResolvedValue([]);

    const response = await request(app).patch("/api/auth/change-password").set("Origin", "http://localhost:5173").set("Cookie", "authToken=token-123").send(body);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ message: "Password changed successfully" });
    expect(hashPassword).toHaveBeenCalledWith(body.newPassword);
    expect(prisma.user.update).toHaveBeenCalledWith({
      where: { id: 1 },
      data: {
        password: "new-password-hash!",
        sessionVersion: { increment: 1 },
      },
    });
    expect(prisma.passwordResetToken.deleteMany).toHaveBeenCalledWith({
      where: {
        userId: 1,
      },
    });

    expect(prisma.$transaction).toHaveBeenCalledTimes(1);
  });
});

describe("POST /api/auth/logout", () => {
  it("clears the auth cookie without requiring a valid session", async () => {
    const response = await request(app)
      .post("/api/auth/logout")
      .set("Origin", "http://localhost:5173");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      message: "Logged out successfully",
    });

    const cookies = response.headers["set-cookie"] as unknown as string[];
    const authCookie = cookies.find((cookie) =>
      cookie.startsWith("authToken="),
    );

    expect(authCookie).toContain("authToken=;");
    expect(authCookie).toContain("Path=/api");
    expect(authCookie).toContain(
      "Expires=Thu, 01 Jan 1970 00:00:00 GMT",
    );
    expect(jwt.verify).not.toHaveBeenCalled();
  });
});
