/**
 * Types for Coach Dashboard API
 */

export interface CoachDashboardData {
  assignedStudents: {
    total: number;
  };
  uniqueStudentsCoached: {
    total: number;
  };
  flaggedStudents: {
    count: {
      total: number;
      open: number;
      inProgress: number;
      resolved: number;
      closed: number;
    };
  };
}

export interface CoachDashboardResponse {
  data?: CoachDashboardData;
  assignedStudents?: {
    total: number;
  };
  uniqueStudentsCoached?: {
    total: number;
  };
  flaggedStudents?: {
    count?: {
      total: number;
      open: number;
      inProgress: number;
      resolved: number;
      closed: number;
    };
  };
}

