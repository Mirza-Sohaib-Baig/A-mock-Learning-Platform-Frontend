import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useState } from "react";
import { Search, ChevronDown } from "lucide-react";
import { CourseFilters } from "@/types/course";
import { AdvanceFilter } from "./advance-filter";
import { CreateCourseDialog } from "./create-course-dialog";
import { DownloadCoursesButton } from "./download-courses-button";
import { AddCourseModal } from "./add-course-modal";

interface CoursesFiltersProps {
  filters: CourseFilters;
  onFiltersChange: (filters: CourseFilters) => void;
  onCreated: () => void;
  courses: any[];
  selectedCourses: any[]; // New prop: array of selected course objects
}

export function CoursesFilters({
  filters,
  onFiltersChange,
  onCreated,
  courses,
  selectedCourses,
}: CoursesFiltersProps) {
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [addCourseModalOpen, setAddCourseModalOpen] = useState(false);

  return (
    <div className="flex items-center gap-4 mb-6">
      {/* Search */}
      <div className="relative flex-1 max-w-[234px]">
        <div className="absolute left-[3px] top-1/2 -translate-y-1/2 w-6 h-6 bg-gradient-to-r from-[#155BE9] to-[#BD23EF] rounded-sm flex items-center justify-center">
          <Search className="h-3 w-3 text-white" />
        </div>
        <Input
          placeholder="Search Course..."
          value={filters.search}
          onChange={(e) =>
            onFiltersChange({ ...filters, search: e.target.value })
          }
          className="pl-[37px] border-[#E4E4E4] text-[#989898] placeholder:text-[#989898] h-[30px]"
        />
      </div>

      <div className="flex items-center gap-4 ml-auto">
        {/* Filter & Export Buttons */}
        <div className="flex items-center gap-1">
        <DownloadCoursesButton courses={selectedCourses.length > 0 ? selectedCourses : courses} />
          <AdvanceFilter />
        </div>

        {/* Course Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button className="bg-[#0C5FED] hover:bg-[#0C5FED]/90 text-white h-8 w-[110px] text-xs gap-2">
              Course
              <ChevronDown className="h-3 w-3" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => setAddCourseModalOpen(true)}>Add course</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setCreateDialogOpen(true)}>
              Create course
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <CreateCourseDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        onCreated={onCreated}
      />
      <AddCourseModal
        open={addCourseModalOpen}
        onOpenChange={setAddCourseModalOpen}
        onCreated={onCreated}
      />
    </div>
  );
}
