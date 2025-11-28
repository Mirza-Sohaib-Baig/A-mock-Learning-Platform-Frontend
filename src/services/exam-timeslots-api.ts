import { httpClient } from "@/config/http-client";
import { parseTimeString } from "@/lib/timeslot-utils";

// Exam timeslot types
export interface ExamTimeslot {
  timeslotId: string;
  date: string; // Date field (YYYY-MM-DD)
  startTime: string; // Time field (HH:MM:SS)
  endTime: string; // Time field (HH:MM:SS)
  maxCapacity: number;
  currentBookings: number;
  availableSpots: number;
  status: string;
}

// Admin timeslot creation types
export interface CreateTimeslotRequest {
  date: string; // Date field (YYYY-MM-DD)
  startTime: string; // Time field (HH:MM)
  endTime: string; // Time field (HH:MM)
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
  date?: string; // Date field (YYYY-MM-DD)
  startTime?: string; // Time field (HH:MM)
  endTime?: string; // Time field (HH:MM)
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

// Pagination types
export interface PaginationMeta {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface PaginatedTimeslotsResponse {
  data: ExamTimeslot[];
  meta: PaginationMeta;
}

// Query parameters for timeslot fetching
export interface TimeslotQueryParams {
  page?: number;
  limit?: number;
  sortBy?: 'date' | 'startTime' | 'endTime' | 'maxCapacity' | 'status' | 'createdAt';
  sortOrder?: 'ASC' | 'DESC';
  status?: string;
  minCapacity?: number;
  maxCapacity?: number;
  date?: string;
  startDate?: string;
  endDate?: string;
}

export class ExamTimeslotsApiService {
  // Get exam timeslots for a specific course
  static async getTimeslotsByCourse(
    courseId: string
  ): Promise<ExamWithTimeslots[]> {
    console.log("🚀 API: Getting timeslots for course:", courseId);
    console.log("🚀 API: HTTP Client baseURL:", httpClient.defaults.baseURL);
    
    try {
      const response = await httpClient.get<ExamTimeslotsApiResponse>(
        `/exams/timeslots/course/${courseId}`
      );
      
      console.log("🚀 API: Raw response:", response);
      console.log("🚀 API: Response data:", response.data);

      // Handle the wrapped API response format
      let examsWithTimeslots: ExamWithTimeslots[] = [];

      // Check if response.data.data exists and is an array
      if (response.data?.data) {
        if (Array.isArray(response.data.data)) {
          examsWithTimeslots = response.data.data;
          console.log("🚀 API: Using response.data.data (wrapped array format)");
        } else if (response.data.data && typeof response.data.data === 'object') {
          // If data is an object, it might contain an array property
          // Check for common array properties
          if (Array.isArray(response.data.data.exams)) {
            examsWithTimeslots = response.data.data.exams;
            console.log("🚀 API: Using response.data.data.exams");
          } else if (Array.isArray(response.data.data.items)) {
            examsWithTimeslots = response.data.data.items;
            console.log("🚀 API: Using response.data.data.items");
          } else {
            // If data is an object but not an array, log it for debugging
            console.log("🚀 API: response.data.data is an object:", response.data.data);
            console.log("🚀 API: Object keys:", Object.keys(response.data.data));
            // Try to extract exams from the object
            const dataObj = response.data.data as any;
            if (dataObj.exams && Array.isArray(dataObj.exams)) {
              examsWithTimeslots = dataObj.exams;
            } else if (dataObj.items && Array.isArray(dataObj.items)) {
              examsWithTimeslots = dataObj.items;
            }
          }
        }
      } else if (Array.isArray(response.data)) {
        // Fallback for direct array response
        examsWithTimeslots = response.data as any;
        console.log("🚀 API: Using response.data (direct array format)");
      } else {
        console.log("🚀 API: No valid data found in response");
        console.log("🚀 API: Response structure:", {
          hasData: !!response.data,
          hasDataData: !!response.data?.data,
          dataType: typeof response.data?.data,
          isArray: Array.isArray(response.data?.data),
          dataKeys: response.data?.data ? Object.keys(response.data.data) : []
        });
      }

      console.log("🚀 API: Final examsWithTimeslots:", examsWithTimeslots);
      console.log("🚀 API: Timeslots count:", examsWithTimeslots.reduce((total, exam) => total + exam.timeslots.length, 0));

      return examsWithTimeslots;
    } catch (error: any) {
      console.error("🚀 API: Error fetching timeslots:", {
        courseId,
        error: error.message,
        response: error.response?.data,
        status: error.response?.status,
        url: error.config?.url
      });
      throw error;
    }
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
        // Combine date and time for display using parseTimeString to avoid
        // malformed ISO concatenation when `timeslot.date` already contains
        // a full ISO timestamp.
        const baseDate = new Date(timeslot.date);
        const startDateTime = parseTimeString(timeslot.startTime, baseDate);

        // Format date as "20 August"
        const formattedDate = startDateTime.toLocaleDateString("en-US", {
          day: "numeric",
          month: "long",
        });

        // Format time as "09:07 PM"
        const formattedTime = startDateTime.toLocaleTimeString("en-US", {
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
  static async getExamTimeslots(
    examId: string,
    params?: TimeslotQueryParams
  ): Promise<PaginatedTimeslotsResponse> {
    try {
      const queryParams = new URLSearchParams(params as any).toString();
      const url = `/exams/${examId}/timeslots?${queryParams}`;
      
      console.log("Fetching timeslots from:", url);
      console.log("HTTP Client baseURL:", httpClient.defaults.baseURL);
      console.log("HTTP Client defaults:", httpClient.defaults);
      console.log("Full URL:", httpClient.defaults.baseURL + url);
      console.log("Environment variable NEXT_PUBLIC_API_URL:", process.env.NEXT_PUBLIC_API_URL);
      
      const response = await httpClient.get<any>(url);
      
      console.log("Raw API response:", response.data);
      console.log("Response structure:", {
        hasData: !!response.data,
        hasDataData: !!response.data?.data,
        hasDataDataData: !!response.data?.data?.data,
        dataType: typeof response.data?.data,
        dataDataType: typeof response.data?.data?.data,
        isArray: Array.isArray(response.data?.data?.data)
      });
      
      // Transform the API response to match the expected structure
      let timeslotsData = [];
      let metaData = {
        page: 1,
        limit: 15,
        totalItems: 0,
        totalPages: 1,
        hasNextPage: false,
        hasPrevPage: false,
      };

      // Extract timeslots data
      if (response.data?.data?.data && Array.isArray(response.data.data.data)) {
        timeslotsData = response.data.data.data;
      } else if (response.data?.data && Array.isArray(response.data.data)) {
        timeslotsData = response.data.data;
      } else if (Array.isArray(response.data)) {
        timeslotsData = response.data;
      }

      // Extract pagination data
      if (response.data?.data) {
        metaData = {
          page: response.data.data.page || 1,
          limit: response.data.data.limit || 15,
          totalItems: response.data.data.total || 0,
          totalPages: response.data.data.totalPages || 1,
          hasNextPage: response.data.data.hasNextPage || false,
          hasPrevPage: response.data.data.hasPrevPage || false,
        };
      }

      const transformedResponse: PaginatedTimeslotsResponse = {
        data: timeslotsData,
        meta: metaData
      };
      
      console.log("Data extraction details:", {
        timeslotsData,
        metaData,
        timeslotsCount: timeslotsData.length,
        firstTimeslot: timeslotsData[0]
      });
      
      console.log("Transformed response:", transformedResponse);
      console.log("Timeslots count:", transformedResponse.data.length);
      console.log("First timeslot:", transformedResponse.data[0]);
      return transformedResponse;
    } catch (error: any) {
      console.error("Failed to fetch exam timeslots:", {
        examId,
        params,
        error: error.message,
        response: error.response?.data,
        status: error.response?.status,
        url: error.config?.url,
        baseURL: httpClient.defaults.baseURL
      });
      throw error;
    }
  }

  // Create a single timeslot
  static async createTimeslot(
    examId: string,
    timeslot: CreateTimeslotRequest
  ): Promise<ExamTimeslot> {
    const url = `/exams/${examId}/timeslots`;
    console.log("Creating timeslot at:", url);
    console.log("Full URL:", httpClient.defaults.baseURL + url);
    
    const response = await httpClient.post<{ data: ExamTimeslot }>(url, timeslot);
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
