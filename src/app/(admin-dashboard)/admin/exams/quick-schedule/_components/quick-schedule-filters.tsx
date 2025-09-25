import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Users } from "lucide-react";

interface QuickScheduleFiltersProps {
  searchValue: string;
  onSearchChange: (value: string) => void;
  selectedExamsCount: number;
  onAssignToStudents: () => void;
}

export function QuickScheduleFilters({
  searchValue,
  onSearchChange,
  selectedExamsCount,
  onAssignToStudents,
}: QuickScheduleFiltersProps) {
  return (
    <div className="flex items-center gap-4 mb-6">
      {/* Search */}
      <div className="relative flex-1 max-w-[234px]">
        <div className="absolute left-[3px] top-1/2 -translate-y-1/2 w-6 h-6 bg-gradient-to-r from-[#155BE9] to-[#BD23EF] rounded-sm flex items-center justify-center">
          <Search className="h-3 w-3 text-white" />
        </div>
        <Input
          placeholder="Search Exams..."
          value={searchValue}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pl-[37px] border-[#E4E4E4] text-black placeholder:text-[#989898] h-[30px]"
        />
      </div>

      <div className="flex items-center gap-4 ml-auto">
        {/* Selection Summary */}
        <div className="text-xs text-[#333]">
          {selectedExamsCount} exam{selectedExamsCount !== 1 ? 's' : ''} selected
        </div>

        {/* Assign to Students Button */}
        {selectedExamsCount > 0 && (
          <Button
            onClick={onAssignToStudents}
            className="bg-[#0C5FED] hover:bg-[#0C5FED]/90 text-white h-8 px-4 text-xs gap-2"
          >
            <Users className="h-3 w-3" />
            Assign to Students ({selectedExamsCount})
          </Button>
        )}
      </div>
    </div>
  );
}
