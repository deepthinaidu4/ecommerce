import { api } from "./axios"

export interface LoginCredentials {
  email: string
  password: string
}

export interface RegisterCredentials {
  email: string
  password: string
  firstName: string
  lastName: string
  role?: string
}

export interface AuthResponse {
  success: boolean
  message: string
  data: {
    user: {
      id: string
      email: string
      firstName: string
      lastName: string
      phone?: string
      role: string
      isVerified: boolean
      isActive: boolean
      avatar?: string
      createdAt: string
      updatedAt: string
    }
    tokens: {
      accessToken: string
      refreshToken: string
    }
  }
}

export const authApi = {
  login: async (credentials: LoginCredentials) => {
    const { data } = await api.post("/auth/login", credentials)
    return data
  },
  loginAdmin: async (credentials: LoginCredentials) => {
    const { data } = await api.post("/auth/login-admin", credentials)
    return data
  },
  refreshToken: async (refreshToken: string) => {
    const { data } = await api.post("/auth/refresh-token", { refreshToken })
    return data
  },
  getProfile: async () => {
    const { data } = await api.get("/auth/profile")
    return data
  },
}
