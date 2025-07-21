"use client";

import { useState } from "react";
import { ArrowLeft, MoreHorizontal, MoreVertical } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { CollaborateModal } from "./collaborate-modal";

interface CourseBuilderHeaderProps {
  onSaveAndExit: () => void;
  onProceed: () => void;
  courseTitle?: string;
}

export function CourseBuilderHeader({
  onSaveAndExit,
  onProceed,
  courseTitle,
}: CourseBuilderHeaderProps) {
  const [isCollaborateModalOpen, setIsCollaborateModalOpen] = useState(false);
  return (
    <>
      <div className="flex items-center justify-between w-full px-6 py-4">
        <div className="flex items-center gap-4">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="icon" className="h-8 w-8">
                <MoreHorizontal className="h-4 w-4 text-[#989898]" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-20">
              <DropdownMenuItem className="text-sm">
                Saved item
              </DropdownMenuItem>
              <DropdownMenuItem
                className="text-sm cursor-pointer"
                onClick={() => setIsCollaborateModalOpen(true)}
              >
                Collaborate
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="flex items-center gap-3">
          <Button variant="secondary" size="sm" onClick={onSaveAndExit}>
            Save & Exit
          </Button>
          <Button size="sm" onClick={onProceed}>
            Proceed
          </Button>
        </div>
      </div>

      <CollaborateModal
        open={isCollaborateModalOpen}
        onOpenChange={setIsCollaborateModalOpen}
        courseTitle={courseTitle}
      />
    </>
  );
}
