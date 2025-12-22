export interface AuthUser {
  userId: string
  username: string
  email: string
  image: string
  roles: string[]
  permissions: string[]
  access_token: string
  userOrganizations?: UserOrganization[]
}

export interface UserOrganization {
  organizationId: string
  organizationName: string
  isAdmin: boolean
  role: string | null
  status: string | null
}

/**
 * Login response interface matching backend structure
 */
export interface LoginResponse {
  userId: string
  username: string
  email: string
  image: string | null
  roles: string[]
  permissions: string[]
  access_token: string
}

export interface QuickStats {
  coursesCompleted: number;
  certificatesEarned: number;
  studyStreak: number;
}

export interface QuickStatsResponse {
  code: number;
  status: string;
  message: string;
  data: QuickStats;
}
