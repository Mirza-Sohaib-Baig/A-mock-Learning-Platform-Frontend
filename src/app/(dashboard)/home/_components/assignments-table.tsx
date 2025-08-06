interface Assignment {
  courseName: string;
  level: string;
  category: string;
  completion: string;
  status: "ongoing" | "completed";
}

interface AssignmentsTableProps {
  assignments: Assignment[];
}

export function AssignmentsTable({ assignments }: AssignmentsTableProps) {
  const getStatusBadge = (status: string) => {
    if (status === "completed") {
      return (
        <span className="bg-green-100 text-green-600 px-3 py-1 rounded-full text-xs font-semibold">
          Completed
        </span>
      );
    }
    return (
      <span className="bg-blue-100 text-blue-600 px-3 py-1 rounded-full text-xs font-semibold">
        Ongoing
      </span>
    );
  };

  return (
    <div className="mt-8">
      <div className="font-semibold text-lg mb-4">My Assignments</div>
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-gray-500 border-b">
              <th className="text-left font-medium pb-2">Course Name</th>
              <th className="text-left font-medium pb-2">Level</th>
              <th className="text-left font-medium pb-2">Category</th>
              <th className="text-left font-medium pb-2">Completion</th>
              <th className="text-left font-medium pb-2">Status</th>
            </tr>
          </thead>
          <tbody>
            {assignments.map((assignment, index) => (
              <tr key={index}>
                <td className="py-2">{assignment.courseName}</td>
                <td>{assignment.level}</td>
                <td>{assignment.category}</td>
                <td>{assignment.completion}</td>
                <td>{getStatusBadge(assignment.status)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
