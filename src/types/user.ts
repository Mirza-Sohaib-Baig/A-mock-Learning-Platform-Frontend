export interface User {
  id: string;
  fullName?: string;
  firstName?: string;
  lastName?: string;
  name?: string; // For backward compatibility
  email: string;
  phoneNumber?: string;
  department?: string;
  joinDate?: string;
  roleId?: string;
  roleName?: string; // The actual role name from the API
  roles?: {id: string, name: string}[]; // For backward compatibility
  assignedTier?: string;
  enrolledCourses: number | null;
  lastActive: string;
  status: "Active" | "Inactive" | 1 | 0; // Support both string and number formats
  createdAt?: string;
  updatedAt?: string;
}

export interface UserFilters {
  search: string;
  role: string;
  department: string;
}

export interface PaginationInfo {
  currentPage: number;
  totalPages: number;
  totalEntries: number;
  entriesPerPage: number;
}
