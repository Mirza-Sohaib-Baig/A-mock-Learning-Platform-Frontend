import { Badge } from "@/components/ui/badge";
import { Exam } from "@/types/exam";

interface ExamStatusBadgeProps {
  status: Exam['status'];
}

export function ExamStatusBadge({ status }: ExamStatusBadgeProps) {
  const getStatusConfig = (status: Exam['status']) => {
    switch (status) {
      case 'Draft':
        return { variant: 'secondary' as const, className: 'bg-gray-100 text-gray-700' };
      case 'Published':
        return { variant: 'default' as const, className: 'bg-green-100 text-green-700' };
      case 'Active':
        return { variant: 'default' as const, className: 'bg-blue-100 text-blue-700' };
      case 'Completed':
        return { variant: 'default' as const, className: 'bg-purple-100 text-purple-700' };
      case 'Cancelled':
        return { variant: 'destructive' as const, className: 'bg-red-100 text-red-700' };
      default:
        return { variant: 'secondary' as const, className: 'bg-gray-100 text-gray-700' };
    }
  };

  const config = getStatusConfig(status);

  return (
    <Badge variant={config.variant} className={config.className}>
      {status}
    </Badge>
  );
} 