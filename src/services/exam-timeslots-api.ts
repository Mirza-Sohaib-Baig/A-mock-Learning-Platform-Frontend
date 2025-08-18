import { httpClient } from "@/config/http-client";

// Exam timeslot types
export interface ExamTimeslot {
  timeslotId: string;
  startTime: string;
  endTime: string;
  maxCapacity: number;
  currentBookings: number;
  availableSpots: number;
  status: string;
}

export interface ExamWithTimeslots {
  examId: string;
  examTitle: string;
  examType: string;
  timeslots: ExamTimeslot[];
}

// API Response wrapper
export interface ExamTimeslotsApiResponse {
  code: number;
  status: string;
  message: string;
  data: ExamWithTimeslots[];
}

export class ExamTimeslotsApiService {
  // Get exam timeslots for a specific course
  static async getTimeslotsByCourse(
    courseId: string
  ): Promise<ExamWithTimeslots[]> {
    const response = await httpClient.get<ExamTimeslotsApiResponse>(
      `/exams/timeslots/course/${courseId}`
    );

    // Handle the wrapped API response format
    let examsWithTimeslots: ExamWithTimeslots[] = [];

    if (response.data.data && Array.isArray(response.data.data)) {
      examsWithTimeslots = response.data.data;
    } else if (Array.isArray(response.data)) {
      // Fallback for direct array response
      examsWithTimeslots = response.data as any;
    }

    return examsWithTimeslots;
  }

  // Helper function to format timeslots for UI display
  static formatTimeslotsForUI(examsWithTimeslots: ExamWithTimeslots[]): Array<{
    label: string;
    value: string;
    examId: string;
    timeslotId: string;
    isAvailable: boolean;
  }> {
    const formattedSlots: Array<{
      label: string;
      value: string;
      examId: string;
      timeslotId: string;
      isAvailable: boolean;
    }> = [];

    examsWithTimeslots.forEach((exam) => {
      exam.timeslots.forEach((timeslot) => {
        const startTime = new Date(timeslot.startTime);

        // Format date as "20 August"
        const formattedDate = startTime.toLocaleDateString("en-US", {
          day: "numeric",
          month: "long",
        });

        // Format time as "09:07 PM"
        const formattedTime = startTime.toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
          hour12: true,
        });

        const label = `${formattedDate} | ${formattedTime}`;
        const value = `${exam.examId}-${timeslot.timeslotId}`;

        formattedSlots.push({
          label,
          value,
          examId: exam.examId,
          timeslotId: timeslot.timeslotId,
          isAvailable: timeslot.status === "available",
        });
      });
    });

    return formattedSlots;
  }
}
