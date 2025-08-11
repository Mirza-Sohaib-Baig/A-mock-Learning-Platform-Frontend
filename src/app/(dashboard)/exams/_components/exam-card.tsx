import { GoogleCalendar } from "@/components/icons/google-calendar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import ScheduleExamDialog from "./schedule-exam-dialog";
import { StartExamButton } from "./start-exam-button";

interface ExamCardProps {
  courseTitle: string;
  examTitle: string;
  date: string;
  time: string;
  questions: number;
  instructions: string[];
}

export function ExamCard({
  courseTitle,
  examTitle,
  date,
  time,
  questions,
  instructions,
}: ExamCardProps) {
  return (
    <Card className="shadow-none p-0 rounded-lg gap-0">
      <CardHeader className="bg-gradient-faded text-foreground rounded-t-lg py-2 gap-0">
        <CardTitle className="capitalize text-base">{courseTitle}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-6">
          <div className="col-span-4 pr-4 border-r-2 border-dotted py-3 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h5 className="text-lg font-medium">{examTitle}</h5>
              <Button variant="outline">
                <GoogleCalendar />
                Add to calendar
              </Button>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-foreground">Questions</p>
              <p className="text-xs text-muted-foreground">
                Total {questions} questions
              </p>
            </div>
            <div className="space-y-1">
              <p>{instructions}</p>
              <ul className="list-disc list-inside text-xs text-muted-foreground pl-4">
                {instructions.map((instruction) => (
                  <li key={instruction}>{instruction}</li>
                ))}
              </ul>
            </div>
          </div>
          <div className="col-span-2 flex flex-col justify-center items-center gap-4">
            <div className="text-center">
              <p className="text-lg">{date}</p>
              <p className="text-lg font-medium">{time}</p>
              <p className="text-sm text-muted-foreground text-xs">
                Be online 15 minutes before start time
              </p>
            </div>
            <div className="flex items-center justify-center gap-2">
              <Button variant="outline">Cancel</Button>
              <ScheduleExamDialog
                title="Reschedule Exam"
                timeSlots={[
                  { label: "13 June | 09:00 AM", value: "13 June | 09:00 AM" },
                  { label: "14 June | 10:00 AM", value: "14 June | 10:00 AM" },
                  { label: "15 June | 11:00 AM", value: "15 June | 11:00 AM" },
                ]}
                courses={[{ label: "Math", value: "Math" }]}
                defaultSelectedCourse="Math"
              >
                <Button variant="secondary">Reschedule</Button>
              </ScheduleExamDialog>
              <StartExamButton examId="advance-python" />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
