export interface Report {
  id: string;
  title: string;
  type: string;
  generatedDate: string;
  backgroundColor: string;
  iconBackgroundColor: string;
  description?: string;
  fileSize?: string;
  format?: string;
}

export interface KeyMetrics {
  totalUsers: number;
  totalRevenue: number;
  salesCourses: number;
  averageRevenuePerUser: number;
}

export const mockKeyMetrics: KeyMetrics = {
  totalUsers: 2847,
  totalRevenue: 75400,
  salesCourses: 2020,
  averageRevenuePerUser: 42.75,
};

export const mockRecentReports: Report[] = [
  {
    id: "1",
    title: "Monthly Enrollment Trends",
    type: "enrollment",
    generatedDate: "October 1, 2025",
    backgroundColor: "#E3F8F5",
    iconBackgroundColor: "#16B4A2",
    description: "Monthly enrollment trends and patterns analysis",
    fileSize: "2.4 MB",
    format: "PDF",
  },
  {
    id: "2",
    title: "Course Completion Rates Q3",
    type: "completion",
    generatedDate: "October 1, 2025",
    backgroundColor: "#E9EFF3",
    iconBackgroundColor: "#1A59C5",
    description: "Third quarter course completion statistics",
    fileSize: "1.8 MB",
    format: "Excel",
  },
  {
    id: "3",
    title: "User Activity Log (Last 7 Days)",
    type: "activity",
    generatedDate: "October 1, 2025",
    backgroundColor: "#FFF6E7",
    iconBackgroundColor: "#FC9F09",
    description: "Detailed user activity logs for the past week",
    fileSize: "5.2 MB",
    format: "CSV",
  },
  {
    id: "4",
    title: "Revenue Analytics Dashboard",
    type: "revenue",
    generatedDate: "September 28, 2025",
    backgroundColor: "#F3E8FF",
    iconBackgroundColor: "#8B5CF6",
    description: "Comprehensive revenue analysis and forecasting",
    fileSize: "3.1 MB",
    format: "PDF",
  },
  {
    id: "5",
    title: "Student Engagement Metrics",
    type: "engagement",
    generatedDate: "September 25, 2025",
    backgroundColor: "#FEF2F2",
    iconBackgroundColor: "#EF4444",
    description: "Student engagement and interaction analytics",
    fileSize: "2.7 MB",
    format: "Excel",
  },
  {
    id: "6",
    title: "Course Performance Report",
    type: "performance",
    generatedDate: "September 22, 2025",
    backgroundColor: "#F0FDF4",
    iconBackgroundColor: "#22C55E",
    description: "Individual course performance and ratings",
    fileSize: "4.3 MB",
    format: "PDF",
  },
];

export const reportTypes = [
  { value: "enrollment", label: "Enrollment Reports" },
  { value: "completion", label: "Completion Reports" },
  { value: "activity", label: "Activity Reports" },
  { value: "revenue", label: "Revenue Reports" },
  { value: "engagement", label: "Engagement Reports" },
  { value: "performance", label: "Performance Reports" },
];

export const reportFormats = [
  { value: "pdf", label: "PDF" },
  { value: "excel", label: "Excel" },
  { value: "csv", label: "CSV" },
  { value: "json", label: "JSON" },
];
