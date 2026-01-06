import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { usePermission } from "@/hooks/use-permission";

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
  instructors?: string[];
  basePath?: string; // Base path for navigation (defaults to "/admin/events")
}

export function EventsFilters({
  filters,
  onFiltersChange,
  searchValue,
  onSearchChange,
  basePath = "/admin/events",
}: EventsFiltersProps) {
  const router = useRouter();
  const { canCreate } = usePermission("Event", "Events");

  const handleNewSchedule = () => {
    router.push(`${basePath}/new`);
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
          className="pl-[37px] border-[#E4E4E4] dark:border-border text-black dark:text-foreground placeholder:text-[#989898] dark:placeholder:text-muted-foreground h-[30px] dark:bg-input"
        />
      </div>

      {/* Filters */}
      <div className="flex items-center gap-4 ml-auto">

        {/* Type Filter */}
        <div className="relative">
          <Select
            value={filters.type || ""}
            onValueChange={(value) =>
              onFiltersChange({ type: (value || "") as EventTypeFilter })
            }
          >
            <SelectTrigger
              className={`h-[30px] w-[120px] text-xs border-[#E4E4E4] ${
                filters.type
                  ? "pr-8 [&>svg]:hidden" /* HIDE dropdown icon when filter selected */
                  : ""
              }`}
            >
              <SelectValue placeholder="Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="coach">Coaching</SelectItem>
              <SelectItem value="webinar">Webinar</SelectItem>
              <SelectItem value="group coaching">Group Coaching</SelectItem>
            </SelectContent>
          </Select>

          {filters.type && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onFiltersChange({ type: "" });
              }}
              className="absolute right-6 top-1/2 -translate-y-1/2 h-4 w-4 flex items-center justify-center hover:bg-gray-200 rounded-full z-20"
            >
              <X className="h-3 w-3 text-gray-500 hover:text-gray-700" strokeWidth={2.5} />
            </button>
          )}
        </div>

        {/* Status Filter */}
        <div className="relative">
          <Select
            value={filters.status || ""}
            onValueChange={(value) =>
              onFiltersChange({ status: (value || "") as EventStatusFilter })
            }
          >
            <SelectTrigger
              className={`h-[30px] w-[120px] text-xs border-[#E4E4E4] ${
                filters.status ? "pr-8 [&>svg]:hidden" : ""
              }`}
            >
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="scheduled">Scheduled</SelectItem>
            </SelectContent>
          </Select>

          {filters.status && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onFiltersChange({ status: "" });
              }}
              className="absolute right-6 top-1/2 -translate-y-1/2 h-4 w-4 flex items-center justify-center hover:bg-gray-200 rounded-full z-20"
            >
              <X className="h-3 w-3 text-gray-500 hover:text-gray-700" strokeWidth={2.5} />
            </button>
          )}
        </div>

        {/* Instructor Filter */}
        <div className="relative">
          <Select
            value={filters.instructor || ""}
            onValueChange={(value) => onFiltersChange({ instructor: value || "" })}
          >
            <SelectTrigger
              className={`h-[30px] w-[140px] text-xs border-[#E4E4E4] ${
                filters.instructor ? "pr-8 [&>svg]:hidden" : ""
              }`}
            >
              <SelectValue placeholder="Instructor" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="learner">Learner</SelectItem>
              <SelectItem value="instructor">Instructor</SelectItem>
              <SelectItem value="company admin">Company Admin</SelectItem>
            </SelectContent>
          </Select>

          {filters.instructor && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onFiltersChange({ instructor: "" });
              }}
              className="absolute right-6 top-1/2 -translate-y-1/2 h-4 w-4 flex items-center justify-center hover:bg-gray-200 rounded-full z-20"
            >
              <X className="h-3 w-3 text-gray-500 hover:text-gray-700" strokeWidth={2.5} />
            </button>
          )}
        </div>

        {/* New Schedule Button */}
        {canCreate && (
          <Button
            type="button"
            onClick={handleNewSchedule}
            className="bg-[#0C5FED] hover:bg-[#0C5FED]/90 text-white h-[30px] px-4 text-xs"
          >
            + New Schedule
          </Button>
        )}
      </div>
    </div>
  );
}
