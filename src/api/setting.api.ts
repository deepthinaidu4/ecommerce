import { api } from "./axios"

export const settingApi = {
  getSettings: async () => {
    const { data } = await api.get("/settings")
    return data.data
  },
  updateSettings: async (settings: any) => {
    const { data } = await api.put("/settings", settings)
    return data.data
  },
}