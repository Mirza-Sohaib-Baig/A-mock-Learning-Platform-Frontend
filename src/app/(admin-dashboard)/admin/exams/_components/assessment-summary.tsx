import { Clock, FileText } from "lucide-react";

interface AssessmentSummaryProps {
  totalQuestions: number;
  estimatedTime: number; // in minutes
}

export function AssessmentSummary({
  totalQuestions,
  estimatedTime,
}: AssessmentSummaryProps) {
  return (
    <div className="w-full mt-4">
      <h3 className="text-sm font-semibold text-black mb-6 font-poppins">Summary</h3>
      <div className="border border-gray-200 dark:border-border rounded-lg bg-white dark:bg-card p-4 md:p-10">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 md:gap-0">
          {/* Total Questions */}
          <div className="flex items-center w-full md:w-auto">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 md:w-12 md:h-12 rounded-full flex items-center justify-center bg-green-100">
                <FileText className="w-5 h-5 md:w-6 md:h-6 text-green-600" />
              </div>
              <div>
                <div className="text-sm font-semibold text-black font-poppins">
                  {totalQuestions}
                </div>
                <div className="text-xs text-gray-600 font-poppins">
                  Total Questions
                </div>
              </div>
            </div>
          </div>

          {/* Separator */}
          <div className="hidden md:block w-px h-12 bg-gray-300 mx-6 lg:mx-10" />

          {/* Estimated Time */}
          <div className="flex items-center w-full md:w-auto">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 md:w-12 md:h-12 rounded-full flex items-center justify-center bg-gradient-to-br from-blue-500 to-purple-600">
                <Clock className="w-5 h-5 md:w-6 md:h-6 text-white" />
              </div>
              <div>
                <div className="text-sm font-semibold text-black font-poppins">
                  {estimatedTime} minutes
                </div>
                <div className="text-xs text-gray-600 font-poppins">
                  Estimate Time to Complete
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

