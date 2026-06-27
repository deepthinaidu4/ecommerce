import { api } from "./axios"

export const reviewApi = {
  getReviews: async (params?: { page?: number; limit?: number; search?: string; productId?: string; isApproved?: boolean }) => {
    const { data } = await api.get("/reviews", { params })
    return data.data?.data || []
  },
  getReview: async (id: string) => {
    const { data } = await api.get(`/reviews/${id}`)
    return data.data
  },
  approveReview: async (id: string) => {
    const { data } = await api.patch(`/reviews/${id}/approve`)
    return data.data
  },
  rejectReview: async (id: string) => {
    const { data } = await api.patch(`/reviews/${id}/reject`)
    return data.data
  },
  deleteReview: async (id: string) => {
    const { data } = await api.delete(`/reviews/${id}`)
    return data.data
  },
}