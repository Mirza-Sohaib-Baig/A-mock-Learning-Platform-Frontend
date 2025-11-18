import { Skeleton } from "@/components/ui/skeleton";
import { CheckCircle, Clock, FileText, RotateCcw, Target } from "lucide-react";
import React from "react";

interface ExamSummaryProps {
  duration?: string;
  problems?: string;
  maxMarks?: string;
  passingScore?: string;
  attempts?: string;
  isLoading?: boolean;
  hideMaxMarks?: boolean;
  hidePassingScore?: boolean;
  hideAttempts?: boolean;
}

export function ExamSummary({
  duration = "30 minutes",
  problems = "01",
  maxMarks = "20",
  passingScore = "70%",
  attempts = "Unlimited",
  isLoading = false,
  hideMaxMarks = false,
  hidePassingScore = false,
  hideAttempts = false,
}: ExamSummaryProps) {
  const summaryItems = [
    {
      icon: Clock,
      value: duration,
      label: "Duration",
      bgColor: "bg-gradient-to-br from-blue-500 to-purple-600",
      iconColor: "text-white",
    },
    {
      icon: FileText,
      value: problems,
      label: "Problems",
      bgColor: "bg-green-100",
      iconColor: "text-green-600",
    },
    {
      icon: CheckCircle,
      value: maxMarks,
      label: "Max. Marks",
      bgColor: "bg-orange-100",
      iconColor: "text-orange-600",
      hidden: hideMaxMarks,
    },
    {
      icon: Target,
      value: passingScore,
      label: "Passing Score",
      bgColor: "bg-purple-100",
      iconColor: "text-purple-600",
      hidden: hidePassingScore,
    },
    {
      icon: RotateCcw,
      value: attempts,
      label: "No. of Attempts",
      bgColor: "bg-cyan-100",
      iconColor: "text-cyan-600",
      hidden: hideAttempts,
    },
  ].filter(item => !item.hidden);

  return (
    <div className="w-full mt-4">
      <h3 className="text-sm font-semibold text-black mb-6 font-poppins">
        Summary
      </h3>
      <div className="border border-gray-200 rounded-lg bg-white p-4 md:p-10">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 md:gap-0">
          {summaryItems.map((item, index) => (
            <React.Fragment key={index}>
              <div className="flex items-center w-full md:w-auto">
                <div className="flex items-center gap-4">
                  <div
                    className={`w-10 h-10 md:w-12 md:h-12 rounded-full flex items-center justify-center ${item.bgColor}`}
                  >
                    <item.icon
                      className={`w-5 h-5 md:w-6 md:h-6 ${item.iconColor}`}
                    />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-black font-poppins">
                      {isLoading ? <Skeleton className="h-4 w-16" /> : item.value}
                    </div>
                    <div className="text-xs text-gray-600 font-poppins">
                      {item.label}
                    </div>
                  </div>
                </div>
              </div>
              {index < summaryItems.length - 1 && (
                <div className="hidden md:block w-px h-12 bg-gray-300 mx-6 lg:mx-10" />
              )}
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  );
}
