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

export interface RoleWithPermissions {
  id: string;
  name: string;
  description?: string;
  status?: boolean;
  isSystemRole?: boolean;
  permissions: {
    [module: string]: {
      [functionName: string]: {
        [action: string]: boolean;
      };
    };
  };
  organizationId?: string;
  organizationName?: string;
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

// For roles listing - data contains items array
export interface GetRolesApiResponse {
  code: number;
  status: string;
  message: string;
  data: {
    items: RoleWithPermissions[];
    total: number;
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