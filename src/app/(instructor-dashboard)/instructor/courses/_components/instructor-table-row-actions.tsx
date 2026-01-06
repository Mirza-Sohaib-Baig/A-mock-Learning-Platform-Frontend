import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useDeleteCourse } from "@/hooks/use-instructor-courses";
import { Course } from "@/types/course";
import { AlertTriangle, Edit, Eye, Loader2, MoreVertical, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { usePermission } from "@/hooks/use-permission";

interface InstructorTableRowActionsProps {
  course: Course;
  onDeleted?: () => void;
  onEdit?: (courseId: string) => void;
}

export function InstructorTableRowActions({ course, onDeleted, onEdit }: InstructorTableRowActionsProps) {
  const router = useRouter();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const deleteCourseMutation = useDeleteCourse();
  const { canView, canEdit, canDelete } = usePermission("Course", "Courses");
  const { canEdit: canEditContent } = usePermission("Course", "Content");

  const handleDelete = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    console.log('Delete button clicked, starting deletion...');
    
    try {
      await deleteCourseMutation.mutateAsync(course.courseId);
      console.log('Deletion completed successfully');
      setDeleteDialogOpen(false);
      setDropdownOpen(false);
      if (onDeleted) onDeleted();
    } catch (error) {
      console.error('Failed to delete course:', error);
    }
  };

  const handleViewDetails = () => {
    router.push(`/instructor/courses/${course.courseId}`);
  };

  const handleEditContent = () => {
    router.push(`/lesson-editor/${course.courseId}`);
  };

  const handleEdit = () => {
    if (onEdit) {
      onEdit(course.courseId);
    }
  };

  // Prevent dialog from closing during deletion
  const handleDialogOpenChange = (open: boolean) => {
    if (deleteCourseMutation.isPending) {
      console.log('Dialog close prevented during deletion');
      return;
    }
    setDeleteDialogOpen(open);
  };

  // Only show dropdown if user has at least one permission
  if (!canView && !canEdit && !canEditContent && !canDelete) {
    return null;
  }

  return (
    <DropdownMenu open={dropdownOpen} onOpenChange={setDropdownOpen}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="h-8 w-8 p-0">
          <span className="sr-only">Open menu</span>
          <MoreVertical className="h-4 w-4 text-[#989898]" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {canView && (
          <DropdownMenuItem onClick={handleViewDetails}>
            <Eye className="h-4 w-4 mr-2" />
            View Details
          </DropdownMenuItem>
        )}
        {canEditContent && (
          <DropdownMenuItem onClick={handleEditContent}>
            <Edit className="h-4 w-4 mr-2" />
            Edit Content
          </DropdownMenuItem>
        )}
        {canEdit && (
          <DropdownMenuItem onClick={handleEdit}>
            <Edit className="h-4 w-4 mr-2" />
            Edit course
          </DropdownMenuItem>
        )}
        {canDelete && (
          <AlertDialog open={deleteDialogOpen} onOpenChange={handleDialogOpenChange}>
            <AlertDialogTrigger asChild>
              <DropdownMenuItem
                className="text-red-600 hover:text-red-600"
                onSelect={e => e.preventDefault()}
                onClick={() => setDeleteDialogOpen(true)}
                disabled={deleteCourseMutation.isPending}
              >
                <Trash2 className="h-4 w-4 mr-2" />
                {deleteCourseMutation.isPending ? "Deleting..." : "Delete course"}
              </DropdownMenuItem>
            </AlertDialogTrigger>
            <AlertDialogContent className="sm:max-w-[425px]">
              <AlertDialogHeader>
                <div className="flex items-center gap-3">
                  <div className="flex-shrink-0">
                    <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                      <AlertTriangle className="w-5 h-5 text-red-600" />
                    </div>
                  </div>
                  <div>
                    <AlertDialogTitle className="text-lg font-semibold text-gray-900">
                      Delete Course
                    </AlertDialogTitle>
                    <AlertDialogDescription className="text-gray-600">
                      Are you sure you want to delete <span className="font-medium text-gray-900">
                        {course.title}
                      </span>? This action cannot be undone and will permanently remove the course from the system.
                    </AlertDialogDescription>
                  </div>
                </div>
              </AlertDialogHeader>
              <AlertDialogFooter className="gap-3">
                <AlertDialogCancel
                  className="border-gray-300 text-gray-700 hover:bg-gray-50"
                  disabled={deleteCourseMutation.isPending}
                >
                  Cancel
                </AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleDelete}
                  className="bg-red-600 hover:bg-red-700 text-white"
                  disabled={deleteCourseMutation.isPending}
                >
                  {deleteCourseMutation.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Deleting course...
                    </>
                  ) : (
                    "Delete Course"
                  )}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
