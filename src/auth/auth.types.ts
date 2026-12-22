export type UserRole = 'Administrator' | 'Reporter'

export interface Institution {
  id: string
  name: string
  short: string
}

export interface AuthUser {
  id: string
  fullName: string
  email: string
  institutionId: string
  institutionName: string
  role: UserRole
}

export interface AuthResponse {
  success: boolean
  user?: AuthUser
  error?: string
}

export interface SignUpInput {
  fullName: string
  email: string
  institutionId: string
  password: string
}
