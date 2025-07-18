export interface AuthUser {
  userId: string
  username: string
  email: string
  image: string
  roles: string[]
  permissions: string[]
  access_token: string
}
