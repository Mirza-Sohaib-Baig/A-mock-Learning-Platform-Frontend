export interface Role {
  id: string;
  role: "Admin" | "Instructor" | "Learner" | "Manager";
  name: string;
  email: string;
  companyAssigned: number | string;
  persona: string;
  createdOn: string;
  lastActive: string;
  status: "Active" | "Inactive";
}

export interface RoleFilters {
  search: string;
  role: string;
  status: string;
}

export interface PaginationInfo {
  currentPage: number;
  totalPages: number;
  totalEntries: number;
  entriesPerPage: number;
}
