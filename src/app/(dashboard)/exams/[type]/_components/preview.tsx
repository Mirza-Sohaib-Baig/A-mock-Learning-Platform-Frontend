import { ExamSummary } from "./exam-summary";
import { ProblemPreview } from "./problem-preview";

export default function Preview() {
  return (
    <div className="flex flex-col gap-4 md:gap-6 w-full">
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
    </div>
  );
}
