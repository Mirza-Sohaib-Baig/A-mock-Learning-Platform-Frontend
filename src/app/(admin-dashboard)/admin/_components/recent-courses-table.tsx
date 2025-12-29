import { cn } from "@/lib/utils";
import { RecentCourse } from "@/types/admin-dashboard";
import { useRouter } from "next/navigation";

interface RecentCoursesTableProps {
  courses: RecentCourse[];
}

function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold",
        status === "Active"
          ? "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400"
          : "bg-gray-100 dark:bg-muted text-gray-600 dark:text-muted-foreground",
      )}
    >
      {status}
    </span>
  );
}

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    month: '2-digit',
    day: '2-digit',
    year: 'numeric'
  });
}

export function RecentCoursesTable({ courses }: RecentCoursesTableProps) {
  const router = useRouter();

  return (
    <section className="w-full">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-black dark:text-foreground font-semibold text-sm">Recent Courses</h2>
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
                    Enrolled Learners
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 dark:text-muted-foreground">
                    Created At
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 dark:text-muted-foreground">
                    Status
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
                        {course.enrolledLearners.toLocaleString()}
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-700 dark:text-foreground/80">
                        {formatDate(course.createdAt)}
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-700 dark:text-foreground/80">
                        <StatusBadge status={course.status} />
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="py-8 px-4 text-center text-gray-500 dark:text-muted-foreground">
                      No recent courses found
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
                  <div className="flex justify-between items-start">
                    <h3 className="font-medium text-sm text-gray-900 dark:text-foreground flex-1 pr-2">
                      {course.courseName}
                    </h3>
                    <StatusBadge status={course.status} />
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs text-gray-600 dark:text-muted-foreground">
                    <div>
                      <span className="text-gray-500 dark:text-muted-foreground">Learners:</span>{" "}
                      {course.enrolledLearners.toLocaleString()}
                    </div>
                    <div>
                      <span className="text-gray-500 dark:text-muted-foreground">Created:</span>{" "}
                      {formatDate(course.createdAt)}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-8 text-center text-gray-500 dark:text-muted-foreground">
                No recent courses found
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
