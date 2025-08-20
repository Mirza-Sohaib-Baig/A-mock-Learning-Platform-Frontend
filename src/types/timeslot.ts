export interface Timeslot {
  timeslotId: string;
  examId: string;
  startTime: string; // ISO date string
  endTime: string; // ISO date string
  maxCapacity: number;
  currentBookings: number;
  status: TimeslotStatus;
  createdAt: string;
  updatedAt: string;
}

export type TimeslotStatus = 'available' | 'booked' | 'cancelled' | 'completed';

export interface CreateTimeslotRequest {
  startTime: string; // ISO date string
  endTime: string; // ISO date string
  maxCapacity: number;
  status?: TimeslotStatus;
}

export interface CreateMultipleTimeslotsRequest {
  timeslots: CreateTimeslotRequest[];
}

export interface GenerateTimeslotsRequest {
  startDate: string; // date string (YYYY-MM-DD)
  endDate: string; // date string (YYYY-MM-DD)
  startTime: string; // time string (HH:MM)
  endTime: string; // time string (HH:MM)
  slotDuration: number; // minutes (30-480)
  breakTime?: number; // minutes (0-60)
  maxCapacity: number;
  daysOfWeek: number[]; // 0=Sunday, 1=Monday, etc.
}

export interface UpdateTimeslotRequest {
  startTime?: string;
  endTime?: string;
  maxCapacity?: number;
  status?: TimeslotStatus;
}

export interface TimeslotFilters {
  status?: TimeslotStatus;
  date?: string;
  timeRange?: {
    start: string;
    end: string;
  };
}

export interface TimeslotResponse {
  code: number;
  status: string;
  message: string;
  data: Timeslot | Timeslot[] | {
    items: Timeslot[];
    total: number;
    page: number;
    limit: number;
  };
}

// Frontend display helpers
export interface TimeslotDisplay {
  id: string;
  time: string; // formatted time (e.g., "09:00 AM - 11:00 AM")
  date: string; // formatted date (e.g., "15 Mar 2024")
  capacity: string; // formatted capacity (e.g., "15/30")
  status: TimeslotStatus;
  isBooked: boolean;
  canEdit: boolean;
  canDelete: boolean;
}

// Time slot generation helpers
export interface TimeSlotTemplate {
  startTime: string;
  endTime: string;
  duration: number;
}

export interface DaySchedule {
  day: number;
  dayName: string;
  slots: TimeSlotTemplate[];
  isEnabled: boolean;
}
