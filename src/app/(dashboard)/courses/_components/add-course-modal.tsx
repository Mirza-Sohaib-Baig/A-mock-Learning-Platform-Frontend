"use client";

import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ChevronDown } from "lucide-react";
import { VisuallyHidden } from "@/components/ui/visually-hidden";

const formSchema = z.object({
  courseTitle: z.string().min(1, "Course title is required"),
  courseDescription: z.string().optional(),
  duration: z.string().optional(),
  language: z.string().optional(),
  instructor: z.string().min(1, "Instructor is required"),
  level: z.string().optional(),
  bucketUrl: z.string().optional(),
  githubUrl: z.string().optional(),
  users: z.string().optional(),
});

type FormData = z.infer<typeof formSchema>;

interface AddCourseModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AddCourseModal({ open, onOpenChange }: AddCourseModalProps) {
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      courseTitle: "",
      courseDescription: "",
      duration: "",
      language: "",
      instructor: "",
      level: "",
      bucketUrl: "",
      githubUrl: "",
      users: "",
    },
  });

  const handleCancel = () => {
    reset();
    onOpenChange(false);
  };

  const onSubmit = (data: FormData) => {
    console.log("Adding course:", data);
    handleCancel();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[505px] p-0 gap-0 bg-white">
        <VisuallyHidden>
          <DialogTitle>Add New Course</DialogTitle>
        </VisuallyHidden>
        <div className="relative w-full h-[580px] border border-[#E4E4E4] rounded-[10px] bg-white">
          {/* Header */}
          <div className="absolute left-[30px] top-[27px]">
            <h2 className="text-black font-poppins text-base font-bold leading-[21px]">
              Add New Course
            </h2>
          </div>

          {/* AI Help Button */}
          <div className="absolute right-[30px] top-[17px]">
            <Button className="flex items-center gap-2 px-4 py-2 rounded bg-gradient-to-br from-[rgba(21,91,233,0.7)] to-[rgba(189,35,239,0.7)] border border-[#EAECEF] text-white hover:opacity-90 h-10 w-[115px]">
              <svg
                width="21"
                height="20"
                viewBox="0 0 21 20"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="w-[21px] h-5 fill-white"
              >
                <path d="M18.7499 7.61043V6.47029C18.7499 5.21138 17.7421 4.19 16.4999 4.19H11.25V2.83704C11.8378 2.49309 12.1246 1.7919 11.9484 1.12684C11.7731 0.462697 11.1787 0 10.5 0C9.8212 0 9.22684 0.462697 9.05152 1.12684C8.87527 1.79193 9.16215 2.49311 9.74997 2.83704V4.19H4.49998C3.2578 4.19 2.24999 5.21138 2.24999 6.47029V7.61043C1.0078 7.61043 0 8.6318 0 9.89071V11.4109C0 12.6698 1.0078 13.6912 2.24999 13.6912V14.8313C2.24999 16.0902 3.2578 17.1116 4.49998 17.1116V18.4798C4.50186 19.1154 4.89373 19.6817 5.48249 19.9012C5.64937 19.9677 5.82749 20.0009 6.00749 20C6.44343 19.9981 6.85687 19.8033 7.14 19.4679L9.12748 17.1116H16.5C17.7422 17.1116 18.75 16.0903 18.75 14.8313V13.6912C19.9922 13.6912 21 12.6698 21 11.4109V9.89072C21 8.63181 19.9921 7.61043 18.7499 7.61043ZM2.24999 12.171C1.83561 12.171 1.49999 11.8309 1.49999 11.4109V9.89071C1.49999 9.47075 1.83561 9.13062 2.24999 9.13062V12.171ZM7.12486 9.13062C7.12486 8.66982 7.3986 8.25365 7.81953 8.07695C8.23953 7.90117 8.72327 7.99809 9.04579 8.32397C9.36734 8.65082 9.46298 9.14108 9.28953 9.56673C9.11516 9.99333 8.70453 10.2708 8.24985 10.2708C7.6283 10.2708 7.12486 9.76054 7.12486 9.13062ZM13.59 13.1515C12.7715 13.9828 11.6596 14.4503 10.5 14.4503C9.34029 14.4503 8.22842 13.9828 7.40997 13.1515C7.15498 12.8503 7.17185 12.3999 7.44935 12.1196C7.7259 11.8384 8.17028 11.8213 8.46747 12.0797C9.60466 13.1818 11.3952 13.1818 12.5326 12.0797C12.8298 11.8213 13.2741 11.8384 13.5507 12.1196C13.8282 12.3999 13.845 12.8503 13.59 13.1515ZM12.75 10.2706C12.2953 10.2706 11.8846 9.99321 11.7103 9.56661C11.5368 9.14095 11.6325 8.6507 11.954 8.32385C12.2765 7.99797 12.7603 7.90104 13.1803 8.07682C13.6012 8.25354 13.875 8.6697 13.875 9.1305C13.875 9.76041 13.3715 10.2706 12.75 10.2706ZM19.4999 11.4108C19.4999 11.6122 19.4212 11.806 19.2806 11.9485C19.1399 12.0911 18.9487 12.1709 18.7499 12.1709V9.13049C18.9487 9.13049 19.1399 9.2103 19.2806 9.35281C19.4212 9.49533 19.4999 9.68915 19.4999 9.89057V11.4108Z" />
              </svg>
              <span className="text-white font-poppins text-base font-medium">
                AI Help
              </span>
            </Button>
          </div>

          {/* Form Fields - Left Column */}
          <div className="absolute left-[30px] top-[75px] space-y-[20px]">
            {/* Course Title */}
            <div className="w-[215px]">
              <Label className="text-[#333] font-poppins text-sm font-medium mb-2 block">
                Course Title
              </Label>
              <Controller
                name="courseTitle"
                control={control}
                render={({ field }) => (
                  <Input
                    placeholder="Enter Course Title"
                    {...field}
                    className={`w-full h-[37px] border rounded-[5.732px] px-5 text-sm placeholder:text-[#9F9F9F] font-poppins ${
                      errors.courseTitle ? "border-red-500" : "border-[#E4E4E4]"
                    }`}
                  />
                )}
              />
              {errors.courseTitle && (
                <span className="text-red-500 text-xs font-poppins mt-1 block">{errors.courseTitle.message}</span>
              )}
            </div>

          </div>

          {/* Course Description - Full Width */}
          <div className="absolute left-[30px] top-[161px] w-[445px]">
            <Label className="text-[#333] font-poppins text-sm font-medium mb-2 block">
              Course Description
            </Label>
            <Controller
              name="courseDescription"
              control={control}
              render={({ field }) => (
                <Input
                  placeholder="Enter Description"
                  {...field}
                  className="w-full h-[37px] border border-[#E4E4E4] rounded-[5.732px] px-5 text-sm placeholder:text-[#9F9F9F] font-poppins"
                />
              )}
            />
          </div>

          {/* Form Fields - Left Column Continued */}
          <div className="absolute left-[30px] top-[247px] space-y-[20px]">

            {/* Duration */}
            <div className="w-[215px]">
              <Label className="text-[#333] font-poppins text-sm font-medium mb-2 block">
                Duration (Hours)
              </Label>
              <Controller
                name="duration"
                control={control}
                render={({ field }) => (
                  <Input
                    placeholder="Enter Duration"
                    {...field}
                    className="w-full h-[37px] border border-[#E4E4E4] rounded-[5.732px] px-5 text-sm placeholder:text-[#9F9F9F] font-poppins"
                  />
                )}
              />
            </div>

            {/* Language */}
            <div className="w-[215px]">
              <Label className="text-[#333] font-poppins text-sm font-medium mb-2 block">
                Language
              </Label>
              <Controller
                name="language"
                control={control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger className="w-full h-[37px] border border-[#E4E4E4] rounded-[5.732px] px-5 text-sm placeholder:text-[#9F9F9F] font-poppins">
                      <SelectValue placeholder="Select Language" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="english">English</SelectItem>
                      <SelectItem value="spanish">Spanish</SelectItem>
                      <SelectItem value="french">French</SelectItem>
                      <SelectItem value="german">German</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </div>

            {/* GitHub Repository URL */}
            <div className="w-[215px]">
              <Label className="text-[#333] font-poppins text-sm font-medium mb-2 block">
                GitHub Repository URL
              </Label>
              <Controller
                name="githubUrl"
                control={control}
                render={({ field }) => (
                  <Input
                    placeholder="Enter"
                    {...field}
                    className="w-full h-[37px] border border-[#E4E4E4] rounded-[5.732px] px-5 text-sm placeholder:text-[#9F9F9F] font-poppins"
                  />
                )}
              />
            </div>
          </div>

          {/* Instructor - Right Column Top */}
          <div className="absolute left-[260px] top-[75px] w-[215px]">
            <Label className="text-[#333] font-poppins text-sm font-medium mb-2 block">
              Instructor
            </Label>
            <Controller
              name="instructor"
              control={control}
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger className={`w-full h-[37px] border rounded-[5.732px] px-5 text-sm placeholder:text-[#9F9F9F] font-poppins ${
                    errors.instructor ? "border-red-500" : "border-[#E4E4E4]"
                  }`}>
                    <SelectValue placeholder="Select Instructor" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="john-doe">John Doe</SelectItem>
                    <SelectItem value="jane-smith">Jane Smith</SelectItem>
                    <SelectItem value="mike-wilson">Mike Wilson</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
            {errors.instructor && (
              <span className="text-red-500 text-xs font-poppins mt-1 block">{errors.instructor.message}</span>
            )}
          </div>

          {/* Form Fields - Right Column Continued */}
          <div className="absolute left-[260px] top-[247px] space-y-[20px]">
            {/* Level */}
            <div className="w-[215px]">
              <Label className="text-[#333] font-poppins text-sm font-medium mb-2 block">
                Level
              </Label>
              <Controller
                name="level"
                control={control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger className="w-full h-[37px] border border-[#E4E4E4] rounded-[5.732px] px-5 text-sm placeholder:text-[#9F9F9F] font-poppins">
                      <SelectValue placeholder="Select Level" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="beginner">Beginner</SelectItem>
                      <SelectItem value="intermediate">Intermediate</SelectItem>
                      <SelectItem value="advanced">Advanced</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </div>

            {/* Bucket URL */}
            <div className="w-[215px]">
              <Label className="text-[#333] font-poppins text-sm font-medium mb-2 block">
                Bucket URL
              </Label>
              <Controller
                name="bucketUrl"
                control={control}
                render={({ field }) => (
                  <Input
                    placeholder="Enter Bucket URL"
                    {...field}
                    className="w-full h-[37px] border border-[#E4E4E4] rounded-[5.732px] px-5 text-sm placeholder:text-[#9F9F9F] font-poppins"
                  />
                )}
              />
            </div>

            {/* Users */}
            <div className="w-[215px]">
              <Label className="text-[#333] font-poppins text-sm font-medium mb-2 block">
                Users
              </Label>
              <Controller
                name="users"
                control={control}
                render={({ field }) => (
                  <Input
                    placeholder="Enter Users"
                    {...field}
                    className="w-full h-[37px] border border-[#E4E4E4] rounded-[5.732px] px-5 text-sm placeholder:text-[#9F9F9F] font-poppins"
                  />
                )}
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="absolute right-[30px] bottom-[25px] flex items-center gap-2">
            <Button
              variant="outline"
              onClick={handleCancel}
              className="px-4 py-2 border border-[#EAECEF] bg-white text-[#6B7987] hover:bg-gray-50 font-poppins text-base font-medium h-10"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmit(onSubmit)}
              className="px-4 py-2 bg-[#0C5FED] hover:bg-[#0C5FED]/90 text-white font-poppins text-base font-medium h-10"
            >
              Submit
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
