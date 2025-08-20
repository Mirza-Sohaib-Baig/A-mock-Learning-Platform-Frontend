import { httpClient } from "@/config/http-client";
import {
    CreateMultipleTimeslotsRequest,
    CreateTimeslotRequest,
    GenerateTimeslotsRequest,
    Timeslot,
    TimeslotResponse,
    UpdateTimeslotRequest
} from "@/types/timeslot";

export class TimeslotsApiService {
  // Get all timeslots for a specific exam
  static async getTimeslotsForExam(examId: string): Promise<Timeslot[]> {
    try {
      const response = await httpClient.get<TimeslotResponse>(`/exams/${examId}/timeslots`);
      
      if (response.data?.data) {
        return Array.isArray(response.data.data) 
          ? response.data.data 
          : [];
      }
      
      return [];
    } catch (error: any) {
      console.error("Failed to fetch timeslots for exam:", error);
      throw new Error(error.response?.data?.message || "Failed to fetch timeslots");
    }
  }

  // Create a single timeslot
  static async createTimeslot(
    examId: string,
    timeslot: CreateTimeslotRequest
  ): Promise<Timeslot> {
    try {
      const response = await httpClient.post<TimeslotResponse>(
        `/exams/${examId}/timeslots`,
        timeslot
      );
      
      if (response.data?.data && !Array.isArray(response.data.data)) {
        return response.data.data as Timeslot;
      }
      
      throw new Error("Invalid response format");
    } catch (error: any) {
      console.error("Failed to create timeslot:", error);
      throw new Error(error.response?.data?.message || "Failed to create timeslot");
    }
  }

  // Create multiple timeslots at once
  static async createMultipleTimeslots(
    examId: string,
    request: CreateMultipleTimeslotsRequest
  ): Promise<Timeslot[]> {
    try {
      const response = await httpClient.post<TimeslotResponse>(
        `/exams/${examId}/timeslots/bulk`,
        request
      );
      
      if (response.data?.data && Array.isArray(response.data.data)) {
        return response.data.data;
      }
      
      throw new Error("Invalid response format");
    } catch (error: any) {
      console.error("Failed to create multiple timeslots:", error);
      throw new Error(error.response?.data?.message || "Failed to create multiple timeslots");
    }
  }

  // Generate timeslots automatically
  static async generateTimeslots(
    examId: string,
    request: GenerateTimeslotsRequest
  ): Promise<Timeslot[]> {
    try {
      const response = await httpClient.post<TimeslotResponse>(
        `/exams/${examId}/timeslots/generate`,
        request
      );
      
      if (response.data?.data && Array.isArray(response.data.data)) {
        return response.data.data;
      }
      
      throw new Error("Invalid response format");
    } catch (error: any) {
      console.error("Failed to generate timeslots:", error);
      throw new Error(error.response?.data?.message || "Failed to generate timeslots");
    }
  }

  // Update an existing timeslot
  static async updateTimeslot(
    timeslotId: string,
    updates: UpdateTimeslotRequest
  ): Promise<Timeslot> {
    try {
      const response = await httpClient.patch<TimeslotResponse>(
        `/exams/timeslots/${timeslotId}`,
        updates
      );
      
      if (response.data?.data && !Array.isArray(response.data.data)) {
        return response.data.data as Timeslot;
      }
      
      throw new Error("Invalid response format");
    } catch (error: any) {
      console.error("Failed to update timeslot:", error);
      throw new Error(error.response?.data?.message || "Failed to update timeslot");
    }
  }

  // Delete a timeslot
  static async deleteTimeslot(timeslotId: string): Promise<void> {
    try {
      await httpClient.delete(`/exams/timeslots/${timeslotId}`);
    } catch (error: any) {
      console.error("Failed to delete timeslot:", error);
      throw new Error(error.response?.data?.message || "Failed to delete timeslot");
    }
  }

  // Get timeslots by course
  static async getTimeslotsByCourse(courseId: string): Promise<Timeslot[]> {
    try {
      const response = await httpClient.get<TimeslotResponse>(
        `/exams/timeslots/course/${courseId}`
      );
      
      if (response.data?.data) {
        return Array.isArray(response.data.data) 
          ? response.data.data 
          : [];
      }
      
      return [];
    } catch (error: any) {
      console.error("Failed to fetch timeslots by course:", error);
      throw new Error(error.response?.data?.message || "Failed to fetch timeslots by course");
    }
  }

  // Get all published exams for dropdown selection
  static async getPublishedExams(): Promise<Array<{ examId: string; title: string; courseId: string; examType: string }>> {
    try {
      const response = await httpClient.get(`/exams?status=published&limit=100`);
      
      if (response.data?.data?.items) {
        return response.data.data.items.map((exam: any) => ({
          examId: exam.examId,
          title: exam.title,
          courseId: exam.courseId,
          examType: exam.examType,
        }));
      }
      
      return [];
    } catch (error: any) {
      console.error("Failed to fetch published exams:", error);
      throw new Error(error.response?.data?.message || "Failed to fetch published exams");
    }
  }
}
