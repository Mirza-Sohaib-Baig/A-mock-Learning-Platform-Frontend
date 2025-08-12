"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  QuizRadioGroup,
  QuizRadioGroupItem,
} from "@/components/ui/quiz-radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Lightbulb } from "lucide-react";
import { useState } from "react";

// const timeSlots = [
//   {
//     label: "13 June | 09:00 AM",
//     value: "13 June | 09:00 AM",
//   },
//   {
//     label: "14 June | 10:00 AM",
//     value: "14 June | 10:00 AM",
//   },
//   {
//     label: "15 June | 11:00 AM",
//     value: "15 June | 11:00 AM",
//   },
// ];

interface ScheduleExamDialogProps {
  title: string;
  timeSlots: { label: string; value: string }[];
  description?: string;
  showPaymentNotice?: boolean;
  courses: { label: string; value: string }[];
  children: React.ReactNode;
  defaultSelectedCourse?: string;
}

export default function ScheduleExamDialog({
  title,
  timeSlots,
  description,
  showPaymentNotice,
  courses,
  children,
  defaultSelectedCourse,
}: ScheduleExamDialogProps) {
  const [selectedCourse, setSelectedCourse] = useState<string>(
    defaultSelectedCourse || ""
  );
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<string>(
    timeSlots[0].value
  );
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <Select
          value={selectedCourse}
          onValueChange={(value) => setSelectedCourse(value)}
          disabled={!!defaultSelectedCourse}
          defaultValue={defaultSelectedCourse}
        >
          <SelectTrigger className="min-w-55">
            <SelectValue placeholder="Select a course" />
          </SelectTrigger>
          <SelectContent>
            {courses.map((course) => (
              <SelectItem key={course.value} value={course.value}>
                {course.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <p className="font-medium">Exam time slot</p>
        <div className="grid grid-cols-2 gap-2">
          <QuizRadioGroup
            value={selectedTimeSlot}
            onValueChange={(value) => setSelectedTimeSlot(value)}
          >
            {timeSlots.map((option) => (
              <QuizRadioGroupItem
                className="py-5"
                key={option.value}
                value={option.value}
              >
                <span className="font-medium text-xs">{option.label}</span>
              </QuizRadioGroupItem>
            ))}
          </QuizRadioGroup>
        </div>
        {showPaymentNotice && (
          <div className="bg-tertiary p-3 rounded-lg mt-3 space-y-2">
            <h5 className="flex items-center gap-1 font-semibold">
              <Lightbulb className="size-4" />
              <span>Payment Notice</span>
            </h5>
            <p className="text-xs text-muted-foreground">
              Once you select confirm you will be redirected to payment
              processing. Please have you Exam Voucher or Credit Card available
              to complete the scheduling process.
            </p>
          </div>
        )}
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button className="w-25">Confirm</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
