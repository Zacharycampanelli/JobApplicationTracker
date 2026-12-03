import { lazy, Suspense, useState } from "react";
import type React from "react";
import { toast } from "sonner";
import { twMerge } from "tailwind-merge";

import { API_URL } from "../../../api/api";
import DownloadIcon from "../../../assets/images/download.svg?react";
import PreviewIcon from "../../../assets/images/preview.svg?react";
import SelectInput from "../../../assets/images/selectInput.svg?react";
import SelectedInput from "../../../assets/images/selectedInput.svg?react";
import Button from "../../../components/ui/Button";
import Card from "../../../components/ui/Card";
import LoadingState from "../../../components/shared/LoadingState";
import Modal from "../../../components/ui/Modal";
import type { Resume } from "../../../types/types";
import { deleteResume } from "../resumeApi";

const ResumePreview = lazy(() => import("./ResumePreview"));

type SingleResumeProps = {
  resume: Resume;
  selected: boolean;
  onClick?: () => void;
  deletable?: boolean;
  onDeleteSuccess?: () => void;
};

const formatResumeDate = (createdAt: string) => {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric"
  }).format(new Date(createdAt));
};

const SingleResume = ({
  resume,
  selected,
  onClick,
  deletable = false,
  onDeleteSuccess
}: SingleResumeProps) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  const handleDelete = async (event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    try {
      await deleteResume(resume.id);
      toast.success("Resume deleted!");
      await onDeleteSuccess?.();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to delete resume"
      );
    }
  };

  return (
    <Card
      className={twMerge(
        "flex w-full items-center gap-4 rounded-card",
        "bg-surface-container-lowest px-4 py-4 text-left shadow-menu",
        "transition-[background-color,box-shadow] duration-150",
        "hover:bg-surface-container-high hover:shadow-raised",
        "focus-within:ring-2 focus-within:ring-focus",
        "focus-within:ring-offset-2 focus-within:ring-offset-surface-container",
        selected && "ring-2 ring-focus"
      )}
    >
      <button
        type="button"
        onClick={onClick}
        aria-pressed={selected}
        aria-label={`Select ${resume.name}`}
        className="
          flex min-w-0 flex-1 items-center gap-4 rounded-control text-left
          transition-colors duration-150
          focus-visible:outline-none
          focus-visible:ring-2
          focus-visible:ring-focus
        "
      >
        <span className="shrink-0 text-primary">
          {selected ? <SelectedInput /> : <SelectInput />}
        </span>
        <span className="flex min-w-0 flex-col">
          <span
            className="truncate text-body-md font-semibold text-on-surface"
            title={resume.name}
          >
            {resume.name}
          </span>
          <span className="text-label-md text-on-surface-secondary">
            Last updated {formatResumeDate(resume.createdAt)}
          </span>
        </span>
      </button>
      <div className="flex shrink-0 flex-col">
        {deletable && (
          <button
            onClick={handleDelete}
            type="button"
            aria-label={`Delete ${resume.name}`}
            className="
        flex size-9 shrink-0 items-center justify-center rounded-control
        text-xl text-on-surface-secondary
        transition-colors duration-150
        hover:bg-error-container/30 hover:text-error
        focus-visible:outline-none
        focus-visible:ring-2
        focus-visible:ring-error
        "
          >
            <span aria-hidden="true">×</span>
          </button>
        )}
        {resume.mimeType === "application/pdf" && (
          <Button
            type="button"
            variant="ghost"
            onClick={() => setIsModalOpen(true)}
            aria-label={`Preview ${resume.name}`}
            className="flex p-0 size-9 shrink-0 items-center justify-center rounded-control text-link hover:bg-surface-container-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
          >
            <PreviewIcon aria-hidden="true" className="size-5 shrink-0" />
          </Button>
        )}
        <a
          href={`${API_URL}/api/resumes/${resume.id}/download`}
          aria-label={`Download ${resume.name}`}
          className="flex size-9 shrink-0 items-center justify-center rounded-control text-link hover:bg-surface-container-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
        >
          <DownloadIcon aria-hidden="true" />
        </a>
      </div>
      <Modal
        title={resume.name}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        width="max-w-5xl"
        height="h-[90dvh]"
      >
        <Suspense fallback={<LoadingState message="Loading PDF viewer…" />}>
          <ResumePreview resumeId={resume.id} />
        </Suspense>
      </Modal>
    </Card>
  );
};

export default SingleResume;
