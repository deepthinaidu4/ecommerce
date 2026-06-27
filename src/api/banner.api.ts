import { api } from "./axios"

export const bannerApi = {
  getBanners: async (params?: { page?: number; limit?: number; isActive?: boolean }) => {
    const { data } = await api.get("/banners", { params })
    return data.data?.data || []
  },
  getActiveBanners: async () => {
    const { data } = await api.get("/banners/active")
    return data.data || []
  },
  createBanner: async (banner: any) => {
    const { data } = await api.post("/banners", banner)
    return data.data
  },
  updateBanner: async (id: string, banner: any) => {
    const { data } = await api.put(`/banners/${id}`, banner)
    return data.data
  },
  deleteBanner: async (id: string) => {
    const { data } = await api.delete(`/banners/${id}`)
    return data.data
  },
  reorderBanners: async (ids: string[]) => {
    const { data } = await api.post("/banners/reorder", { ids })
    return data.data
  },
}