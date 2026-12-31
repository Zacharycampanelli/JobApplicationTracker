import jwt from "jsonwebtoken";
import request from "supertest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import app from "../../app";

const { findUserMock, findApplicationMock, updateApplicationMock, createActivityMock, transactionMock } = vi.hoisted(() => ({
    findUserMock: vi.fn(),
    findApplicationMock: vi.fn(),
    updateApplicationMock: vi.fn(),
    createActivityMock: vi.fn(),
    transactionMock: vi.fn(),
}));

vi.mock("../../lib/prisma", () => ({
    prisma: {
        user: {
            findUnique: findUserMock,
        },
        jobApplication: {
            findFirst: findApplicationMock,
            update: updateApplicationMock,
        },
        applicationActivity: {
            create: createActivityMock,
        },
        $transaction: transactionMock,
    },
}));

describe("Application routes", () => {
    beforeEach(() => {
        vi.resetAllMocks();
        transactionMock.mockImplementation(async (callback) => {
            return callback({
                jobApplication: {
                    update: updateApplicationMock,
                },
                applicationActivity: {
                    create: createActivityMock,
                },
            });
        });
        vi.stubEnv("JWT_SECRET", "application-route-test-secret");
        vi.stubEnv("FRONTEND_URL", "http://localhost:5173");
    });

    afterEach(() => {
        vi.unstubAllEnvs();
    });

    it("rejects application requests without a session", async () => {
        const response = await request(app).get("/api/applications");

        expect(response.status).toBe(401);
    });

    it("returns 404 when an application is not accessible to the user", async () => {
        findUserMock.mockResolvedValue({ sessionVersion: 0 });
        findApplicationMock.mockResolvedValue(null);

        const token = jwt.sign(
            { userId: 1, sessionVersion: 0 },
            "application-route-test-secret",
        );

        const response = await request(app).get("/api/applications/example-application").set("Cookie", `authToken=${token}`);

        expect(response.status).toBe(404);
        expect(findApplicationMock).toHaveBeenCalledWith({
            where: {
                publicId: "example-application",
                userId: 1,
            },
        });
    });

    it("rejects an invalid application status before the application lookup", async () => {
        findUserMock.mockResolvedValue({ sessionVersion: 0 });

        const token = jwt.sign(
            { userId: 1, sessionVersion: 0 },
            "application-route-test-secret",
        );

        const response = await request(app).patch("/api/applications/example-application/status").set("Cookie", `authToken=${token}`).set("Origin", "http://localhost:5173").send({ status: "INVALID" });

        expect(response.status).toBe(400);
        expect(findApplicationMock).not.toHaveBeenCalled();
    });

    it("updates an owned application back to APPLIED", async () => {
        const application = {
            id: 10,
            publicId: "example-application",
            userId: 1,
            title: "Junior Developer",
            company: "Example Company",
            status: "INTERVIEW",
            firstResponseAt: new Date("2026-12-01T12:00:00Z"),
            interviewAt: new Date("2026-12-02T12:00:00Z"),
            offerAt: null,
            rejectedAt: null,
        };

        findUserMock.mockResolvedValue({ sessionVersion: 0 });
        findApplicationMock.mockResolvedValue(application);
        const updatedApplication = {
            ...application,
            status: "APPLIED",
            firstResponseAt: null,
            interviewAt: null,
            offerAt: null,
            rejectedAt: null,
        };

        updateApplicationMock.mockResolvedValue(updatedApplication);
        createActivityMock.mockResolvedValue({});

        const token = jwt.sign(
            { userId: 1, sessionVersion: 0 },
            "application-route-test-secret",
        );

        const response = await request(app).patch("/api/applications/example-application/status").set("Cookie", `authToken=${token}`).set("Origin", "http://localhost:5173").send({ status: "APPLIED" });

        expect(response.status).toBe(200);
        expect(response.body).toEqual(updatedApplication);

        expect(findUserMock).toHaveBeenCalledTimes(1);
        expect(findApplicationMock).toHaveBeenCalledWith({
            where: {
                publicId: "example-application",
                userId: 1,
            },
        });
        expect(updateApplicationMock).toHaveBeenCalledWith({
            where: {
                publicId: "example-application",
            },
            data: {
                status: "APPLIED",
                firstResponseAt: null,
                interviewAt: null,
                offerAt: null,
                rejectedAt: null,
            },
        });

        expect(createActivityMock).toHaveBeenCalledWith({
            data: {
                type: "STATUS_CHANGE",
                title: application.title,
                company: application.company,
                userId: 1,
                applicationId: application.id,
                fromStatus: "INTERVIEW",
                toStatus: "APPLIED",
            },
        });
    });
});
