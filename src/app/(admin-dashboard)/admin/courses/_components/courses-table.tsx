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
import { TableRowActions } from "./table-row-actions";

interface CoursesTableProps {
  courses: Course[];
  selectedCourses: string[];
  onSelectCourse: (courseId: string) => void;
  onSelectAll: (selected: boolean) => void;
  onDeleted: () => void;
  onCreated?: () => void;
  onEdit?: (courseId: string) => void;
}

export function CoursesTable({
  courses,
  selectedCourses,
  onSelectCourse,
  onSelectAll,
  onDeleted,
  onEdit,
}: CoursesTableProps) {
  const allSelected =
    courses.length > 0 && selectedCourses.length === courses.length;

  return (
    <div className="border border-[#E4E4E4] dark:border-border rounded-[10px] bg-white dark:bg-card">
      <Table>
        <TableHeader>
          <TableRow className="border-b border-[#E4E4E4] dark:border-border">
            <TableHead className="w-12 pl-4">
              <Checkbox checked={allSelected} onCheckedChange={onSelectAll} />
            </TableHead>
            <TableHead className="text-[#989898] dark:text-muted-foreground text-xs font-medium w-[131px]">
              Name
            </TableHead>
            <TableHead className="text-[#989898] dark:text-muted-foreground text-xs font-medium w-[421px]">
              Description
            </TableHead>
            <TableHead className="text-[#989898] dark:text-muted-foreground text-xs font-medium w-[96px]">
              Instructor
            </TableHead>
            <TableHead className="text-[#989898] dark:text-muted-foreground text-xs font-medium w-[88px]">
              Enrolled Users
            </TableHead>
            <TableHead className="text-[#989898] dark:text-muted-foreground text-xs font-medium w-[100px]">
              Type
            </TableHead>
            <TableHead className="text-[#989898] dark:text-muted-foreground text-xs font-medium w-[124px]">
              Pending Comments
            </TableHead>
            <TableHead className="w-12"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {courses.map((course) => (
            <TableRow
              key={course.courseId}
              className="border-b border-[#E4E4E4] dark:border-border last:border-b-0"
            >
              <TableCell className="pl-4">
                <Checkbox
                  checked={selectedCourses.includes(course.courseId)}
                  onCheckedChange={() => onSelectCourse(course.courseId)}
                />
              </TableCell>
              <TableCell className="text-[#333] dark:text-foreground text-xs font-medium leading-[13px]">
                {course.title}
              </TableCell>
              <TableCell className="text-[#333] dark:text-foreground text-xs font-medium leading-[13px]">
                {course.description}
              </TableCell>
              <TableCell className="text-[#333] dark:text-foreground text-xs font-medium">
                {course.instructor
                  ? `${course.instructor.firstName} ${course.instructor.lastName}`
                  : ""}
              </TableCell>
              <TableCell className="text-[#333] dark:text-foreground text-xs font-medium">
                {course.enrolledStudentsCount ||
                  course.enrolledUsers ||
                  (course.enrolledStudents
                    ? course.enrolledStudents.length
                    : 0)}
              </TableCell>
              <TableCell className="text-[#333] dark:text-foreground text-xs font-medium">
                {course.isInstructorLed ? "Instructor-led" : "Self-paced"}
              </TableCell>
              <TableCell className="text-[#333] dark:text-foreground text-xs font-medium">
                {course.pendingComments}
              </TableCell>
              <TableCell>
                <TableRowActions
                  course={course}
                  onDeleted={onDeleted}
                  onEdit={onEdit}
                />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
