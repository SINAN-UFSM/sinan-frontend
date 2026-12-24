export const userRoles = ["admin", "user"] as const

export type UserRole = (typeof userRoles)[number]

export type User = {
  id: string
  name: string
  email: string
  role: UserRole
  unitId: string
}

export type CreateUserInput = Omit<User, "id"> & {
  password: string
}
