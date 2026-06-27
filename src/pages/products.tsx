"use client"

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { productApi, categoryApi, brandApi } from "@/api/product.api"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { Plus, Search, MoreVertical, Pencil, Trash2 } from "lucide-react"
import { useState } from "react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { useForm } from "react-hook-form"
import { toast } from "sonner"

const emptyProduct = {
  name: "",
  description: "",
  shortDescription: "",
  categoryId: "",
  brandId: "",
  basePrice: 0,
  salePrice: undefined as number | undefined,
  sku: "",
  barcode: "",
  stock: 0,
  images: [] as string[],
  tags: [] as string[],
  isActive: true,
  isFeatured: false,
  isNewArrival: false,
  isBestSeller: false,
}

type ProductForm = typeof emptyProduct

export default function ProductList() {
  const queryClient = useQueryClient()
  const [search, setSearch] = useState("")
  const [page, setPage] = useState(1)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState<any>(null)

  const { data: categoriesData } = useQuery({
    queryKey: ["categories", "all"],
    queryFn: () => categoryApi.getCategories({ page: 1, limit: 100 }),
  })

  const { data: brandsData } = useQuery({
    queryKey: ["brands", "all"],
    queryFn: () => brandApi.getBrands({ page: 1, limit: 100 }),
  })

  const { data, isLoading } = useQuery({
    queryKey: ["products", { search, page }],
    queryFn: () => productApi.getProducts({ search, page }),
  })

  const createMutation = useMutation({
    mutationFn: (data: any) => productApi.createProduct(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] })
      setDialogOpen(false)
      toast.success("Product created successfully")
    },
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) =>
      productApi.updateProduct(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] })
      setDialogOpen(false)
      setEditingProduct(null)
      toast.success("Product updated successfully")
    },
  })

  const deleteMutation = useMutation({
    mutationFn: productApi.deleteProduct,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] })
      toast.success("Product deleted successfully")
    },
  })

  const { register, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm<ProductForm>({
    defaultValues: emptyProduct,
  })

  const imagesValue = watch("images")

  const onSubmit = (values: ProductForm) => {
    if (editingProduct) {
      updateMutation.mutate({ id: editingProduct.id, data: values })
    } else {
      createMutation.mutate(values)
    }
    reset(emptyProduct)
  }

  const openCreate = () => {
    setEditingProduct(null)
    reset(emptyProduct)
    setDialogOpen(true)
  }

  const openEdit = (product: any) => {
    setEditingProduct(product)
    const formData: ProductForm = {
      name: product.name || "",
      description: product.description || "",
      shortDescription: product.shortDescription || "",
      categoryId: product.category?.id || "",
      brandId: product.brand?.id || "",
      basePrice: parseFloat(product.basePrice) || 0,
      salePrice: product.salePrice ? parseFloat(product.salePrice) : undefined,
      sku: product.sku || "",
      barcode: product.barcode || "",
      stock: product.stock || 0,
      images: product.images?.map((img: any) => img.url) || [],
      tags: product.tags || [],
      isActive: product.isActive ?? true,
      isFeatured: product.isFeatured ?? false,
      isNewArrival: product.isNewArrival ?? false,
      isBestSeller: product.isBestSeller ?? false,
    }
    reset(formData)
    setDialogOpen(true)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Products</h1>
          <p className="text-muted-foreground">Manage your product inventory</p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="mr-2 h-4 w-4" />
          Add Product
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search products..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : (
            <>
              <div className="relative w-full overflow-auto">
                <table className="w-full caption-bottom text-sm text-left">
                  <thead className="[&_tr]:border-b">
                    <tr className="border-b transition-colors hover:bg-muted/50">
                      <th className="h-10 px-4 align-middle font-medium">Name</th>
                      <th className="h-10 px-4 align-middle font-medium">SKU</th>
                      <th className="h-10 px-4 align-middle font-medium">Price</th>
                      <th className="h-10 px-4 align-middle font-medium">Stock</th>
                      <th className="h-10 px-4 align-middle font-medium">Category</th>
                      <th className="h-10 px-4 align-middle font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="[&_tr:last-child]:border-0">
                    {(data ?? []).map((product: any) => (
                      <tr key={product.id} className="border-b transition-colors hover:bg-muted/50">
                        <td className="p-4 align-middle font-medium">{product.name}</td>
                        <td className="p-4 align-middle font-mono text-xs">{product.sku}</td>
                        <td className="p-4 align-middle">₹{product.salePrice || product.basePrice}</td>
                        <td className="p-4 align-middle">{product.stock}</td>
                        <td className="p-4 align-middle">{product.category?.name || "—"}</td>
                        <td className="p-4 align-middle text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon">
                                <MoreVertical className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuLabel>Actions</DropdownMenuLabel>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem onClick={() => openEdit(product)}>
                                <Pencil className="mr-2 h-4 w-4" />
                                Edit
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                className="text-destructive"
                                onClick={() => deleteMutation.mutate(product.id)}
                              >
                                <Trash2 className="mr-2 h-4 w-4" />
                                Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex items-center justify-end gap-2 pt-4">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page === 1}
                  onClick={() => setPage((p) => p - 1)}
                >
                  Previous
                </Button>
                <span className="text-sm text-muted-foreground">Page {page}</span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </Button>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingProduct ? "Edit Product" : "Add Product"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Name</Label>
                <Input id="name" {...register("name", { required: true })} />
                {errors.name && <p className="text-sm text-destructive">Required</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="sku">SKU</Label>
                <Input id="sku" {...register("sku", { required: true })} />
                {errors.sku && <p className="text-sm text-destructive">Required</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="basePrice">Base Price</Label>
                <Input id="basePrice" type="number" step="0.01" {...register("basePrice", { required: true, valueAsNumber: true })} />
                {errors.basePrice && <p className="text-sm text-destructive">Required</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="salePrice">Sale Price (optional)</Label>
                <Input id="salePrice" type="number" step="0.01" {...register("salePrice")} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="stock">Stock</Label>
                <Input id="stock" type="number" {...register("stock", { required: true, valueAsNumber: true })} />
                {errors.stock && <p className="text-sm text-destructive">Required</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="categoryId">Category</Label>
                <select
                  id="categoryId"
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm"
                  {...register("categoryId", { required: true })}
                >
                  <option value="">Select category</option>
                  {(categoriesData ?? []).map((cat: any) => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
                {errors.categoryId && <p className="text-sm text-destructive">Required</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="brandId">Brand</Label>
                <select
                  id="brandId"
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm"
                  {...register("brandId")}
                >
                  <option value="">Select brand</option>
                  {(brandsData ?? []).map((brand: any) => (
                    <option key={brand.id} value={brand.id}>{brand.name}</option>
                  ))}
                </select>
              </div>
              <div className="col-span-2 space-y-2">
                <Label htmlFor="description">Description</Label>
                <textarea
                  id="description"
                  className="flex min-h-[80px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  {...register("description")}
                />
              </div>
              <div className="col-span-2 space-y-2">
                <Label htmlFor="images">Image URLs (one per line)</Label>
                <textarea
                  id="images"
                  className="flex min-h-[60px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm"
                  value={imagesValue?.join("\n") || ""}
                  onChange={(e) =>
                    setValue("images", e.target.value.split("\n").map((s) => s.trim()).filter(Boolean))
                  }
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>
                {createMutation.isPending || updateMutation.isPending ? "Saving..." : "Save"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}