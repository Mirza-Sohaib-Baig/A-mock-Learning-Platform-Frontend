import { httpClient } from "@/config/http-client";
import {
  ApiResponse,
  GenerateReportDto,
  ReportListDto,
  ReportResponseDto,
  ReportDataDto,
} from "@/types/reports";

/**
 * Reports API Service
 * Handles all API calls to the reports backend endpoints
 */
export class ReportsApiService {
  /**
   * Generate and save a new report with selected filters
   * POST /api/reports/generate
   */
  static async generateReport(
    filters: GenerateReportDto
  ): Promise<ApiResponse<ReportResponseDto>> {
    const response = await httpClient.post("/reports/generate", filters);
    return response.data;
  }

  /**
   * List all reports created by the current user
   * GET /api/reports
   */
  static async listReports(): Promise<ApiResponse<ReportListDto>> {
    const response = await httpClient.get("/reports");
    return response.data;
  }

  /**
   * Get a specific report with fresh data from the database
   * GET /api/reports/:reportId
   */
  static async getReportById(
    reportId: string
  ): Promise<ApiResponse<ReportResponseDto>> {
    const response = await httpClient.get(`/reports/${reportId}`);
    return response.data;
  }

  /**
   * Get only the report data without metadata
   * GET /api/reports/:reportId/data
   */
  static async getReportData(
    reportId: string
  ): Promise<ApiResponse<ReportDataDto>> {
    const response = await httpClient.get(`/reports/${reportId}/data`);
    return response.data;
  }

  /**
   * Delete a saved report
   * DELETE /api/reports/:reportId
   */
  static async deleteReport(
    reportId: string
  ): Promise<ApiResponse<{ message: string }>> {
    const response = await httpClient.delete(`/reports/${reportId}`);
    return response.data;
  }
}

