import { api } from "./axios"

export const offerApi = {
  getOffers: async (params?: { page?: number; limit?: number; search?: string; isActive?: boolean }) => {
    const { data } = await api.get("/offers", { params })
    return data.data?.data || []
  },
  createOffer: async (offer: any) => {
    const { data } = await api.post("/offers", offer)
    return data.data
  },
  updateOffer: async (id: string, offer: any) => {
    const { data } = await api.put(`/offers/${id}`, offer)
    return data.data
  },
  deleteOffer: async (id: string) => {
    const { data } = await api.delete(`/offers/${id}`)
    return data.data
  },
}