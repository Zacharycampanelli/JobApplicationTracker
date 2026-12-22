import { MemoryRouter } from "react-router";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { toast } from "sonner";
import { beforeEach, describe, expect, test, vi } from "vitest";

import { ApiError } from "../../../api/api";
import { downloadResume } from "../resumeApi";
import SingleResume from "./SingleResume";
import type { Resume } from "../../../types/types";

vi.mock("../resumeApi", () => ({
  downloadResume: vi.fn(),
  deleteResume: vi.fn()
}));

vi.mock("sonner", () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn()
  }
}));

const mockedDownloadResume = vi.mocked(downloadResume);

const resume: Resume = {
  id: 1,
  name: "test-resume.pdf",
  fileUrl: "/uploads/test-resume.pdf",
  mimeType: "application/pdf",
  userId: 1,
  createdAt: "2026-12-01T12:00:00Z",
  applications: [],
  user: {
    id: 1,
    name: "Test User",
    email: "test@example.com",
    createdAt: "2026-12-01T12:00:00Z",
    updatedAt: "2026-12-01T12:00:00Z",
    applications: [],
    resumes: []
  }
};

describe("SingleResume downloads", () => {
  beforeEach(() => {
    mockedDownloadResume.mockReset();
    vi.mocked(toast.error).mockClear();
  });

  test("shows a friendly message when the session expires", async () => {
    const user = userEvent.setup();

    mockedDownloadResume.mockRejectedValue(new ApiError("Unauthorized", 401));

    render(
      <MemoryRouter>
        <SingleResume resume={resume} selected={false} />
      </MemoryRouter>
    );
    
    await user.click(
      screen.getByRole("button", { name: "Download test-resume.pdf" })
    );

    expect(toast.error).toHaveBeenCalledWith(
      "Your session has expired. Please sign in again."
    );
  });
 
  test("shows a friendly message when the resume is missing", async () => {
    const user = userEvent.setup();

    mockedDownloadResume.mockRejectedValue(new ApiError("Not found", 404));

    render(
      <MemoryRouter>
        <SingleResume resume={resume} selected={false} />
      </MemoryRouter>
    );

    await user.click(
      screen.getByRole("button", { name: "Download test-resume.pdf" })
    );

    expect(toast.error).toHaveBeenCalledWith(
      "This resume is no longer available. Refresh the page and try again."
    );
  });
 
  test("shows a friendly message when the download request fails", async () => {
    const user = userEvent.setup();

    mockedDownloadResume.mockRejectedValue(new Error("Failed to fetch"));

    render(
      <MemoryRouter>
        <SingleResume resume={resume} selected={false} />
      </MemoryRouter>
    );

    await user.click(
      screen.getByRole("button", { name: "Download test-resume.pdf" })
    );

    expect(toast.error).toHaveBeenCalledWith(
      "Unable to download your résumé. Please try again."
    );

    expect(screen.getByRole("button", { name: "Download test-resume.pdf" })).toBeEnabled();
  });
});
