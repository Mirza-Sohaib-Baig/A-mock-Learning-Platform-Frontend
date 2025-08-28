export interface AuthUser {
  userId: string
  username: string
  email: string
  image: string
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
