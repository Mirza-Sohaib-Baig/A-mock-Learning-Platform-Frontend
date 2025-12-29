import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Exam } from "@/types/exam";
import { format } from "date-fns";

interface ExamSelectionTableProps {
  exams: Exam[];
  selectedExams: string[];
  onSelectExam: (examId: string) => void;
  onSelectAll: (selected: boolean) => void;
}

export function ExamSelectionTable({
  exams,
  selectedExams,
  onSelectExam,
  onSelectAll,
}: ExamSelectionTableProps) {
  const allSelected = exams.length > 0 && selectedExams.length === exams.length;

  const getExamTypeBadgeVariant = (type: string) => {
    switch (type.toLowerCase()) {
      case 'written':
        return 'destructive';
      case 'mixed':
        return 'secondary';
      case 'practical':
        return 'default';
      default:
        return 'outline';
    }
  };

  const formatExamType = (type: string) => {
    switch (type.toLowerCase()) {
      case 'mixed':
        return 'Practice Assignment';
      case 'written':
        return 'Proctored';
      case 'practical':
        return 'Practicum';
      default:
        return type;
    }
  };

  return (
    <div className="border border-[#E4E4E4] dark:border-border rounded-[10px] bg-white dark:bg-card max-h-96 overflow-y-auto">
      <Table>
        <TableHeader className="sticky top-0 bg-white dark:bg-card z-10">
          <TableRow className="border-b border-[#E4E4E4]">
            <TableHead className="w-12 pl-4">
              <Checkbox checked={allSelected} onCheckedChange={onSelectAll} />
            </TableHead>
            <TableHead className="text-[#989898] text-xs font-medium">
              Exam Name
            </TableHead>
            <TableHead className="text-[#989898] text-xs font-medium">
              Type
            </TableHead>
            <TableHead className="text-[#989898] text-xs font-medium">
              Duration
            </TableHead>
            <TableHead className="text-[#989898] text-xs font-medium">
              Questions
            </TableHead>
            <TableHead className="text-[#989898] text-xs font-medium">
              Exam Date
            </TableHead>
            <TableHead className="text-[#989898] text-xs font-medium">
              Exam Time
            </TableHead>
            <TableHead className="text-[#989898] text-xs font-medium">
              Students Taken
            </TableHead>
            <TableHead className="text-[#989898] text-xs font-medium">
              Status
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {exams.map((exam) => (
            <TableRow
              key={exam.id}
              className="border-b border-[#E4E4E4] last:border-b-0 hover:bg-gray-50"
            >
              <TableCell className="pl-4">
                <Checkbox
                  checked={selectedExams.includes(exam.id)}
                  onCheckedChange={() => onSelectExam(exam.id)}
                />
              </TableCell>
              <TableCell className="text-[#333] text-xs font-medium leading-[13px]">
                {exam.title}
              </TableCell>
              <TableCell>
                <Badge variant={getExamTypeBadgeVariant(exam.type)} className="text-xs">
                  {formatExamType(exam.type)}
                </Badge>
              </TableCell>
              <TableCell className="text-[#333] text-xs font-medium">
                {exam.duration ? `${exam.duration} min` : 'N/A'}
              </TableCell>
              <TableCell className="text-[#333] text-xs font-medium">
                {exam.questions || 0}
              </TableCell>
              <TableCell className="text-[#333] text-xs font-medium">
                {exam.scheduledAt ? format(new Date(exam.scheduledAt), "MMM dd, yyyy") : 'N/A'}
              </TableCell>
              <TableCell className="text-[#333] text-xs font-medium">
                {exam.scheduledAt ? format(new Date(exam.scheduledAt), "h:mm a") : 'N/A'}
              </TableCell>
              <TableCell className="text-[#333] text-xs font-medium">
                {exam.studentsTaken || 0}
              </TableCell>
              <TableCell>
                <Badge 
                  variant={exam.status === 'Published' ? 'default' : 'secondary'}
                  className="text-xs"
                >
                  {exam.status}
                </Badge>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      
      {exams.length === 0 && (
        <div className="flex flex-col items-center justify-center py-8 text-gray-500">
          <div className="text-sm">No exams available</div>
          <div className="text-xs text-gray-400">Create exams first to use Quick Schedule</div>
        </div>
      )}
    </div>
  );
}
