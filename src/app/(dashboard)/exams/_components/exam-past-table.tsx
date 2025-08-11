import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const exams = [
  {
    examTitle: "Module 1",
    courseName: "SE Bootcamp",
    attempts: 1,
    date: "2025-01-01",
    time: "10:00 AM",
    duration: "3h",
    level: "Beginner",
  },
  {
    examTitle: "Module 2",
    courseName: "SE Bootcamp",
    attempts: 2,
    date: "2025-01-01",
    time: "10:00 AM",
    duration: "3h",
    level: "Expert",
  },
];

export function ExamPastTable() {
  return (
    <div className="border border-input rounded-[10px] bg-background">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="text-muted-foreground">Exam Title</TableHead>
            <TableHead className="text-muted-foreground">Course Name</TableHead>
            <TableHead className="text-muted-foreground">Attempts</TableHead>
            <TableHead className="text-muted-foreground">Date</TableHead>
            <TableHead className="text-muted-foreground">Time</TableHead>
            <TableHead className="text-muted-foreground">Duration</TableHead>
            <TableHead className="text-muted-foreground">Level</TableHead>
            <TableHead className="text-muted-foreground">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {exams.map((exam) => (
            <TableRow key={exam.examTitle}>
              <TableCell>{exam.examTitle}</TableCell>
              <TableCell>{exam.courseName}</TableCell>
              <TableCell>{exam.attempts}</TableCell>
              <TableCell>{exam.date}</TableCell>
              <TableCell>{exam.time}</TableCell>
              <TableCell>{exam.duration}</TableCell>
              <TableCell>{exam.level}</TableCell>
              <TableCell>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm">
                    Retake
                  </Button>
                  <Button size="sm">View Detail</Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
