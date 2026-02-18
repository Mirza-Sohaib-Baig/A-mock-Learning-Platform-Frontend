"use client";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import { MoreVertical, Eye, Trash2, AlertTriangle } from "lucide-react";
import { InstructorLearner } from "@/types/instructor-learners";
import { useRouter } from "next/navigation";
import { useState, useMemo } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useSidebar } from "@/hooks/use-sidebar";
import { hasWhoamiPermission } from "@/lib/whoami-permissions";

interface LearnerRowActionsProps {
  learner: InstructorLearner;
  onDelete: (userId: string) => void;
  isDeleting?: boolean;
}

export function LearnerRowActions({
  learner,
  onDelete,
  isDeleting = false,
}: LearnerRowActionsProps) {
  const router = useRouter();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const { whoamiUser } = useAuth();
  const { selectedRoleId } = useSidebar();

  const canView = useMemo(
    () => hasWhoamiPermission(whoamiUser, "My Learner", "Learner", "View", selectedRoleId),
    [whoamiUser, selectedRoleId]
  );
  const canDelete = useMemo(
    () => hasWhoamiPermission(whoamiUser, "My Learner", "Learner", "Delete", selectedRoleId),
    [whoamiUser, selectedRoleId]
  );

  const handleViewDetail = () => {
    router.push(`/instructor/learners/${learner.userId}`);
  };

  const handleDeleteConfirm = () => {
    onDelete(learner.userId);
    setDeleteDialogOpen(false);
  };

  const showMenu = canView || canDelete;

  if (!showMenu) return null;

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-8 w-8 p-0">
            <span className="sr-only">Open menu</span>
            <MoreVertical className="h-4 w-4 text-[#989898]" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          {canView && (
            <DropdownMenuItem onClick={handleViewDetail}>
              <Eye className="mr-2 h-4 w-4" />
              View detail
            </DropdownMenuItem>
          )}
          {canDelete && (
          <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
            <AlertDialogTrigger asChild>
              <DropdownMenuItem
                className="text-red-600 focus:text-red-600"
                onSelect={(e) => e.preventDefault()}
                onClick={() => setDeleteDialogOpen(true)}
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Delete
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
                      Delete Learner
                    </AlertDialogTitle>
                    <AlertDialogDescription className="text-gray-600">
                      Are you sure you want to remove{" "}
                      <span className="font-medium text-gray-900">{learner.name}</span> from your
                      learners? This action cannot be undone.
                    </AlertDialogDescription>
                  </div>
                </div>
              </AlertDialogHeader>
              <AlertDialogFooter className="gap-3">
                <AlertDialogCancel className="border-gray-300 text-gray-700 hover:bg-gray-50">
                  Cancel
                </AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleDeleteConfirm}
                  className="bg-red-600 hover:bg-red-700 text-white"
                  disabled={isDeleting}
                >
                  {isDeleting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                      Deleting...
                    </>
                  ) : (
                    "Delete"
                  )}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
}
