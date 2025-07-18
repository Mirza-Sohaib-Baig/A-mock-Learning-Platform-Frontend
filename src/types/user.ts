export interface User {
  id: string;
  name: string;
  email: string;
  roles: {id: string, name: string}[];
  enrolledCourses: number | null;
  lastActive: string;
  status: "Active" | "Inactive";
}

export interface UserFilters {
  search: string;
  roles: string;
  domain: string;
}

export interface PaginationInfo {
  currentPage: number;
  totalPages: number;
  totalEntries: number;
  entriesPerPage: number;
}
