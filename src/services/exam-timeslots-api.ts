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

// Admin timeslot creation types
export interface CreateTimeslotRequest {
  startTime: string;
  endTime: string;
  maxCapacity: number;
  status?: string;
}

export interface BulkCreateTimeslotsRequest {
  timeslots: CreateTimeslotRequest[];
}

export interface GenerateTimeslotsRequest {
  startDate: string;
  endDate: string;
  startTime: string;
  endTime: string;
  slotDuration: number; // in minutes
  breakTime: number; // in minutes
  maxCapacity: number;
  daysOfWeek: number[]; // 0=Sunday, 1=Monday, etc.
}

export interface UpdateTimeslotRequest {
  startTime?: string;
  endTime?: string;
  maxCapacity?: number;
  status?: string;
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

  // ADMIN METHODS - Timeslot Management

  // Get timeslots for a specific exam (admin view)
  static async getExamTimeslots(examId: string): Promise<ExamTimeslot[]> {
    const response = await httpClient.get<{ data: ExamTimeslot[] }>(
      `/exams/${examId}/timeslots`
    );
    return response.data.data || [];
  }

  // Create a single timeslot
  static async createTimeslot(
    examId: string,
    timeslot: CreateTimeslotRequest
  ): Promise<ExamTimeslot> {
    const response = await httpClient.post<{ data: ExamTimeslot }>(
      `/exams/${examId}/timeslots`,
      timeslot
    );
    return response.data.data;
  }

  // Create multiple timeslots at once
  static async createBulkTimeslots(
    examId: string,
    request: BulkCreateTimeslotsRequest
  ): Promise<ExamTimeslot[]> {
    const response = await httpClient.post<{ data: ExamTimeslot[] }>(
      `/exams/${examId}/timeslots/bulk`,
      request
    );
    return response.data.data || [];
  }

  // Auto-generate timeslots for date range
  static async generateTimeslots(
    examId: string,
    request: GenerateTimeslotsRequest
  ): Promise<ExamTimeslot[]> {
    const response = await httpClient.post<{ data: ExamTimeslot[] }>(
      `/exams/${examId}/timeslots/generate`,
      request
    );
    return response.data.data || [];
  }

  // Update an existing timeslot
  static async updateTimeslot(
    timeslotId: string,
    updates: UpdateTimeslotRequest
  ): Promise<ExamTimeslot> {
    const response = await httpClient.patch<{ data: ExamTimeslot }>(
      `/exams/timeslots/${timeslotId}`,
      updates
    );
    return response.data.data;
  }

  // Delete a timeslot
  static async deleteTimeslot(timeslotId: string): Promise<void> {
    await httpClient.delete(`/exams/timeslots/${timeslotId}`);
  }
}
