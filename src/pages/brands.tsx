"use client"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { brandApi } from "@/api/brand.api"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { Plus, MoreVertical, Pencil, Trash2 } from "lucide-react"
import { useState } from "react"
import {
  DropdownMenu,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuContent,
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

const emptyBrand = {
  name: "",
  slug: "",
  logo: "",
  description: "",
  isActive: true,
}

type BrandForm = typeof emptyBrand

export default function BrandList() {
  const queryClient = useQueryClient()
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState("")
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingBrand, setEditingBrand] = useState<any>(null)

  const { data, isLoading } = useQuery({
    queryKey: ["brands", { page, search }],
    queryFn: () => brandApi.getBrands({ page, search }),
  })

  const createMutation = useMutation({
    mutationFn: brandApi.createBrand,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["brands"] })
      setDialogOpen(false)
      toast.success("Brand created successfully")
    },
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<any> }) =>
      brandApi.updateBrand(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["brands"] })
      setDialogOpen(false)
      setEditingBrand(null)
      toast.success("Brand updated successfully")
    },
  })

  const deleteMutation = useMutation({
    mutationFn: brandApi.deleteBrand,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["brands"] })
      toast.success("Brand deleted successfully")
    },
  })

  const { register, handleSubmit, reset, setValue } = useForm<BrandForm>({
    defaultValues: emptyBrand,
  })

  const onSubmit = (values: BrandForm) => {
    if (editingBrand) {
      updateMutation.mutate({ id: editingBrand.id, data: values })
    } else {
      createMutation.mutate(values)
    }
    reset(emptyBrand)
  }

  const openCreate = () => {
    setEditingBrand(null)
    reset(emptyBrand)
    setDialogOpen(true)
  }

  const openEdit = (brand: any) => {
    setEditingBrand(brand)
    Object.keys(emptyBrand).forEach((key) => {
      setValue(key as keyof BrandForm, brand[key] || "")
    })
    setDialogOpen(true)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Brands</h1>
          <p className="text-muted-foreground">Manage product brands</p>
        </div>
        <Button onClick={openCreate}><Plus className="mr-2 h-4 w-4" /> Add Brand</Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Input
                placeholder="Search brands..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">{[...Array(5)].map((_,i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
          ) : (
            <>
              <div className="relative w-full overflow-auto">
                <table className="w-full caption-bottom text-sm text-left">
                  <thead className="[&_tr]:border-b">
                    <tr className="border-b">
                      <th className="h-10 px-4 align-middle font-medium">Name</th>
                      <th className="h-10 px-4 align-middle font-medium">Products</th>
                      <th className="h-10 px-4 align-middle font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.map((brand: any) => (
                      <tr key={brand.id} className="border-b hover:bg-muted/50">
                        <td className="p-4 align-middle font-medium">{brand.name}</td>
                        <td className="p-4 align-medium text-muted-foreground">
                          {brand._count?.products || 0}
                        </td>
                        <td className="p-4 align-medium text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon"><MoreVertical className="h-4 w-4" /></Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => openEdit(brand)}><Pencil className="mr-2 h-4 w-4" /> Edit</DropdownMenuItem>
                              <DropdownMenuItem className="text-destructive" onClick={() => deleteMutation.mutate(brand.id)}><Trash2 className="mr-2 h-4 w-4" /> Delete</DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="flex items-center justify-end gap-2 pt-4">
                <Button variant="outline" size="sm" disabled={page===1} onClick={() => setPage(p => p-1)}>Previous</Button>
                <span className="text-sm text-muted-foreground">Page {page}</span>
                <Button variant="outline" size="sm" onClick={() => setPage(p => p+1)}>Next</Button>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editingBrand ? "Edit Brand" : "Add Brand"}</DialogTitle></DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input id="name" {...register("name", { required: true })} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="slug">Slug</Label>
              <Input id="slug" {...register("slug", { required: true })} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="logo">Logo URL</Label>
              <Input id="logo" {...register("logo")} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <textarea
                id="description"
                className="flex min-h-[80px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm"
                {...register("description")}
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>Save</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}