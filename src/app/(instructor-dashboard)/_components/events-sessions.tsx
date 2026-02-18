"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ChevronRight, MessageCircle } from "lucide-react";
import { InstructorDashboardEvent } from "@/types/instructor-dashboard";
import { useRouter } from "next/navigation";
import { format, parseISO, differenceInHours, differenceInMinutes } from "date-fns";

interface EventsSessionsProps {
  events?: InstructorDashboardEvent[];
  isLoading?: boolean;
}

export function EventsSessions({ events = [], isLoading }: EventsSessionsProps) {
  const router = useRouter();

  // Format event date and time
  const formatEventDateTime = (startTime: string, endTime: string): string => {
    try {
      const start = parseISO(startTime);
      const end = parseISO(endTime);
      
      // Format: "15 Sept, 10:00 AM - 12:00 PM"
      const startFormatted = format(start, "d MMM, h:mm a");
      const endFormatted = format(end, "h:mm a");
      
      return `${startFormatted} - ${endFormatted}`;
    } catch (error) {
      return "Invalid date";
    }
  };

  // Calculate duration in hours
  const calculateDuration = (startTime: string, endTime: string): string => {
    try {
      const start = parseISO(startTime);
      const end = parseISO(endTime);
      
      const hours = differenceInHours(end, start);
      const minutes = differenceInMinutes(end, start) % 60;
      
      if (hours > 0) {
        return minutes > 0 ? `${hours}H ${minutes}M` : `${hours}H`;
      }
      return `${minutes}M`;
    } catch (error) {
      return "N/A";
    }
  };

  // Handle event click - navigate to event detail page
  const handleEventClick = (eventId: string) => {
    router.push(`/instructor/events/${eventId}`);
  };

  // Show loading state
  if (isLoading) {
    return (
      <div className="relative">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-foreground">
              Events & Sessions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="flex items-center gap-3 p-3 bg-muted rounded-lg animate-pulse"
                >
                  <div className="flex-shrink-0 w-12 h-12 bg-gray-300 dark:bg-gray-700 rounded-lg"></div>
                  <div className="flex-1 min-w-0">
                    <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded mb-2"></div>
                    <div className="h-3 bg-gray-300 dark:bg-gray-700 rounded w-2/3"></div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Show empty state
  if (!events || events.length === 0) {
    return (
      <div className="relative">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-foreground">
              Events & Sessions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center py-6 text-muted-foreground text-sm">
              No events assigned yet
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="relative">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-foreground">
            Events & Sessions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {events.slice(0, 5).map((event) => (
              <div
                key={event.id}
                onClick={() => handleEventClick(event.id)}
                className="flex items-center gap-3 p-3 bg-muted rounded-lg hover:bg-muted/80 transition-colors cursor-pointer"
              >
                {/* Duration Indicator */}
                <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-xs">
                    {calculateDuration(event.startTime, event.endTime)}
                  </span>
                </div>

                {/* Event Details */}
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-foreground text-sm mb-1 truncate">
                    {event.title}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {formatEventDateTime(event.startTime, event.endTime)}
                  </div>
                </div>

                {/* Navigation Arrow */}
                <div className="flex-shrink-0">
                  <ChevronRight className="w-4 h-4 text-blue-600" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Floating Chatbot Icon */}
      <div className="absolute -bottom-4 -right-4 w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center shadow-lg hover:shadow-xl transition-shadow cursor-pointer">
        <MessageCircle className="w-6 h-6 text-white" />
      </div>
    </div>
  );
}
