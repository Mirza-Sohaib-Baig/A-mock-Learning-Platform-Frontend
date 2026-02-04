import { useRouter } from "next/navigation";

interface EnrolledCourse {
  courseName: string;
  learnersCount: number;
  organizationName: string | null;
}

interface TotalEnrolledCoursesTableProps {
  courses: EnrolledCourse[];
}

export function RecentCoursesTable({ courses }: TotalEnrolledCoursesTableProps) {
  const router = useRouter();

  return (
    <section className="w-full">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-black dark:text-foreground font-semibold text-sm">Total Enrolled Courses</h2>
        <button
          type="button"
          onClick={() => router.push("/admin/courses")}
          className="text-[#989898] dark:text-muted-foreground text-sm font-semibold hover:text-gray-700 dark:hover:text-foreground transition-colors"
        >
          View All
        </button>
      </div>

      <div className="w-full rounded-[10px] border border-[#E4E4E4] dark:border-border bg-white dark:bg-card overflow-hidden">
        {/* Desktop Table */}
        <div className="hidden md:block">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 dark:text-muted-foreground">
                    Course Name
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 dark:text-muted-foreground">
                    Total Learners
                  </th>
                </tr>
              </thead>
              <tbody>
                {courses.length > 0 ? (
                  courses.map((course, index) => (
                    <tr
                      key={`${course.courseName}-${index}`}
                      className="border-b border-gray-100 dark:border-border last:border-b-0"
                    >
                      <td className="py-3 px-4 text-sm text-gray-900 dark:text-foreground font-medium">
                        {course.courseName}
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-700 dark:text-foreground/80">
                        {course.learnersCount.toLocaleString()}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={2} className="py-8 px-4 text-center text-gray-500 dark:text-muted-foreground">
                      No enrolled courses found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Mobile Cards */}
        <div className="md:hidden">
          <div className="divide-y divide-gray-100 dark:divide-border">
            {courses.length > 0 ? (
              courses.map((course, index) => (
                <div key={`${course.courseName}-${index}`} className="p-4 space-y-2">
                  <h3 className="font-medium text-sm text-gray-900 dark:text-foreground">
                    {course.courseName}
                  </h3>
                  <div className="space-y-1 text-xs text-gray-600 dark:text-muted-foreground">
                    <div>
                      <span className="text-gray-500 dark:text-muted-foreground">Total Learners:</span>{" "}
                      <span className="font-medium">{course.learnersCount.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-8 text-center text-gray-500 dark:text-muted-foreground">
                No enrolled courses found
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
