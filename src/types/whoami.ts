/**
 * Types for the new whoami API response structure
 * File: src/types/whoami.ts
 */

export interface WhoamiRole {
  id: string;
  name: string;
  description?: string;
  status: boolean;
  permissions: {
    [module: string]: {
      [functionName: string]: {
        [action: string]: boolean;
      };
    };
  };
  createdAt: string;
  updatedAt: string;
  baseRoleId?: string | null;
  organizationId?: string | null;
  organizationName?: string | null;
  isSystemRole: boolean;
}

export interface WhoamiUserOrganization {
  organizationId: string;
  organizationName: string;
  isAdmin: boolean;
  role: string;
  status: string;
  logos?: {
    logo?: string; // 64x64 logo URL
    logoWithName?: string; // 256x60 logo URL
  };
}

export interface WhoamiResponse {
  userId: string;
  email: string;
  username: string;
  firstName?: string;
  lastName?: string;
  roles: WhoamiRole[];
  userOrganizations: WhoamiUserOrganization[];
  timestamp: string;
  _timezone: string;
}

export interface WhoamiApiResponse {
  code: number;
  status: string;
  message: string;
  data: WhoamiResponse;
}

