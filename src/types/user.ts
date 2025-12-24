export interface User {
  id: string;
  userId?: string; // API response field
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
  lastActive?: string;
  status: "Active" | "Inactive" | 1 | 0; // Support both string and number formats
  createdAt?: string;
  updatedAt?: string;
  
  // Additional API fields
  username?: string;
  imageUrl?: string | null;
  customFields?: Record<string, any>;
  config?: Record<string, any>;
  auth0UserId?: string | null;
  subscriptionIds?: string[];
  stripeSubId?: string | null;
  stripeSubExpirationDate?: string | null;
  stripeCustomerId?: string | null;
  subscriptionProductNames?: string[];
  subscriptionLastWebhookTimestamp?: string | null;
  dateCreated?: string; // API response field
  
  // Organization fields
  userOrganizations?: Array<{
    organizationId: string;
    organizationName: string;
    isAdmin: boolean;
    role: string;
    status: string;
  }>;
}

export interface UserFilters {
  search: string;
  role: string;
  department: string;
  name?: string;
  joinDateFrom?: string;
  joinDateTo?: string;
  organizationId?: string;
  phoneNumber?: string;
  employmentStatus?: string;
  status?: "Active" | "Inactive" | "all";
}

export interface PaginationInfo {
  currentPage: number;
  totalPages: number;
  totalEntries: number;
  entriesPerPage: number;
}

// New interface for instructor data from the new API
export interface Instructor {
  userId: string;
  fullName: string;
}

export interface InstructorsResponse {
  items: Instructor[];
  total: number;
}
