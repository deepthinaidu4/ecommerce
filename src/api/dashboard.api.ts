import { api } from "./axios"

export const dashboardApi = {
  getStats: async () => {
    const { data } = await api.get("/dashboard/stats")
    return data.data
  },
  getRevenue: async () => {
    const { data } = await api.get("/dashboard/revenue")
    return data.data || []
  },
  getRecentOrders: async () => {
    const { data } = await api.get("/dashboard/recent-orders")
    return data.data || []
  },
  getTopProducts: async () => {
    const { data } = await api.get("/dashboard/top-products")
    return data.data || []
  },
  getLowStockProducts: async () => {
    const { data } = await api.get("/dashboard/low-stock-products")
    return data.data || []
  },
}