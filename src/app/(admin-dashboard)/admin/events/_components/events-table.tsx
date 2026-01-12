import { Checkbox } from "@/components/ui/checkbox";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { type EventCard } from "@/services/events-api";
import { EventRowActions } from "./event-row-actions";
import { useMemo } from "react";
import Link from "next/link";

interface EventsTableProps {
  events: EventCard[];
  selectedEvents: string[];
  onSelectEvent: (eventId: string) => void;
  onSelectAll: (selected: boolean) => void;
  basePath?: string;
}

export function EventsTable({
  events,
  selectedEvents,
  onSelectEvent,
  onSelectAll,
  basePath = "/admin/events",
}: EventsTableProps) {
  const allSelected =
    events.length > 0 && selectedEvents.length === events.length;

  return (
    <div className="border border-[#E4E4E4] dark:border-border rounded-[10px] bg-white dark:bg-card mb-4 overflow-hidden">
      <Table className="table-fixed w-full">
        <TableHeader>
          <TableRow className="border-b border-[#E4E4E4] dark:border-border h-12">
            <TableHead className="w-12 pl-4 h-12">
              <Checkbox checked={allSelected} onCheckedChange={onSelectAll} />
            </TableHead>
            <TableHead className="text-[#989898] dark:text-muted-foreground text-xs font-medium h-12">
              Session Name
            </TableHead>
            <TableHead className="text-[#989898] dark:text-muted-foreground text-xs font-medium h-12">
              Type
            </TableHead>
            <TableHead className="text-[#989898] dark:text-muted-foreground text-xs font-medium h-12">
              Date & Time
            </TableHead>
            <TableHead className="text-[#989898] dark:text-muted-foreground text-xs font-medium h-12">
              Attendees
            </TableHead>
            <TableHead className="text-[#989898] dark:text-muted-foreground text-xs font-medium h-12">
              Status
            </TableHead>
            <TableHead className="w-12 h-12"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {events.length === 0 ? (
            <TableRow className="h-12">
              <TableCell colSpan={7} className="text-center py-8 text-sm text-gray-500 dark:text-muted-foreground h-12">
                No events found
              </TableCell>
            </TableRow>
          ) : (
            events.map((event) => (
              <EventTableRow
                key={event.webinarId}
                event={event}
                isSelected={selectedEvents.includes(event.webinarId)}
                onSelect={() => onSelectEvent(event.webinarId)}
                basePath={basePath}
              />
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}

function EventTableRow({
  event,
  isSelected,
  onSelect,
  basePath = "/admin/events",
}: {
  event: EventCard;
  isSelected: boolean;
  onSelect: () => void;
  basePath?: string;
}) {
  const { date, time } = useMemo(() => {
    try {
      const d = new Date(event.startTime);
      return {
        date: d.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        }),
        time: d.toLocaleTimeString("en-US", {
          hour: "numeric",
          minute: "2-digit",
        }),
      };
    } catch {
      return { date: event.startTime, time: "" };
    }
  }, [event.startTime]);

  const typeLabel = useMemo(() => {
    const raw = (event.type || "").toLowerCase().replace(/_/g, " ");
    if (raw === "coach") return "Coach";
    if (raw === "webinar") return "Webinar";
    if (raw === "group coaching") return "Group Coaching";
    return "Session";
  }, [event.type]);

  // Determine status from API response - show the exact status from API
  const status = useMemo(() => {
    // Use API status if available - display it as-is
    if (event.status) {
      const apiStatus = event.status.toLowerCase();
      switch (apiStatus) {
        case "completed":
          return { label: "Completed", bgColor: "bg-green-100", textColor: "text-green-700" };
        case "cancelled":
          return { label: "Cancelled", bgColor: "bg-red-100", textColor: "text-red-700" };
        case "published":
          // For published events, determine status based on time
          const now = Date.now();
          const startTime = new Date(event.startTime).getTime();
          const endTime = new Date(event.endTime).getTime();
          
          if (endTime < now) {
            return { label: "Completed", bgColor: "bg-green-100", textColor: "text-green-700" };
          } else if (startTime > now) {
            return { label: "Scheduled", bgColor: "bg-blue-100", textColor: "text-blue-700" };
          } else {
            return { label: "In Progress", bgColor: "bg-orange-100", textColor: "text-orange-700" };
          }
        default:
          // For any other status, show it as-is with proper capitalization
          return { 
            label: apiStatus.charAt(0).toUpperCase() + apiStatus.slice(1), 
            bgColor: "bg-gray-100 dark:bg-gray-800",
            textColor: "text-gray-700 dark:text-gray-400"
          };
      }
    }
    
    // Fallback: calculate status based on current time if no API status
    const now = Date.now();
    const startTime = new Date(event.startTime).getTime();
    const endTime = new Date(event.endTime).getTime();

    if (endTime < now) {
      return { label: "Completed", bgColor: "bg-green-100", textColor: "text-green-700" };
    } else if (startTime > now) {
      return { label: "Scheduled", bgColor: "bg-blue-100", textColor: "text-blue-700" };
    } else {
      return { label: "In Progress", bgColor: "bg-orange-100", textColor: "text-orange-700" };
    }
  }, [event.status, event.startTime, event.endTime]);

  // Get attendees count from event data
  const attendeesCount = event.attendeesCount ?? event.attendees?.length ?? 0;

  return (
    <TableRow
      className="border-b border-[#E4E4E4] dark:border-border last:border-b-0 h-12"
    >
      <TableCell className="pl-4 h-12 py-0">
        <Checkbox checked={isSelected} onCheckedChange={onSelect} />
      </TableCell>
      <TableCell className="text-[#333] dark:text-foreground text-xs font-medium leading-[13px] h-12 py-0">
        <Link
          href={`${basePath}/${event.webinarId}`}
          className="text-[#333] dark:text-foreground hover:text-blue-600 dark:hover:text-blue-400 hover:underline cursor-pointer transition-colors truncate block"
        >
          {event.title}
        </Link>
      </TableCell>
      <TableCell className="text-[#333] dark:text-foreground text-xs font-medium h-12 py-0">
        <div className="truncate">{typeLabel}</div>
      </TableCell>
      <TableCell className="text-[#333] dark:text-foreground text-xs font-medium h-12 py-0">
        <div className="truncate">{date}, {time}</div>
      </TableCell>
      <TableCell className="text-[#333] dark:text-foreground text-xs font-medium h-12 py-0">
        {attendeesCount}
      </TableCell>
      <TableCell className="text-[#333] dark:text-foreground text-xs font-medium h-12 py-0">
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${status.bgColor} ${status.textColor}`}>
          {status.label}
        </span>
      </TableCell>
      <TableCell className="h-12 py-0">
        <EventRowActions event={event} basePath={basePath} />
      </TableCell>
    </TableRow>
  );
}

