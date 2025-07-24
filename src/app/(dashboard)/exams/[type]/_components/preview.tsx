import { ExamSummary } from "./exam-summary";
import { ProblemPreview } from "./problem-preview";
import { ActionButtons } from "./action-buttons";

export default function Preview() {
  const handleBack = () => {
    // Handle back navigation
    console.log("Back clicked");
  };

  const handleSubmit = () => {
    // Handle submit
    console.log("Submit clicked");
  };

  return (
    <div className="flex flex-col gap-6 w-full max-w-5xl">
      {/* Summary Section */}
      <ExamSummary
        duration="30 minutes"
        problems="01"
        maxMarks="20"
        passingScore="70%"
        attempts="Unlimited"
      />

      {/* Problem Preview Section */}
      <ProblemPreview />

      {/* Action Buttons */}
      <ActionButtons
        onBack={handleBack}
        onSubmit={handleSubmit}
        backLabel="Back"
        submitLabel="Submit"
      />
    </div>
  );
}
