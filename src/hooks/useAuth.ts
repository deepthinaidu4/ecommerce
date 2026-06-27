import { useMutation, useQuery } from "@tanstack/react-query"
import { authApi } from "@/api/auth.api"
import { useAppDispatch } from "@/hooks/redux"
import { setCredentials, logout } from "@/store/slices/authSlice"

export function useLogin() {
  const dispatch = useAppDispatch()
  return useMutation({
    mutationFn: authApi.login,
    onSuccess: (data) => {
      dispatch(
        setCredentials({
          user: data.data.user,
          accessToken: data.data.tokens.accessToken,
          refreshToken: data.data.tokens.refreshToken,
        })
      )
    },
  })
}

export function useAdminLogin() {
  const dispatch = useAppDispatch()
  return useMutation({
    mutationFn: authApi.loginAdmin,
    onSuccess: (data) => {
      dispatch(
        setCredentials({
          user: data.data.user,
          accessToken: data.data.tokens.accessToken,
          refreshToken: data.data.tokens.refreshToken,
        })
      )
    },
  })
}

export function useProfile() {
  return useQuery({
    queryKey: ["profile"],
    queryFn: authApi.getProfile,
    enabled: false,
  })
}

export function useLogout() {
  const dispatch = useAppDispatch()
  return () => {
    dispatch(logout())
  }
}
