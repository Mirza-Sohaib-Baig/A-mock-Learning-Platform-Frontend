export interface Permission {
  id: string;
  name: string;
  description?: string;
  resource: string;
  action: string;
}

// API Permission type (actual backend response)
export interface ApiPermission {
  id: string;
  name: string;
  module: string;
  function: string;
  action: string;
  isActive: boolean;
}

export interface CreateRoleRequest {
  name: string;
  permissionIds?: string[];
  baseRoleId?: string;
  organizationId?: string;
  permissions?: {
    [module: string]: {
      [functionName: string]: {
        [action: string]: boolean;
      };
    };
  };
}

export interface UpdateRoleRequest {
  name?: string;
  permissionIds?: string[];
  baseRoleId?: string;
  organizationId?: string;
  status?: boolean;
  permissions?: {
    [module: string]: {
      [functionName: string]: {
        [action: string]: boolean;
      };
    };
  };
}

export interface CreateRoleResponse {
  id: string;
  name: string;
  permissions: {
    [module: string]: {
      [functionName: string]: {
        [action: string]: boolean;
      };
    };
  };
  createdAt: string;
  updatedAt: string;
}

// Detailed permission structure matching new API format
export interface UserAccountPermissions {
  Create?: boolean;
  View: boolean;
  Edit?: boolean;
  Delete?: boolean;
  List?: boolean;
}

export interface UserRolesPermissions {
  Create?: boolean;
  Edit?: boolean;
  Delete?: boolean;
  View: boolean;
  List?: boolean;
}

export interface UserProfilePermissions {
  View: boolean;
  Edit: boolean;
}

export interface UserPermissions {
  Account?: UserAccountPermissions;
  Roles?: UserRolesPermissions;
  Profile: UserProfilePermissions;
}

export interface CourseCoursesPermissions {
  Create?: boolean;
  View: boolean;
  Edit?: boolean;
  Delete?: boolean;
  List?: boolean;
  Publish?: boolean;
  Enroll?: boolean;
}

export interface CourseContentPermissions {
  View: boolean;
  Create?: boolean;
  Edit?: boolean;
  Delete?: boolean;
}

export interface CourseAssessmentPermissions {
  View: boolean;
  Take?: boolean;
  Grade?: boolean;
  Create?: boolean;
  Edit?: boolean;
  Delete?: boolean;
}

export interface CoursePermissions {
  Courses: CourseCoursesPermissions;
  Content?: CourseContentPermissions;
  Assessment?: CourseAssessmentPermissions;
}

export interface RriPermissions {
  RRI: {
    Take?: boolean;
    View?: boolean;
  };
}

export interface DashboardAdminPermissions {
  View: boolean;
}

export interface DashboardInstructorPermissions {
  View: boolean;
}

export interface DashboardCoachPermissions {
  View: boolean;
}

export interface DashboardLearnerPermissions {
  View: boolean;
}

export interface DashboardPermissions {
  Admin?: DashboardAdminPermissions;
  Instructor?: DashboardInstructorPermissions;
  Coach?: DashboardCoachPermissions;
  Learner?: DashboardLearnerPermissions;
}

export interface LearnerInformationPermissions {
  View: boolean;
}

export interface LearnerProgressPermissions {
  View: boolean;
  Edit: boolean;
}

export interface LearnerPermissions {
  Information: LearnerInformationPermissions;
  Progress: LearnerProgressPermissions;
}

export interface CoachingPermissions {
  Coaching: {
    View: boolean;
    Create: boolean;
    Edit: boolean;
    Delete: boolean;
  };
}

export interface AllowedPermissions {
  User: UserPermissions;
  Course: CoursePermissions;
  RRI?: RriPermissions;
  Dashboard: DashboardPermissions;
  Learner?: LearnerPermissions;
  Coaching?: CoachingPermissions;
}

export interface RoleWithPermissions {
  id?: string;
  persona: string;
  allowedPermissions: AllowedPermissions;
  // Legacy fields for backward compatibility
  name?: string;
  description?: string;
  status?: boolean;
  isSystemRole?: boolean;
  permissions?: {
    [module: string]: {
      [functionName: string]: {
        [action: string]: boolean;
      };
    };
  };
  permissionCount?: number; // Permission count from API
  organizationId?: string;
  organizationName?: string;
  baseRoleId?: string; // Base role ID for role inheritance
  createdAt?: string;
  updatedAt?: string;
}

// API Response wrapper
export interface ApiResponse<T> {
  code: number;
  status: string;
  message: string;
  data: T;
}

// For roles listing - data contains items array with _timezone
export interface GetRolesApiResponse {
  code: number;
  status: string;
  message: string;
  data: {
    items: RoleWithPermissions[];
    total: number;
    _timezone: string;
  };
}

// For single role - data is a single object
export interface GetRoleApiResponse {
  code: number;
  status: string;
  message: string;
  data: RoleWithPermissions;
}

// For permissions - data is an array
export interface GetPermissionsApiResponse {
  code: number;
  status: string;
  message: string;
  data: ApiPermission[];
}

export interface GetRolesResponse {
  items: RoleWithPermissions[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface GetPermissionsResponse {
  items: Permission[];
  total: number;
} 