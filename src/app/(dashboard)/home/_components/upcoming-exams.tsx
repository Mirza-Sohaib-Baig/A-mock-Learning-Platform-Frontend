import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ChevronRight } from "lucide-react";

interface Exam {
  courseName: string;
  time: string;
  color: string;
}

interface UpcomingExamsProps {
  exams: Exam[];
}

export function UpcomingExams({ exams }: UpcomingExamsProps) {
  return (
    <Card>
      <CardHeader className="pb-2 lg:pb-3">
        <CardTitle className="text-base lg:text-lg">Upcoming Exam</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2 lg:space-y-3">
        {exams.map((exam, index) => (
          <div
            key={index}
            className="flex items-center justify-between p-2 lg:p-3 border-l-4 rounded"
            style={{
              borderLeftColor: exam.color,
              backgroundColor:
                exam.color === "#3b82f6"
                  ? "#eff6ff"
                  : exam.color === "#8b5cf6"
                  ? "#f3e8ff"
                  : "#f0fdf4",
            }}
          >
            <div className="flex-1">
              <div className="font-medium text-xs lg:text-sm">
                {exam.courseName}
              </div>
              <div className="text-xs text-gray-500">{exam.time}</div>
            </div>
            <ChevronRight className="h-3 w-3 lg:h-4 lg:w-4 text-gray-400" />
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
