import { api } from "./axios"

export const couponApi = {
  getCoupons: async (params?: { page?: number; limit?: number; search?: string; isActive?: boolean }) => {
    const { data } = await api.get("/coupons", { params })
    return data.data?.data || []
  },
  createCoupon: async (coupon: any) => {
    const { data } = await api.post("/coupons", coupon)
    return data.data
  },
  updateCoupon: async (id: string, coupon: any) => {
    const { data } = await api.put(`/coupons/${id}`, coupon)
    return data.data
  },
  deleteCoupon: async (id: string) => {
    const { data } = await api.delete(`/coupons/${id}`)
    return data.data
  },
  toggleActive: async (id: string, isActive: boolean) => {
    const { data } = await api.patch(`/coupons/${id}/toggle`, { isActive })
    return data.data
  },
}