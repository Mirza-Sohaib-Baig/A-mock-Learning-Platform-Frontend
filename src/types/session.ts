// Logged in user session data
export interface Session {
  userId: string;
  username: string;
  email: string;
  image?: string | null; // Make image optional and properly typed
  roles: Role[];
  permissions: Permission[];
}

// Define specific types for roles and permissions
export interface Role {
  id: string;
  name: string;
  description?: string;
}

export interface Permission {
  id: string;
  name: string;
  resource: string;
  action: string;
}
