import Button from "../../../components/ui/Button";
import { useBreakpoint } from "../../../utils/useBreakpoint";

type ApplicationFormActionsProps = {
  isSubmitting: boolean;
  newOrEdit: "new" | "edit";
  onCancel: () => void;
};

const ApplicationFormActions = ({
  isSubmitting,
  newOrEdit,
  onCancel
}: ApplicationFormActionsProps) => {
  const isTabletUp = useBreakpoint("md");
  const isMobile = !isTabletUp;

  const submitButton = (<Button
        type="submit"
        size={isMobile ? "lg" : "md"}
        disabled={isSubmitting}
        className="w-full px-2 py-6 lg:px-4"
      >
        {isSubmitting
          ? "Submitting..."
          : newOrEdit === "new"
            ? "Add Application"
            : "Update Application"}
      </Button>);

      const cancelButton = (<Button
        type="button"
        size={isMobile ? "lg" : "md"}
        variant="secondary"
        onClick={onCancel}
        className="w-full px-2 py-6 lg:px-4"
      >
        Cancel
      </Button>);

  return (
    <div className="flex flex-col w-full justify-between md:flex-row md:justify-end md:items-center gap-2 lg:gap-3 mt-4 md:leading-6">
      {isMobile ? (
        <>
        {submitButton}
        {cancelButton}
        </>
      ) : (
        <>
        {cancelButton}
        {submitButton}
        </>
      )}
     
    </div>
  );
};

export default ApplicationFormActions;
