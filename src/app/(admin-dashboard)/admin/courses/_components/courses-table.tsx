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
    <div className="border border-[#E4E4E4] dark:border-border rounded-[10px] bg-white dark:bg-card overflow-hidden">
      <Table className="table-fixed w-full">
        <TableHeader>
          <TableRow className="border-b border-[#E4E4E4] dark:border-border h-12">
            <TableHead className="w-12 pl-4 h-12">
              <Checkbox checked={allSelected} onCheckedChange={onSelectAll} />
            </TableHead>
            <TableHead className="text-[#989898] dark:text-muted-foreground text-xs font-medium w-[131px] h-12">
              Name
            </TableHead>
            <TableHead className="text-[#989898] dark:text-muted-foreground text-xs font-medium w-[421px] h-12">
              Description
            </TableHead>
            <TableHead className="text-[#989898] dark:text-muted-foreground text-xs font-medium w-[96px] h-12">
              Instructor
            </TableHead>
            <TableHead className="text-[#989898] dark:text-muted-foreground text-xs font-medium w-[120px] h-12">
              Organization
            </TableHead>
            <TableHead className="text-[#989898] dark:text-muted-foreground text-xs font-medium w-[88px] h-12">
              Enrolled Users
            </TableHead>
            <TableHead className="text-[#989898] dark:text-muted-foreground text-xs font-medium w-[100px] h-12">
              Type
            </TableHead>
            <TableHead className="text-[#989898] dark:text-muted-foreground text-xs font-medium w-[124px] h-12">
              Pending Comments
            </TableHead>
            <TableHead className="w-12 h-12"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {courses.length === 0 ? (
            <TableRow>
              <TableCell colSpan={9} className="text-center py-8 text-gray-500 dark:text-muted-foreground">
                No courses found
              </TableCell>
            </TableRow>
          ) : (
            courses.map((course) => (
              <TableRow
                key={course.courseId}
                className="border-b border-[#E4E4E4] dark:border-border last:border-b-0 h-12"
              >
                <TableCell className="pl-4 h-12 py-0">
                  <Checkbox
                    checked={selectedCourses.includes(course.courseId)}
                    onCheckedChange={() => onSelectCourse(course.courseId)}
                  />
                </TableCell>
                <TableCell className="text-[#333] dark:text-foreground text-xs font-medium leading-[13px] w-[131px] h-12 py-0">
                  <div className="truncate">{course.title}</div>
                </TableCell>
                <TableCell className="text-[#333] dark:text-foreground text-xs font-medium leading-[13px] w-[421px] h-12 py-0">
                  <div className="truncate">{course.description}</div>
                </TableCell>
                <TableCell className="text-[#333] dark:text-foreground text-xs font-medium w-[96px] h-12 py-0">
                  <div className="truncate">
                    {course.instructor
                      ? `${course.instructor.firstName} ${course.instructor.lastName}`
                      : ""}
                  </div>
                </TableCell>
                <TableCell className="text-[#333] dark:text-foreground text-xs font-medium w-[120px] h-12 py-0">
                  <div className="truncate">
                    {course.organizationName || "N/A"}
                  </div>
                </TableCell>
                <TableCell className="text-[#333] dark:text-foreground text-xs font-medium w-[88px] h-12 py-0">
                  {course.enrolledStudentsCount ||
                    course.enrolledUsers ||
                    (course.enrolledStudents
                      ? course.enrolledStudents.length
                      : 0)}
                </TableCell>
                <TableCell className="text-[#333] dark:text-foreground text-xs font-medium w-[100px] h-12 py-0">
                  {course.isInstructorLed ? "Instructor-led" : "Self-paced"}
                </TableCell>
                <TableCell className="text-[#333] dark:text-foreground text-xs font-medium w-[124px] h-12 py-0">
                  {course.pendingComments}
                </TableCell>
                <TableCell className="h-12 py-0">
                  <TableRowActions
                    course={course}
                    onDeleted={onDeleted}
                    onEdit={onEdit}
                  />
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}
