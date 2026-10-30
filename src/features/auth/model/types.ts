export type GuestRoute = 'voyage' | 'non-voyage'

export interface AuthUser {
  id: string
  fullName: string
  email: string
  route: GuestRoute | null
}

export interface SignInResponse {
  user: AuthUser
}
