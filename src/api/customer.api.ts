import { api } from "./axios"

export const customerApi = {
  getCustomers: async (params?: { page?: number; limit?: number; search?: string }) => {
    const { data } = await api.get("/customers", { params })
    return data.data?.data || []
  },
  getCustomer: async (id: string) => {
    const { data } = await api.get(`/customers/${id}`)
    return data.data
  },
  blockCustomer: async (id: string) => {
    const { data } = await api.patch(`/customers/${id}/block`)
    return data.data
  },
  unblockCustomer: async (id: string) => {
    const { data } = await api.patch(`/customers/${id}/unblock`)
    return data.data
  },
}