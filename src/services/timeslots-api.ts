import { httpClient } from "@/config/http-client";
import {
    CreateMultipleTimeslotsRequest,
    CreateTimeslotRequest,
    GenerateTimeslotsRequest,
    PaginatedTimeslotsResponse,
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

  // Get timeslots by course with pagination support
  static async getTimeslotsByCourse(courseId: string, fetchAll: boolean = true): Promise<Timeslot[]> {
    try {
      console.log("🚀 API: Getting timeslots for course:", courseId, "fetchAll:", fetchAll);
      
      if (fetchAll) {
        // Fetch all timeslots by making multiple API calls
        let allTimeslots: Timeslot[] = [];
        let currentPage = 1;
        let hasNextPage = true;
        const limit = 50; // Use larger limit to reduce API calls
        
        while (hasNextPage) {
          console.log(`🚀 API: Fetching page ${currentPage}...`);
          
          const response = await httpClient.get<PaginatedTimeslotsResponse>(
            `/exams/timeslots/course/${courseId}?page=${currentPage}&limit=${limit}`
          );
          
          console.log(`🚀 API: Page ${currentPage} response:`, response.data);
          
          let pageTimeslots: Timeslot[] = [];
          
          // Handle the nested data structure: response.data.data.data
          if (response.data?.data?.data && Array.isArray(response.data.data.data)) {
            pageTimeslots = response.data.data.data;
            console.log(`🚀 API: Page ${currentPage} using response.data.data.data (nested format)`);
          } else if (response.data?.data && Array.isArray(response.data.data)) {
            pageTimeslots = response.data.data;
            console.log(`🚀 API: Page ${currentPage} using response.data.data (direct array format)`);
          } else if (Array.isArray(response.data)) {
            pageTimeslots = response.data;
            console.log(`🚀 API: Page ${currentPage} using response.data (direct array format)`);
          }
          
          allTimeslots.push(...pageTimeslots);
          
          // Check if there are more pages
          hasNextPage = response.data?.data?.hasNextPage || false;
          currentPage++;
          
          console.log(`🚀 API: Page ${currentPage - 1} completed. Total timeslots so far: ${allTimeslots.length}`);
        }
        
        console.log("🚀 API: All pages fetched. Final timeslots:", allTimeslots);
        console.log("🚀 API: Total timeslots count:", allTimeslots.length);
        
        return allTimeslots;
      } else {
        // Fetch only first page (for backward compatibility)
        const response = await httpClient.get<PaginatedTimeslotsResponse>(
          `/exams/timeslots/course/${courseId}`
        );
        
        console.log("🚀 API: Raw response (first page only):", response.data);
        
        let timeslots: Timeslot[] = [];
        
        // Handle the nested data structure: response.data.data.data
        if (response.data?.data?.data && Array.isArray(response.data.data.data)) {
          timeslots = response.data.data.data;
          console.log("🚀 API: Using response.data.data.data (nested format)");
        } else if (response.data?.data && Array.isArray(response.data.data)) {
          timeslots = response.data.data;
          console.log("🚀 API: Using response.data.data (direct array format)");
        } else if (Array.isArray(response.data)) {
          timeslots = response.data;
          console.log("🚀 API: Using response.data (direct array format)");
        } else {
          console.log("🚀 API: No valid data found in response");
        }

        console.log("🚀 API: Final timeslots (first page):", timeslots);
        console.log("🚀 API: Timeslots count (first page):", timeslots.length);

        return timeslots;
      }
    } catch (error: any) {
      console.error("🚀 API: Error fetching timeslots:", {
        courseId,
        fetchAll,
        error: error.message,
        response: error.response?.data,
        status: error.response?.status,
        url: error.config?.url
      });
      throw error;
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

