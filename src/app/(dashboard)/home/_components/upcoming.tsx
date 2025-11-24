"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar } from "lucide-react";
import { UpcomingExamBooking } from "@/services/upcoming-exams-api";
import { EventCard } from "@/services/events-api";
import { format } from "date-fns";
import { parseBackendDate } from "@/lib/timezone-utils";

interface UpcomingItem {
  id: string;
  title: string;
  startTime: Date;
  endTime: Date;
  type: "exam" | "event";
  durationHours: number;
  // For navigation
  examId?: string;
  eventId?: string;
  // Original date strings from backend (for timezone-preserving formatting)
  startTimeString?: string;
  endTimeString?: string;
}

interface UpcomingProps {
  exams: UpcomingExamBooking[];
  events: EventCard[];
}

// Calculate duration in hours from start and end times
function calculateDurationHours(startTime: Date, endTime: Date): number {
  const diffMs = endTime.getTime() - startTime.getTime();
  const diffHours = diffMs / (1000 * 60 * 60);
  return diffHours;
}

// Format duration for display (e.g., "2H", "42M")
function formatDuration(hours: number): string {
  if (hours >= 1) {
    // For 1 hour or more, show whole hours (e.g., "2H", "3H")
    return `${Math.round(hours)}H`;
  } else {
    // For less than 1 hour, show minutes (e.g., "42M", "30M")
    const minutes = Math.round(hours * 60);
    return `${minutes}M`;
  }
}

// Format date and time for display (e.g., "Dec 1, 1:05 PM - 2:05 PM")
// Backend sends dates in user's profile timezone, so we extract components directly
function formatDateTime(startTime: Date, endTime: Date, startTimeString?: string, endTimeString?: string): string {
  // Try to extract from original ISO strings to avoid browser timezone conversion
  if (startTimeString && endTimeString) {
    const startMatch = startTimeString.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})/);
    const endMatch = endTimeString.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})/);
    
    if (startMatch && endMatch) {
      const [, , startMonth, startDay, startHour, startMinute] = startMatch;
      const [, , , , endHour, endMinute] = endMatch;
      
      const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
      const monthName = monthNames[parseInt(startMonth) - 1];
      const dayNum = parseInt(startDay);
      
      const startHour12 = parseInt(startHour) % 12 || 12;
      const startAmpm = parseInt(startHour) >= 12 ? "PM" : "AM";
      const endHour12 = parseInt(endHour) % 12 || 12;
      const endAmpm = parseInt(endHour) >= 12 ? "PM" : "AM";
      
      return `${monthName} ${dayNum}, ${startHour12}:${startMinute} ${startAmpm} - ${endHour12}:${endMinute} ${endAmpm}`;
    }
  }
  
  // Fallback: use date-fns format (will convert to browser timezone)
  const dateStr = format(startTime, "MMM d");
  const startTimeStr = format(startTime, "h:mm a");
  const endTimeStr = format(endTime, "h:mm a");
  return `${dateStr}, ${startTimeStr} - ${endTimeStr}`;
}

export function Upcoming({ exams, events }: UpcomingProps) {

  // Combine and transform exams and events into a unified list
  const upcomingItems: UpcomingItem[] = [];

  // Add exams (only those with timeslots - skip pre-assessments without scheduled times)
  exams.forEach((exam) => {
    try {
      // Skip exams without timeslots (pre-assessments)
      if (!exam.timeslot) {
        return;
      }

      // Backend already converts dates to user's timezone
      // For exams, we need to construct from date/time strings if not already in ISO format
      // If timeslot has full ISO datetime, use it; otherwise construct it
      const startTimeStr = exam.timeslot.startTime?.includes("T") 
        ? exam.timeslot.startTime 
        : `${exam.timeslot.date}T${exam.timeslot.startTime}`;
      const endTimeStr = exam.timeslot.endTime?.includes("T")
        ? exam.timeslot.endTime
        : `${exam.timeslot.date}T${exam.timeslot.endTime}`;
      
      const startTime = parseBackendDate(startTimeStr);
      const endTime = parseBackendDate(endTimeStr);

      if (startTime && endTime && !isNaN(startTime.getTime()) && !isNaN(endTime.getTime())) {
        upcomingItems.push({
          id: exam.bookingId,
          title: exam.exam.title,
          startTime,
          endTime,
          type: "exam",
          durationHours: calculateDurationHours(startTime, endTime),
          examId: exam.exam.examId,
          // Store original date strings for formatting
          startTimeString: startTimeStr,
          endTimeString: endTimeStr,
        });
      }
    } catch (error) {
      console.error("Error processing exam:", error);
    }
  });

  // Add events
  events.forEach((event) => {
    try {
      // Backend already converts dates to user's timezone - parse as-is
      const startTime = parseBackendDate(event.startTime);
      const endTime = parseBackendDate(event.endTime);

      if (startTime && endTime && !isNaN(startTime.getTime()) && !isNaN(endTime.getTime())) {
        upcomingItems.push({
          id: event.id,
          title: event.title,
          startTime,
          endTime,
          type: "event",
          durationHours: calculateDurationHours(startTime, endTime),
          eventId: event.id,
          // Store original date strings for formatting
          startTimeString: event.startTime,
          endTimeString: event.endTime,
        } as any);
      }
    } catch (error) {
      console.error("Error processing event:", error);
    }
  });

  // Sort by start time (soonest first)
  upcomingItems.sort((a, b) => a.startTime.getTime() - b.startTime.getTime());

  // Limit to 6 items (as shown in Figma)
  const displayItems = upcomingItems.slice(0, 6);


  if (displayItems.length === 0) {
    return (
      <Card>
        <CardHeader className="pb-2 lg:pb-3">
          <CardTitle className="text-base lg:text-lg font-semibold">Upcoming</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-xs text-gray-500 py-2">No upcoming exams or events</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-2 lg:pb-3">
        <CardTitle className="text-base lg:text-lg font-semibold">Upcoming</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {displayItems.map((item) => {
          return (
            <div
              key={item.id}
              className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 bg-white shadow-sm"
            >
              {/* Duration Badge */}
              <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-white font-semibold text-xs">
                {formatDuration(item.durationHours)}
              </div>

              {/* Title and Date/Time */}
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-xs text-gray-900 mb-0.5 truncate">
                  {item.title}
                </div>
                <div className="flex items-center gap-1.5 text-[10px] text-gray-500">
                  <Calendar className="h-3 w-3" />
                  <span>{formatDateTime(
                    item.startTime, 
                    item.endTime,
                    item.startTimeString,
                    item.endTimeString
                  )}</span>
                </div>
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}

