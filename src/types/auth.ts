export interface AuthUser {
  name: string;
  password: string;
  role: "user" | "admin";
}
