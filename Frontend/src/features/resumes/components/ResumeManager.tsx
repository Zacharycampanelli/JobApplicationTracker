import { useRef, useState } from "react";
import { toast } from "sonner";
import { twMerge } from "tailwind-merge";

import Add from "../../../assets/images/add.svg?react";
import ResumeIcon from "../../../assets/images/resume.svg?react";
import EmptyState from "../../../components/shared/EmptyState";
import ErrorState from "../../../components/shared/ErrorState";
import LoadingState from "../../../components/shared/LoadingState";
import Button from "../../../components/ui/Button";
import Card from "../../../components/ui/Card";
import type { Resume } from "../../../types/types";
import { uploadResume } from "../resumeApi";
import SingleResume from "./SingleResume";

type ResumeManagerProps = {
  isLoading: boolean;
  error: string;
  empty: boolean;
  resumes: Resume[];
  onResumesChanged: () => void;
  selectedResumeId?: number;
  onSelectResume?: (resumeId: number) => void;
};

const ResumeManager = ({
  isLoading,
  error,
  empty,
  resumes,
  onResumesChanged,
  selectedResumeId,
  onSelectResume
}: ResumeManagerProps) => {
  const [isUploading, setIsUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUpload = async (file: File) => {
    if (isUploading) return;

    const allowedExtensions = [".pdf", ".doc", ".docx"];
    const fileName = file.name.toLowerCase();
    const isAllowed = allowedExtensions.some((type) => fileName.endsWith(type));

    if (!isAllowed) {
      toast.error("Please upload a PDF, DOC, or DOCX file.");

      return;
    }

    const maxFileSize = 5 * 1024 * 1024;

    if (file.size > maxFileSize) {
      toast.error("Please choose a file no larger than 5 MB.");

      return;
    }

    setIsUploading(true);

    try {
      const formData = new FormData();
      formData.append("resume", file);
      await uploadResume(formData);
      toast.success("Resume uploaded!");
      await onResumesChanged();
    } catch {
      toast.error("Unable to upload your résumé. Please try again.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    await handleUpload(file);
  };

  const handleDrop = async (event: React.DragEvent<HTMLButtonElement>) => {
    event.preventDefault();
    setIsDragging(false);

    const droppedFile = event.dataTransfer.files?.[0];

    if (!droppedFile) return;

    await handleUpload(droppedFile);
  };

  const uploadButton = (
    <>
      <Button
        type="button"
        variant="secondary"
        onClick={() => fileInputRef.current?.click()}
        onDrop={handleDrop}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null))
            setIsDragging(false);
        }}
        disabled={isUploading}
        aria-busy={isUploading}
        className={twMerge(
          `
          h-auto min-h-24 w-full
          flex-col gap-3
          border border-dashed border-outline-variant
          bg-surface-container-lowest px-4 py-5
          text-body-md text-on-surface-secondary
          transition-[background-color,border-color,color] duration-150
          hover:border-primary
          hover:bg-primary-container/40
          hover:text-primary
        `,
          isDragging && "border-primary bg-primary-container/40 text-primary"
        )}
      >
        <Add aria-hidden="true" className="fill-current" />

        <span className="max-w-36 text-center">
          {isUploading
            ? "Uploading résumé…"
            : isDragging
              ? "Drop résumé here"
              : "Upload résumé or drag it here"}
        </span>
      </Button>
      <input
        type="file"
        ref={fileInputRef}
        className="hidden"
        disabled={isUploading}
        accept=".pdf,.doc,.docx"
        onChange={handleFileChange}
      />
    </>
  );

  return (
    <>
      <span className="flex text-on-surface-variant text-status items-center text-start gap-4 text-card-title py-4">
        <ResumeIcon fill="#66757d" />
        <h3 className="text-card-title text-on-surface-variant">
          Resume Library
        </h3>
      </span>
      <Card className="bg-surface-container md:col-span-2">
        <div className="flex flex-col gap-5">
          {isLoading ? (
            <LoadingState message="Loading resumes..." compact />
          ) : error ? (
            <ErrorState message={error} compact />
          ) : empty ? (
            <EmptyState
              title="No resumes uploaded"
              description="Upload your first resume to begin tracking your applications."
              action={uploadButton}
              compact={true}
            />
          ) : (
            <div className="flex flex-col gap-4 md:grid md:grid-cols-2 xl:grid-cols-3">
              {resumes &&
                resumes.map((resume) => (
                  <SingleResume
                    key={resume.id}
                    resume={resume}
                    selected={selectedResumeId === resume.id}
                    onClick={() => onSelectResume?.(resume.id)}
                    deletable
                    onDeleteSuccess={onResumesChanged}
                  />
                ))}
              {uploadButton}
            </div>
          )}
        </div>
      </Card>
    </>
  );
};

export default ResumeManager;
