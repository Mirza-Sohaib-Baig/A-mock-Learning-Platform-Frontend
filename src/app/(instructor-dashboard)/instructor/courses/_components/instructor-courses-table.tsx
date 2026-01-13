import { Checkbox } from "@/components/ui/checkbox";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Course } from "@/types/course";
import { InstructorTableRowActions } from "./instructor-table-row-actions";

interface InstructorCoursesTableProps {
  courses: Course[];
  selectedCourses: string[];
  onSelectCourse: (courseId: string) => void;
  onSelectAll: (selected: boolean) => void;
  onDeleted: () => void;
  onCreated?: () => void;
  onEdit?: (courseId: string) => void;
}

export function InstructorCoursesTable({
  courses,
  selectedCourses,
  onSelectCourse,
  onSelectAll,
  onDeleted,
  onEdit,
}: InstructorCoursesTableProps) {
  const allSelected =
    courses.length > 0 && selectedCourses.length === courses.length;

  return (
    <div className="border border-border rounded-[10px] bg-background h-full flex flex-col">
      <div className="overflow-auto flex-1">
        <Table>
          <TableHeader className="sticky top-0 bg-background z-10">
            <TableRow className="border-b border-border">
              <TableHead className="w-12 pl-4">
                <Checkbox checked={allSelected} onCheckedChange={onSelectAll} />
              </TableHead>
              <TableHead className="text-muted-foreground text-xs font-medium min-w-[131px]">
                Name
              </TableHead>
              <TableHead className="text-muted-foreground text-xs font-medium min-w-[200px]">
                Description
              </TableHead>
              <TableHead className="text-muted-foreground text-xs font-medium min-w-[96px]">
                Instructor
              </TableHead>
              <TableHead className="text-muted-foreground text-xs font-medium min-w-[88px]">
                Enrolled Users
              </TableHead>
              <TableHead className="text-muted-foreground text-xs font-medium min-w-[124px]">
                Pending Comments
              </TableHead>
              <TableHead className="w-12"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {courses.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                  No courses found
                </TableCell>
              </TableRow>
            ) : (
              courses.map((course) => (
                <TableRow
                  key={course.courseId}
                  className="border-b border-border last:border-b-0 hover:bg-muted/50"
                >
                  <TableCell className="pl-4">
                    <Checkbox
                      checked={selectedCourses.includes(course.courseId)}
                      onCheckedChange={() => onSelectCourse(course.courseId)}
                    />
                  </TableCell>
                  <TableCell className="text-foreground text-xs font-medium leading-[13px]">
                    {course.title}
                  </TableCell>
                  <TableCell className="text-foreground text-xs font-medium leading-[13px]">
                    {course.description}
                  </TableCell>
                  <TableCell className="text-foreground text-xs font-medium">
                    {course.instructor
                      ? `${course.instructor.firstName} ${course.instructor.lastName}`
                      : course.instructorName || ""}
                  </TableCell>
                  <TableCell className="text-foreground text-xs font-medium">
                    {course.enrolledStudentsCount || course.enrolledUsers || (course.enrolledStudents ? course.enrolledStudents.length : 0)}
                  </TableCell>
                  <TableCell className="text-foreground text-xs font-medium">
                    {course.pendingComments || 0}
                  </TableCell>
                  <TableCell>
                    <InstructorTableRowActions course={course} onDeleted={onDeleted} onEdit={onEdit} />
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
