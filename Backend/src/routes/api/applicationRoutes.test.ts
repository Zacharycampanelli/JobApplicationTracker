import jwt from "jsonwebtoken";
import request from "supertest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import app from "../../app";

const { findUserMock, findApplicationMock, updateApplicationMock, createActivityMock, transactionMock } = vi.hoisted(() => ({
    findUserMock: vi.fn(),
    findApplicationMock: vi.fn(),
    updateApplicationMock: vi.fn(),
    createActivityMock: vi.fn(),
    transactionMock: vi.fn()
}));

vi.mock("../../lib/prisma", () => ({
    prisma: {
        user: {
            findUnique: findUserMock
        },
        jobApplication: {
            findFirst: findApplicationMock,
            update: updateApplicationMock
        },
        applicationActivity: {
            create: createActivityMock
        },
        $transaction: transactionMock
    }
}));

describe("Application routes", () => {
    beforeEach(() => {
        vi.resetAllMocks();
        vi.stubEnv("JWT_SECRET", "application-route-test-secret");
        vi.stubEnv("FRONTEND_URL", "http://localhost:5173");
    });

    afterEach(() => {
        vi.unstubAllEnvs();
    });

    it("rejects application requests without a session", async () => {
        const response = await request(app).get("/api/applications");

        expect(response.status).toBe(401)
    });

    it("returns 404 when an application is not accessible to the user", async () => {
        findUserMock.mockResolvedValue({ sessionVersion: 0 });
        findApplicationMock.mockResolvedValue(null);

        const token = jwt.sign(
            { userId: 1, sessionVersion: 0 },
            "application-route-test-secret"
        );

        const response = await request(app).get("/api/applications/example-application").set("Cookie", `authToken=${token}`);

        expect(response.status).toBe(404);
        expect(findApplicationMock).toHaveBeenCalledWith({
            where: {
                publicId: "example-application",
                userId: 1
            }
        })
    })

    it("rejects an invalid application status before the application lookup", async () => {
        findUserMock.mockResolvedValue({ sessionVersion: 0 });

        const token = jwt.sign(
            { userId: 1, sessionVersion: 0 },
            "application-route-test-secret"
        );

        const response = await request(app).patch("/api/applications/example-application/status").set("Cookie", `authToken=${token}`).set("Origin", "http://localhost:5173").send({ status: "INVALID" });

        expect(response.status).toBe(400);
        expect(findApplicationMock).not.toHaveBeenCalled();
    })
});