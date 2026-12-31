import { unlink } from "node:fs/promises";
import path from "node:path";

import { Response } from "express";

import {
  AUTH_COOKIE_NAME,
  getAuthCookieOptions,
} from "../config/authCookie";
import { prisma } from "../lib/prisma";
import type { AuthRequest } from "../middleware/authMiddleware";
import { processFileDeletionTask } from "../services/fileCleanupService";
import { comparePassword } from "../utils/hash";

export const updateUser = async (req: AuthRequest, res: Response) => {
  const userId = req.user?.userId;

  if (!userId) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const { name, summary, title, location, website, linkedin } = req.body;

  if (!name) {
    return res.status(400).json({ error: "Name is required" });
  }

  try {
    await prisma.user.update({
      where: { id: userId },
      data: { name },
    });

    await prisma.userProfile.upsert({
      where: { userId },
      update: {
        summary,
        title,
        location,
        website,
        linkedin,
      },
      create: {
        userId,
        summary,
        title,
        location,
        website,
        linkedin,
      },
    });

    const updatedUser = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
        updatedAt: true,
        profile: {
          select: {
            id: true,
            userId: true,
            summary: true,
            title: true,
            location: true,
            website: true,
            linkedin: true,
            createdAt: true,
            updatedAt: true,
            avatarUrl: true,
          },
        },
        preferences: {
          select: {
            id: true,
            userId: true,
            publicProfileEnabled: true,
            autoStatusUpdatesEnabled: true,
            themePreference: true,
            defaultResumeId: true,
            createdAt: true,
            updatedAt: true,
          },
        },
      },
    });

    res.json(updatedUser);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to update user" });
  }
};

export const uploadAvatar = async (req: AuthRequest, res: Response) => {
  const userId = req.user?.userId;
  const avatarUrl = `/uploads/avatars/${req.file?.filename}`;

  if (!userId) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  if (!req.file) {
    return res.status(400).json({ error: "Avatar is required" });
  }

  let avatarSaved = false;

  try {
    const existingProfile = await prisma.userProfile.findUnique({
      where: { userId },
      select: { avatarUrl: true },
    });

    await prisma.userProfile.upsert({
      where: { userId },
      update: { avatarUrl },
      create: { userId, avatarUrl },
    });

    avatarSaved = true;

    if (existingProfile?.avatarUrl) {
      const oldAvatarPath = path.join(process.cwd(), "uploads", "avatars", path.basename(existingProfile.avatarUrl));

      try {
        await unlink(oldAvatarPath);
      } catch (cleanupError) {
        console.error("Failed to remove old avatar file:", cleanupError);
      }
    }

    const updatedUserWithAvatar = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
        updatedAt: true,
        profile: {
          select: {
            id: true,
            userId: true,
            summary: true,
            title: true,
            location: true,
            website: true,
            linkedin: true,
            createdAt: true,
            updatedAt: true,
            avatarUrl: true,
          },
        },
        preferences: {
          select: {
            id: true,
            userId: true,
            publicProfileEnabled: true,
            autoStatusUpdatesEnabled: true,
            themePreference: true,
            defaultResumeId: true,
            createdAt: true,
            updatedAt: true,
          },
        },
      },
    });

    res.json(updatedUserWithAvatar);
  } catch (error) {
    console.error(error);

    if (!avatarSaved) {
      try {
        await unlink(req.file.path);
      } catch (cleanupError) {
        console.error("Failed to remove unsaved avatar file:", cleanupError);
      }
    }

    res.status(500).json({ error: "Failed to upload avatar" });
  }
};

export const updateUserPreferences = async (req: AuthRequest, res: Response) => {
  const userId = req.user?.userId;

  if (!userId) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const { publicProfileEnabled, autoStatusUpdatesEnabled, themePreference } = req.body;

  try {
    const updatedPreferences = await prisma.userPreferences.upsert({
      where: { userId },
      update: {
        publicProfileEnabled,
        autoStatusUpdatesEnabled,
        themePreference,
      },
      create: {
        userId,
        publicProfileEnabled,
        autoStatusUpdatesEnabled,
        themePreference,
      },
    });

    res.json(updatedPreferences);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to update user preferences" });
  }
};

export const updateDefaultResume = async (req: AuthRequest, res: Response) => {
  const userId = req.user?.userId;

  if (!userId) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const { resumeId } = req.body;

  try {
    if (resumeId !== null) {
      const resume = await prisma.resume.findFirst({
        where: {
          id: resumeId,
          userId,
        },
      });

      if (!resume) {
        return res.status(404).json({ error: "Resume not found" });
      }
    };

    const updatedPreferences = await prisma.userPreferences.upsert({
      where: { userId },
      update: {
        defaultResumeId: resumeId,
      },
      create: {
        userId,
        defaultResumeId: resumeId,
      },
    });

    return res.json(updatedPreferences);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to update default resume" });
  }
};

export const deleteAccount = async (req: AuthRequest, res: Response) => {
  const userId = req.user?.userId;
  const password = req.body.password;

  if (!userId) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  if (!password) {
    return res.status(400).json({ error: "Password is required" });
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        resumes: {
          select: {
            fileUrl: true,
          },
        },
        profile: {
          select: {
            avatarUrl: true,
          },
        },
      },
    });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    const isPasswordValid = await comparePassword(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({ error: "Invalid password" });
    }

    const resumePaths = user.resumes.map((resume) => resume.fileUrl);
    const avatarUrl = user.profile?.avatarUrl;

    const avatarPath = avatarUrl ? path.join(process.cwd(), "uploads", "avatars", path.basename(avatarUrl),) : null;

    const filePaths = [...resumePaths];

    if (avatarPath) {
      filePaths.push(avatarPath);
    }

    const cleanupTasks = await prisma.$transaction(async (tx) => {
      const tasks = [];

      for (const filePath of filePaths) {
        const task = await tx.fileDeletionTask.create({
          data: {
            filePath,
          },
        });

        tasks.push(task);
      }

      await tx.user.delete({
        where: { id: userId },
      });

      return tasks;
    });

    let cleanupPending = false;

    for (const task of cleanupTasks) {
      try {
        await processFileDeletionTask(task);
      } catch (error) {
        cleanupPending = true;
        console.error(`File cleanup task ${task.id} failed:`, error);
      }
    }

    res.clearCookie(AUTH_COOKIE_NAME, getAuthCookieOptions());

    return res.status(200).json({
      message: cleanupPending ? "Account deleted. Some file cleanup is pending." : "Account deleted successfully", cleanupPending,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to delete account" });
  }
};
