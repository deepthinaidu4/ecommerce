import { api } from "./axios"

export const notificationApi = {
  getNotifications: async (params?: { page?: number; limit?: number }) => {
    const { data } = await api.get("/notifications", { params })
    return data.data?.data || []
  },
  sendNotification: async (notification: { userId?: string; title: string; body: string; type?: string }) => {
    const { data } = await api.post("/notifications", notification)
    return data.data
  },
  broadcastNotification: async (notification: { title: string; body: string }) => {
    const { data } = await api.post("/notifications/broadcast", notification)
    return data.data
  },
  deleteNotification: async (id: string) => {
    const { data } = await api.delete(`/notifications/${id}`)
    return data.data
  },
}