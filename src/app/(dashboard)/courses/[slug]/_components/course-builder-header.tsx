"use client";

import { ArrowLeft, MoreHorizontal, MoreVertical } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface CourseBuilderHeaderProps {
  onSaveAndExit: () => void;
  onProceed: () => void;
  onBack: () => void;
}

export function CourseBuilderHeader({
  onSaveAndExit,
  onProceed,
  onBack,
}: CourseBuilderHeaderProps) {
  return (
    <div className="flex items-center justify-between w-full px-6 py-4">
      <div className="flex items-center gap-4">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="icon" className="h-8 w-8">
              <MoreHorizontal className="h-4 w-4 text-[#989898]" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-20">
            <DropdownMenuItem className="text-sm">Saved item</DropdownMenuItem>
            <DropdownMenuItem className="text-sm">Collaborate</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="flex items-center gap-3">
        <Button
          variant="outline"
          size="sm"
          onClick={onProceed}
          className="h-8 px-4 bg-blue-600 text-white hover:bg-blue-700 border-0"
        >
          Proceed
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={onSaveAndExit}
          className="h-8 px-4 bg-gray-800 text-white hover:bg-gray-900 border-0"
        >
          Save & Exit
        </Button>
      </div>
    </div>
  );
}
