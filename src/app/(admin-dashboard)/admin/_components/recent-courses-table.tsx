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
          ? "bg-green-100 text-green-700"
          : "bg-gray-100 text-gray-600",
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
        <h2 className="text-black font-semibold text-sm">Recent Courses</h2>
        <button
          type="button"
          onClick={() => router.push("/admin/courses")}
          className="text-[#989898] text-sm font-semibold hover:text-gray-700 transition-colors"
        >
          View All
        </button>
      </div>

      <div className="w-full rounded-[10px] border border-[#E4E4E4] bg-white overflow-hidden">
        {/* Desktop Table */}
        <div className="hidden md:block">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 text-xs font-medium text-gray-500">
                    Course Name
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-gray-500">
                    Enrolled Learners
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-gray-500">
                    Created At
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-gray-500">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody>
                {courses.length > 0 ? (
                  courses.map((course, index) => (
                    <tr
                      key={`${course.courseName}-${index}`}
                      className="border-b border-gray-100 last:border-b-0"
                    >
                      <td className="py-3 px-4 text-sm text-gray-900 font-medium">
                        {course.courseName}
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-700">
                        {course.enrolledLearners.toLocaleString()}
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-700">
                        {formatDate(course.createdAt)}
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-700">
                        <StatusBadge status={course.status} />
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="py-8 px-4 text-center text-gray-500">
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
          <div className="divide-y divide-gray-100">
            {courses.length > 0 ? (
              courses.map((course, index) => (
                <div key={`${course.courseName}-${index}`} className="p-4 space-y-2">
                  <div className="flex justify-between items-start">
                    <h3 className="font-medium text-sm text-gray-900 flex-1 pr-2">
                      {course.courseName}
                    </h3>
                    <StatusBadge status={course.status} />
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs text-gray-600">
                    <div>
                      <span className="text-gray-500">Learners:</span>{" "}
                      {course.enrolledLearners.toLocaleString()}
                    </div>
                    <div>
                      <span className="text-gray-500">Created:</span>{" "}
                      {formatDate(course.createdAt)}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-8 text-center text-gray-500">
                No recent courses found
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
