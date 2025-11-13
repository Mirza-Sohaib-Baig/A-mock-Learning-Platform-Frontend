import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search } from "lucide-react";
import { useRouter } from "next/navigation";

type EventTypeFilter = "" | "coach" | "webinar" | "group coaching";
type EventStatusFilter = "" | "scheduled" | "completed";

interface EventsFiltersProps {
  filters: {
    search: string;
    type: EventTypeFilter;
    status: EventStatusFilter;
    instructor: string;
  };
  onFiltersChange: (filters: Partial<EventsFiltersProps["filters"]>) => void;
  searchValue: string;
  onSearchChange: (value: string) => void;
  instructors?: string[]; // Optional, not used anymore but kept for compatibility
}

export function EventsFilters({
  filters,
  onFiltersChange,
  searchValue,
  onSearchChange,
}: EventsFiltersProps) {
  const router = useRouter();

  const handleNewSchedule = () => {
    router.push("/admin/events/new");
  };

  return (
    <div className="flex items-center gap-4 mb-6">
      {/* Search */}
      <div className="relative flex-1 max-w-[300px]">
        <div className="absolute left-[3px] top-1/2 -translate-y-1/2 w-6 h-6 bg-gradient-to-r from-[#155BE9] to-[#BD23EF] rounded-sm flex items-center justify-center">
          <Search className="h-3 w-3 text-white" />
        </div>
        <Input
          placeholder="Search Session & Events"
          value={searchValue}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pl-[37px] border-[#E4E4E4] text-black placeholder:text-[#989898] h-[30px]"
        />
      </div>

      {/* Filters */}
      <div className="flex items-center gap-4 ml-auto">
        <Select
          value={filters.type || ""}
          onValueChange={(value) =>
            onFiltersChange({ type: (value || "") as EventTypeFilter })
          }
        >
          <SelectTrigger className="h-[30px] w-[120px] text-xs border-[#E4E4E4]">
            <SelectValue placeholder="Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="coach">Coaching</SelectItem>
            <SelectItem value="webinar">Webinar</SelectItem>
            <SelectItem value="group coaching">Group Coaching</SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={filters.status || ""}
          onValueChange={(value) =>
            onFiltersChange({ status: (value || "") as EventStatusFilter })
          }
        >
          <SelectTrigger className="h-[30px] w-[120px] text-xs border-[#E4E4E4]">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="completed">Completed</SelectItem>
            <SelectItem value="scheduled">Scheduled</SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={filters.instructor || ""}
          onValueChange={(value) => onFiltersChange({ instructor: value || "" })}
        >
          <SelectTrigger className="h-[30px] w-[140px] text-xs border-[#E4E4E4]">
            <SelectValue placeholder="Instructor" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="learner">Learner</SelectItem>
            <SelectItem value="instructor">Instructor</SelectItem>
            <SelectItem value="company admin">Company Admin</SelectItem>
          </SelectContent>
        </Select>

        {/* New Schedule Button */}
        <Button
          type="button"
          onClick={handleNewSchedule}
          className="bg-[#0C5FED] hover:bg-[#0C5FED]/90 text-white h-[30px] px-4 text-xs"
        >
          + New Schedule
        </Button>
      </div>
    </div>
  );
}

