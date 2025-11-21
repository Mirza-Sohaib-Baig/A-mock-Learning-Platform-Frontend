import { EventCard } from "@/services/events-api";
import { format } from "date-fns";

interface UpcomingCoachingProps {
  sessions: EventCard[];
}

function formatEventTime(event: EventCard): string {
  try {
    const startDate = new Date(event.startTime);
    const endDate = new Date(event.endTime);
    
    const dateStr = format(startDate, "MMM d");
    const startTimeStr = format(startDate, "h:mm a");
    const endTimeStr = format(endDate, "h:mm a");
    
    return `${dateStr} • ${startTimeStr} - ${endTimeStr}`;
  } catch (error) {
    return `${event.startTime} - ${event.endTime}`;
  }
}

export function UpcomingCoaching({ sessions }: UpcomingCoachingProps) {
  if (!sessions || sessions.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-3 lg:p-4">
        <div className="font-semibold text-sm lg:text-base mb-2 lg:mb-3">
          Upcoming Coaching Session
        </div>
        <div className="text-xs text-gray-500">No upcoming coaching sessions</div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-3 lg:p-4">
      <div className="font-semibold text-sm lg:text-base mb-2 lg:mb-3">
        Upcoming Coaching Session
      </div>
      <div className="space-y-2 lg:space-y-3">
        {sessions.slice(0, 3).map((session) => (
          <div key={session.id} className="flex items-center gap-2 lg:gap-3">
            <div className="w-1 h-6 lg:h-8 bg-blue-500 rounded-full"></div>
            <div>
              <div className="font-semibold text-xs lg:text-sm">
                {session.title}
                {session.instructor && ` - ${session.instructor}`}
              </div>
              <div className="text-xs text-gray-500">
                {formatEventTime(session)}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
