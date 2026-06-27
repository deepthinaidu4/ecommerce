import { api } from "./axios"
import { brandApi } from "./brand.api"

export interface Product {
  id: string
  name: string
  description: string
  basePrice: number
  salePrice?: number
  stock: number
  sku: string
  brandId?: string
  categoryId?: string
  images: { id: string; url: string }[] | string[]
  variants?: ProductVariant[]
  createdAt: string
  updatedAt: string
}

export interface ProductVariant {
  id: string
  name: string
  price: number
  stock: number
  sku: string
}

export interface Category {
  id: string
  name: string
  description?: string
  image?: string
  parentId?: string
  createdAt: string
  updatedAt: string
}

export const productApi = {
  getProducts: async (params?: { page?: number; limit?: number; search?: string }) => {
    const { data } = await api.get("/products", { params })
    return data.data?.data || []
  },
  getProduct: async (id: string) => {
    const { data } = await api.get(`/products/${id}`)
    return data.data
  },
  createProduct: async (product: Partial<Product>) => {
    const { data } = await api.post("/products", product)
    return data.data
  },
  updateProduct: async (id: string, product: Partial<Product>) => {
    const { data } = await api.put(`/products/${id}`, product)
    return data.data
  },
  deleteProduct: async (id: string) => {
    const { data } = await api.delete(`/products/${id}`)
    return data.data
  },
}

export const categoryApi = {
  getCategories: async (params?: { page?: number; limit?: number }) => {
    const { data } = await api.get("/categories", { params })
    return data.data?.data || []
  },
  createCategory: async (category: Partial<Category>) => {
    const { data } = await api.post("/categories", category)
    return data.data
  },
  updateCategory: async (id: string, category: Partial<Category>) => {
    const { data } = await api.put(`/categories/${id}`, category)
    return data.data
  },
  deleteCategory: async (id: string) => {
    const { data } = await api.delete(`/categories/${id}`)
    return data.data
  },
}

export { brandApi }