import path from "node:path";

import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import helmet from "helmet";

import { prisma } from "./lib/prisma";
import routes from "./routes";

const frontendUrl = process.env.FRONTEND_URL ?? "http://localhost:5173";

const app = express();

app.set("trust proxy", 1);

app.use(
  helmet({
    crossOriginResourcePolicy: {
      policy: "cross-origin",
    },
  }),
);

app.use(
  cors({
    credentials: true,
    origin: (origin, callback) => {
      if (!origin || origin === frontendUrl) {
        callback(null, true);

        return;
      }

      callback(null, false);
    },
  }),
);

app.use(express.json());

app.use(cookieParser());

app.use("/uploads/avatars", express.static(path.join(process.cwd(), "uploads", "avatars")));

app.use(routes);

app.get("/api/health", async (_req, res) => {
  try {
    await prisma.$connect();

    res.json({
      status: "ok",
      database: "connected",
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      status: "error",
      database: "not connected",
    });
  }
});

app.use((_req, res) => {
  res.status(404).json({
    error: "We couldn't find that endpoint. Please check the URL and try again.",
  });
});

export default app;
