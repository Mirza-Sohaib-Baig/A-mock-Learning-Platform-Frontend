import { cn } from "@/lib/utils";

interface Course {
  id: number;
  name: string;
  learners: number;
  createdAt: string;
  status: "Active" | "Draft";
}

const courses: Course[] = [
  {
    id: 1,
    name: "Advanced React Patterns",
    learners: 234,
    createdAt: "12-06-2025",
    status: "Active",
  },
  {
    id: 2,
    name: "Python for Data Science",
    learners: 1232,
    createdAt: "30-03-2025",
    status: "Active",
  },
  {
    id: 3,
    name: "Mobile App Security",
    learners: 543,
    createdAt: "06-02-2025",
    status: "Draft",
  },
];

function StatusBadge({ status }: { status: "Active" | "Draft" }) {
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

export function RecentCoursesTable() {
  return (
    <section className="w-full">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-black font-semibold text-sm">Recent Courses</h2>
        <button className="text-[#989898] text-sm font-semibold hover:text-gray-700 transition-colors">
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
                    No of Learners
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
                {courses.map((course) => (
                  <tr
                    key={course.id}
                    className="border-b border-gray-100 last:border-b-0"
                  >
                    <td className="py-3 px-4 text-sm text-gray-900 font-medium">
                      {course.name}
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-700">
                      {course.learners.toLocaleString()}
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-700">
                      {course.createdAt}
                    </td>
                    <td className="py-3 px-4">
                      <StatusBadge status={course.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Mobile Cards */}
        <div className="md:hidden">
          <div className="divide-y divide-gray-100">
            {courses.map((course) => (
              <div key={course.id} className="p-4 space-y-2">
                <div className="flex justify-between items-start">
                  <h3 className="font-medium text-sm text-gray-900 flex-1 pr-2">
                    {course.name}
                  </h3>
                  <StatusBadge status={course.status} />
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs text-gray-600">
                  <div>
                    <span className="text-gray-500">Learners:</span>{" "}
                    {course.learners.toLocaleString()}
                  </div>
                  <div>
                    <span className="text-gray-500">Created:</span>{" "}
                    {course.createdAt}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
