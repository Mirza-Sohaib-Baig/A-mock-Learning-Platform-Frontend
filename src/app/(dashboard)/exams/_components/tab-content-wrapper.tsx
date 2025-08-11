import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import ScheduleExamDialog from "./schedule-exam-dialog";

export function TabContentWrapper({
  children,
  tabName,
}: {
  children: React.ReactNode;
  tabName: string;
}) {
  return (
    <div className="flex flex-col gap-3 mt-3">
      <div className="flex items-center justify-between">
        <Input
          type="text"
          placeholder="Search resources..."
          className="w-full max-w-xs"
        />

        <div className="flex items-center gap-2">
          <Select>
            <SelectTrigger className="min-w-50">
              <SelectValue placeholder="Course" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Math">Math</SelectItem>
              <SelectItem value="Science">Science</SelectItem>
              <SelectItem value="History">History</SelectItem>
              <SelectItem value="English">English</SelectItem>
              <SelectItem value="Social Studies">Social Studies</SelectItem>
            </SelectContent>
          </Select>

          {tabName === "Upcoming" ? (
            <ScheduleExamDialog
              title="Schedule Exam"
              description="Reschedule an exam for your course"
              timeSlots={[
                { label: "13 June | 09:00 AM", value: "13 June | 09:00 AM" },
                { label: "14 June | 10:00 AM", value: "14 June | 10:00 AM" },
                { label: "15 June | 11:00 AM", value: "15 June | 11:00 AM" },
              ]}
              courses={[{ label: "Math", value: "Math" }]}
              showPaymentNotice
            >
              <Button>Schedule Exam</Button>
            </ScheduleExamDialog>
          ) : null}
        </div>
      </div>
      {children}
    </div>
  );
}
