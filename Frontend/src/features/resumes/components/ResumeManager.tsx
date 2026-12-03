import { useRef } from "react";
import { toast } from "sonner";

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
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    try {
      const file = event.target.files?.[0];
      if (!file) {
        return;
      }
      const formData = new FormData();
      formData.append("resume", file);
      await uploadResume(formData);
      toast.success("Resume uploaded!");
      await onResumesChanged();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to upload resume"
      );
    }
  };

  const uploadButton = (
    <>
      <Button
        type="button"
        variant="secondary"
        onClick={() => fileInputRef.current?.click()}
        className="
          h-auto min-h-24 w-full
          flex-col gap-3
          border border-dashed border-outline-variant
          bg-surface-container-lowest px-4 py-5
          text-body-md text-on-surface-secondary
          transition-[background-color,border-color,color] duration-150
          hover:border-primary
          hover:bg-primary-container/40
          hover:text-primary
        "
      >
        <Add aria-hidden="true" className="fill-current" />

        <span className="max-w-36 text-center">Upload New Asset Version</span>
      </Button>
      <input
        type="file"
        ref={fileInputRef}
        className="hidden"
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
