import { DaySchedule, Timeslot, TimeslotDisplay, TimeSlotTemplate } from "@/types/timeslot";
import { addMinutes, endOfDay, format, isAfter, isBefore, startOfDay } from "date-fns";

// Format timeslot for display
export function formatTimeslotDisplay(timeslot: Timeslot): TimeslotDisplay {
  // Parse the date and combine with time for display.
  // The API `date` can include a full ISO timestamp (e.g. 2025-12-05T00:00:00.000Z),
  // so concatenating strings can produce invalid values like
  // `2025-12-05T00:00:00.000ZT12:45:00`. Use `parseTimeString` with the
  // timeslot's date as the base to correctly set hours/minutes on that date.
  const baseDate = new Date(timeslot.date);
  const startDateTime = parseTimeString(timeslot.startTime, baseDate);
  const endDateTime = parseTimeString(timeslot.endTime, baseDate);
  
  return {
    id: timeslot.timeslotId,
    time: `${format(startDateTime, "hh:mm a")} - ${format(endDateTime, "hh:mm a")}`,
    date: format(startDateTime, "dd MMM yyyy"),
    capacity: `${timeslot.currentBookings}/${timeslot.maxCapacity}`,
    status: timeslot.status,
    isBooked: timeslot.currentBookings > 0,
    canEdit: timeslot.status === 'available' && timeslot.currentBookings === 0,
    canDelete: timeslot.currentBookings === 0,
  };
}

// Format time for input fields (HH:mm)
export function formatTimeForInput(date: Date): string {
  return format(date, "HH:mm");
}

// Parse time string to Date object
export function parseTimeString(timeString: string, baseDate: Date = new Date()): Date {
  const [hours, minutes] = timeString.split(":").map(Number);
  const date = new Date(baseDate);
  date.setHours(hours, minutes, 0, 0);
  return date;
}

// Convert time string to ISO string for a specific date
export function timeStringToISO(timeString: string, date: Date): string {
  const [hours, minutes] = timeString.split(":").map(Number);
  const isoDate = new Date(date);
  isoDate.setHours(hours, minutes, 0, 0);
  return isoDate.toISOString();
}

// Validate timeslot times
export function validateTimeslotTimes(startTime: string, endTime: string): string | null {
  const start = parseTimeString(startTime);
  const end = parseTimeString(endTime);
  
  if (isAfter(start, end)) {
    return "Start time must be before end time";
  }
  
  if (isBefore(end, start)) {
    return "End time must be after start time";
  }
  
  const duration = end.getTime() - start.getTime();
  const durationMinutes = duration / (1000 * 60);
  
  if (durationMinutes < 30) {
    return "Timeslot must be at least 30 minutes long";
  }
  
  if (durationMinutes > 480) {
    return "Timeslot cannot exceed 8 hours";
  }
  
  return null;
}

// Generate time slots between start and end time
export function generateTimeSlots(
  startTime: string,
  endTime: string,
  slotDuration: number,
  breakTime: number = 0
): TimeSlotTemplate[] {
  const slots: TimeSlotTemplate[] = [];
  const start = parseTimeString(startTime);
  const end = parseTimeString(endTime);
  
  let currentTime = new Date(start);
  
  while (isBefore(currentTime, end)) {
    const slotEnd = addMinutes(currentTime, slotDuration);
    
    if (isAfter(slotEnd, end)) {
      break;
    }
    
    slots.push({
      startTime: formatTimeForInput(currentTime),
      endTime: formatTimeForInput(slotEnd),
      duration: slotDuration,
    });
    
    // Add break time if specified
    if (breakTime > 0) {
      currentTime = addMinutes(slotEnd, breakTime);
    } else {
      currentTime = slotEnd;
    }
  }
  
  return slots;
}

// Generate day schedules for the week
export function generateDaySchedules(
  startTime: string,
  endTime: string,
  slotDuration: number,
  breakTime: number = 0,
  enabledDays: number[] = [1, 2, 3, 4, 5] // Monday to Friday by default
): DaySchedule[] {
  const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const slots = generateTimeSlots(startTime, endTime, slotDuration, breakTime);
  
  return dayNames.map((dayName, index) => ({
    day: index,
    dayName,
    slots,
    isEnabled: enabledDays.includes(index),
  }));
}

// Check if two timeslots overlap
export function doTimeslotsOverlap(
  start1: string,
  end1: string,
  start2: string,
  end2: string
): boolean {
  const start1Date = parseTimeString(start1);
  const end1Date = parseTimeString(end1);
  const start2Date = parseTimeString(start2);
  const end2Date = parseTimeString(end2);
  
  return start1Date < end2Date && start2Date < end1Date;
}

// Validate timeslot capacity
export function validateTimeslotCapacity(capacity: number): string | null {
  if (capacity < 1) {
    return "Capacity must be at least 1";
  }
  
  if (capacity > 200) {
    return "Capacity cannot exceed 200";
  }
  
  return null;
}

// Get available time slots for a specific date
export function getAvailableTimeSlots(
  timeslots: Timeslot[],
  date: Date,
  slotDuration: number = 60
): TimeSlotTemplate[] {
  const dayStart = startOfDay(date);
  const dayEnd = endOfDay(date);
  
  // Filter timeslots for the specific date
  const dayTimeslots = timeslots.filter(timeslot => {
    const timeslotDate = new Date(timeslot.date);
    return timeslotDate >= dayStart && timeslotDate <= dayEnd;
  });
  
  // Generate all possible slots for the day
  const allSlots = generateTimeSlots("09:00", "17:00", slotDuration);
  
  // Filter out slots that conflict with existing timeslots
  return allSlots.filter(slot => {
    return !dayTimeslots.some(existingSlot => {
      const existingStart = parseTimeString(existingSlot.startTime, new Date(existingSlot.date));
      const existingEnd = parseTimeString(existingSlot.endTime, new Date(existingSlot.date));
      const slotStart = parseTimeString(slot.startTime, date);
      const slotEnd = parseTimeString(slot.endTime, date);
      
      return doTimeslotsOverlap(
        slotStart.toISOString(),
        slotEnd.toISOString(),
        existingStart.toISOString(),
        existingEnd.toISOString()
      );
    });
  });
}

// Format duration in human-readable format
export function formatDuration(minutes: number): string {
  if (minutes < 60) {
    return `${minutes} minutes`;
  }
  
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  
  if (remainingMinutes === 0) {
    return `${hours} hour${hours > 1 ? 's' : ''}`;
  }
  
  return `${hours}h ${remainingMinutes}m`;
}

// Get timeslot status color
export function getTimeslotStatusColor(status: string): string {
  switch (status) {
    case 'available':
      return 'bg-green-100 text-green-800';
    case 'booked':
      return 'bg-blue-100 text-blue-800';
    case 'cancelled':
      return 'bg-red-100 text-red-800';
    case 'completed':
      return 'bg-gray-100 text-gray-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
}

// Get timeslot status icon
export function getTimeslotStatusIcon(status: string): string {
  switch (status) {
    case 'available':
      return '✓';
    case 'booked':
      return '👥';
    case 'cancelled':
      return '✗';
    case 'completed':
      return '🏁';
    default:
      return '?';
  }
}

