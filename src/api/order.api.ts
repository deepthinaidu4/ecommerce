import { api } from "./axios"

export const orderApi = {
  getOrders: async (params?: { page?: number; limit?: number; search?: string; status?: string }) => {
    const { data } = await api.get("/orders", { params })
    return data.data?.data || []
  },
  getOrder: async (id: string) => {
    const { data } = await api.get(`/orders/${id}`)
    return data.data
  },
  updateStatus: async (id: string, status: string) => {
    const { data } = await api.patch(`/orders/${id}/status`, { status })
    return data.data
  },
}