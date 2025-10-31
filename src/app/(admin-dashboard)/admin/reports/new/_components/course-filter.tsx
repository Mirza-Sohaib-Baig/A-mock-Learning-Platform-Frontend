"use client";

import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { useCourses } from "@/hooks/use-courses";
import { Search } from "lucide-react";
import { useState } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";

interface CourseFilterProps {
  selectedCourseIds: string[];
  onChange: (courseIds: string[]) => void;
}

export function CourseFilter({ selectedCourseIds, onChange }: CourseFilterProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const { data: coursesResponse, isLoading } = useCourses({ page: 1, limit: 100 });
  
  const courses = coursesResponse?.data?.items || [];
  
  const filteredCourses = courses.filter((course) =>
    course.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleToggle = (courseId: string) => {
    if (selectedCourseIds.includes(courseId)) {
      onChange(selectedCourseIds.filter((id) => id !== courseId));
    } else {
      onChange([...selectedCourseIds, courseId]);
    }
  };

  return (
    <div className="space-y-3">
      {/* Search input */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
        <Input
          type="text"
          placeholder="Search courses..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-9 text-sm"
        />
      </div>

      {/* Course list */}
      <ScrollArea className="h-[200px] pr-3">
        {isLoading ? (
          <div className="text-sm text-gray-500">Loading courses...</div>
        ) : filteredCourses.length === 0 ? (
          <div className="text-sm text-gray-500">No courses found</div>
        ) : (
          <div className="space-y-2">
            {filteredCourses.map((course) => (
              <div key={course.courseId} className="flex items-center space-x-2">
                <Checkbox
                  id={`course-${course.courseId}`}
                  checked={selectedCourseIds.includes(course.courseId)}
                  onCheckedChange={() => handleToggle(course.courseId)}
                />
                <Label
                  htmlFor={`course-${course.courseId}`}
                  className="text-sm font-normal cursor-pointer line-clamp-2"
                >
                  {course.title}
                </Label>
              </div>
            ))}
          </div>
        )}
      </ScrollArea>
    </div>
  );
}

