import { api } from "./axios"

export const brandApi = {
  getBrands: async (params?: { page?: number; limit?: number; search?: string }) => {
    const { data } = await api.get("/brands", { params })
    return data.data?.data || []
  },
  createBrand: async (brand: any) => {
    const { data } = await api.post("/brands", brand)
    return data.data
  },
  updateBrand: async (id: string, brand: any) => {
    const { data } = await api.put(`/brands/${id}`, brand)
    return data.data
  },
  deleteBrand: async (id: string) => {
    const { data } = await api.delete(`/brands/${id}`)
    return data.data
  },
}