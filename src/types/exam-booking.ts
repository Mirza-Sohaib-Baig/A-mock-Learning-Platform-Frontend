export interface ExamBooking {
  id: string;
  userId: string;
  courseId: string;
  timeslotId: string;
  examId?: string;
  status: "confirmed" | "pending" | "cancelled";
  createdAt: string;
  updatedAt: string;
  exam?: {
    id: string;
    title: string;
    type: string;
    duration: number;
  };
  timeslot?: {
    id: string;
    startTime: string;
    endTime: string;
    capacity: number;
    remainingCapacity: number;
  };
  course?: {
    id: string;
    name: string;
    instructor: string;
  };
}

export interface ExamBookingRequest {
  courseId: string;
  timeslotId: string;
  examId?: string;
}

export interface BookingValidationError {
  course?: string;
  exam?: string;
  timeslot?: string;
}
