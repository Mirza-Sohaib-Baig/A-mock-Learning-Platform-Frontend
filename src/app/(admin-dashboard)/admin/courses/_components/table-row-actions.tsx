import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { MoreVertical } from "lucide-react";
import { Course } from "@/types/course";
import { useRouter } from "next/navigation";

interface TableRowActionsProps {
  course: Course;
}

export function TableRowActions({ course }: TableRowActionsProps) {
  const router = useRouter();

  const handleViewContent = () => {
    // Convert course name to URL-friendly format
    const courseId = course.name.toLowerCase().replace(/\s+/g, '-');
    router.push(`/courses/content/${courseId}`);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="h-8 w-8 p-0">
          <span className="sr-only">Open menu</span>
          <MoreVertical className="h-4 w-4 text-[#989898]" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={handleViewContent}>
          View content
        </DropdownMenuItem>
        <DropdownMenuItem>View details</DropdownMenuItem>
        <DropdownMenuItem className="text-red-600 hover:text-red-600">
          Delete course
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
