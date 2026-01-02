import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { LearnerExamSubmission } from "@/services/learner-exam-submissions-api";
import { Calendar } from "lucide-react";
import { format } from "date-fns";
import { useRouter } from "next/navigation";

interface AssessmentSubmissionCardProps {
  submission: LearnerExamSubmission;
}

export function AssessmentSubmissionCard({
  submission,
}: AssessmentSubmissionCardProps) {
  const router = useRouter();

  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), "dd MMM yyyy");
    } catch {
      return dateString;
    }
  };

  const handleView = () => {
    router.push(`/exams/assessment-submissions/${submission.instanceId}`);
  };

  const isGraded = submission.status === "Graded";

  return (
    <Card className="w-full border border-gray-200 rounded-lg bg-white shadow-none">
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h3 className="text-base font-semibold text-gray-900 mb-1">
              {submission.examTitle}
            </h3>
            <p className="text-sm text-gray-500">{submission.assessmentType}</p>
          </div>
          <span
            className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${
              isGraded
                ? "bg-[#EAF7EF] text-[#4AA46A]"
                : "bg-[#FFF4D6] text-[#F0B429]"
            }`}
          >
            {submission.status}
          </span>
        </div>

        <div className="space-y-2 mb-4">
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">Total Score:</span>
            <span className="font-medium text-gray-900">
              {submission.grade || "-"}
            </span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">Grade:</span>
            <span className="font-medium text-gray-900">
              {submission.grade ? `Grade ${submission.grade}` : "-"}
            </span>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Calendar className="h-4 w-4" />
            <span>Submitted on {formatDate(submission.submittedAt)}</span>
          </div>
        </div>

        {isGraded && (
          <Button
            onClick={handleView}
            className="w-full bg-gradient-to-r from-[#155BE9] to-[#BD23EF] hover:from-[#155BE9]/90 hover:to-[#BD23EF]/90 text-white"
          >
            View
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

