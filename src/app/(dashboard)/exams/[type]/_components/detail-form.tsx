"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DatePicker } from "@/components/ui/date-picker";

// Validation schema
const examDetailSchema = z.object({
  examTitle: z.string().min(1, "Exam title is required"),
  examType: z.string().min(1, "Exam type is required"),
  noOfAttempt: z.string().min(1, "Number of attempts is required"),
  course: z.string().min(1, "Course is required"),
  passingScore: z.string().min(1, "Passing score is required"),
  examScore: z.string().min(1, "Exam score is required"),
  examInstructions: z.string().min(1, "Exam instructions are required"),
  duration: z.string().min(1, "Duration is required"),
  date: z.date().min(1, "Date is required"),
  description: z.string().min(1, "Description is required"),
});

type ExamDetailFormData = z.infer<typeof examDetailSchema>;

// Mock data for dropdowns
const examTypes = [
  { value: "quiz", label: "Quiz" },
  { value: "midterm", label: "Midterm" },
  { value: "final", label: "Final Exam" },
  { value: "assignment", label: "Assignment" },
];

const courses = [
  { value: "cs101", label: "CS101 - Introduction to Computer Science" },
  { value: "cs201", label: "CS201 - Data Structures" },
  { value: "cs301", label: "CS301 - Algorithms" },
  { value: "cs401", label: "CS401 - Software Engineering" },
];

export function DetailForm() {
  const form = useForm<ExamDetailFormData>({
    resolver: zodResolver(examDetailSchema),
    defaultValues: {
      examTitle: "",
      examType: "",
      noOfAttempt: "",
      course: "",
      passingScore: "",
      examInstructions: "",
      duration: "",
      date: undefined,
      description: "",
    },
  });

  const onSubmit = (data: ExamDetailFormData) => {
    console.log("Form data:", data);
    // Handle form submission here
  };

  return (
    <div className="space-y-6">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-3 gap-4">
            <div>
              <FormField
                control={form.control}
                name="examTitle"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs">Exam Title</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. CS101 Final Exam" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div>
              <FormField
                control={form.control}
                name="course"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs">Course</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Select Course" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {courses.map((course) => (
                          <SelectItem key={course.value} value={course.value}>
                            {course.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div>
              <FormField
                control={form.control}
                name="duration"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs">Duration</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter Duration" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div>
              <FormField
                control={form.control}
                name="examType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs">Exam Type</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Select Exam Type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {examTypes.map((type) => (
                          <SelectItem key={type.value} value={type.value}>
                            {type.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div>
              <FormField
                control={form.control}
                name="examScore"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs">Exam Score</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min="0"
                        max="100"
                        placeholder="50"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            
            <div>
              <FormField
                control={form.control}
                name="passingScore"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs">Passing Score (%)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min="0"
                        max="100"
                        placeholder="Enter Passing Score (%)"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div>
              <FormField
                control={form.control}
                name="date"
                render={({ field }) => (
                  <FormItem className="w-full">
                    <FormLabel className="text-xs">
                      Date
                    </FormLabel>
                    <FormControl>
                      <DatePicker
                        date={field.value}
                        onDateChange={field.onChange}
                        placeholder="Select date"
                        className="w-full bg-transparent rounded-lg h-9"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div>
              <FormField
                control={form.control}
                name="noOfAttempt"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs">No of Attempt</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="Enter No of Attempt"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            
            <div></div>

            <div>
              <FormField
                control={form.control}
                name="examInstructions"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs">Exam Instructions</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Enter Exam Instructions"
                        className="min-h-[100px]"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div>
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs">Description</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Enter Description"
                        className="min-h-[100px]"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>
        </form>
      </Form>
    </div>
  );
}
