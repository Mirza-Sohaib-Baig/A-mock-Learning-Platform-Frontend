import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";

const exams = [
  {
    id: 1,
    title: "Database Design Principles",
    department: "Computer Science",
    instructions: [
      "Valid Photo ID",
      "Webcam",
      "1 Monitor (Disconnected additional)",
    ],
    questions: 10,
  },
  {
    id: 2,
    title: "Database Design Principles",
    department: "Computer Science",
    instructions: [
      "Valid Photo ID",
      "Webcam",
      "1 Monitor (Disconnected additional)",
    ],
    questions: 10,
  },
  {
    id: 3,
    title: "Database Design Principles",
    department: "Computer Science",
    instructions: [
      "Valid Photo ID",
      "Webcam",
      "1 Monitor (Disconnected additional)",
    ],
    questions: 10,
  },
];

export function ExamContent() {
  return (
    <div className="space-y-4 pt-4">
      {/* header */}

      <div className="relative flex-1 max-w-xs">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
        <Input
          type="text"
          placeholder="Search exams..."
          className="pl-9 pr-4 bg-white"
        />
      </div>
      {/* Exam Cards */}
      <div className="grid lg:grid-cols-2 grid-cols-1 gap-4">
        {exams.map((exam) => (
          <div key={exam.id} className="border border-input rounded-md">
            <h3 className="px-4 py-2 font-semibold border-b border-input bg-linear-to-t from-purple-200 to-blue-300 rounded-t-md">
              {exam.title}
            </h3>
            <div className="px-4 py-2">
              <p className="text-base font-semibold mb-2">{exam.department}</p>
              <div className="flex gap-2">
                <div className="flex-1 space-y-2">
                  <p className="text-xs">
                    Please follow the instructions on right you will need
                  </p>
                  <ul className="list-disc list-inside">
                    {exam.instructions.map((instruction) => (
                      <li
                        key={instruction}
                        className="text-xs text-muted-foreground ml-2"
                      >
                        {instruction}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="text-xs space-y-1">
                  <p>Questions</p>
                  <p className="text-muted-foreground">
                    Total {exam.questions} questions
                  </p>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
