"use client"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { bannerApi } from "@/api/banner.api"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { Plus, Image, Pencil, Trash2 } from "lucide-react"
import { useState } from "react"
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
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"

const emptyBanner = { title: "", subtitle: "", image: "", mobileImage: "", linkType: "NONE", linkUrl: "", productId: "", categoryId: "", position: 0, isActive: true, startDate: "", endDate: "" }
type BannerForm = typeof emptyBanner

export default function BannerList() {
  const queryClient = useQueryClient()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingBanner, setEditingBanner] = useState<any>(null)

  const { data, isLoading } = useQuery({
    queryKey: ["banners"],
    queryFn: () => bannerApi.getBanners({ page: 1, limit: 50 }),
  })

  const { data: activeBanners } = useQuery({
    queryKey: ["banners", "active"],
    queryFn: bannerApi.getActiveBanners,
  })

  const createMutation = useMutation({
    mutationFn: bannerApi.createBanner,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["banners"] })
      setDialogOpen(false)
      toast.success("Banner created successfully")
    },
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) =>
      bannerApi.updateBanner(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["banners"] })
      setDialogOpen(false)
      setEditingBanner(null)
      toast.success("Banner updated successfully")
    },
  })

  const deleteMutation = useMutation({
    mutationFn: bannerApi.deleteBanner,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["banners"] })
      toast.success("Banner deleted successfully")
    },
  })

  const { register, handleSubmit, reset, setValue, watch } = useForm<BannerForm>({
    defaultValues: emptyBanner,
  })

  const linkType = watch("linkType")
  const isActive = watch("isActive")

  const onSubmit = (values: BannerForm) => {
    if (editingBanner) {
      updateMutation.mutate({ id: editingBanner.id, data: values })
    } else {
      createMutation.mutate(values)
    }
    reset(emptyBanner)
  }

  const openCreate = () => {
    setEditingBanner(null)
    reset(emptyBanner)
    setDialogOpen(true)
  }

  const openEdit = (banner: any) => {
    setEditingBanner(banner)
    reset({
      title: banner.title || "",
      subtitle: banner.subtitle || "",
      image: banner.image || "",
      mobileImage: banner.mobileImage || "",
      linkType: banner.linkType || "NONE",
      linkUrl: banner.linkUrl || "",
      productId: banner.productId || "",
      categoryId: banner.categoryId || "",
      position: banner.position || 0,
      isActive: banner.isActive ?? true,
      startDate: banner.startDate ? new Date(banner.startDate).toISOString().slice(0, 10) : "",
      endDate: banner.endDate ? new Date(banner.endDate).toISOString().slice(0, 10) : "",
    })
    setDialogOpen(true)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Banners</h1>
          <p className="text-muted-foreground">Manage homepage banners</p>
        </div>
        <Button onClick={openCreate}><Plus className="mr-2 h-4 w-4" /> Add Banner</Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Homepage Banners ({activeBanners?.length || 0} active)</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">{[...Array(3)].map((_,i) => <Skeleton key={i} className="h-32 w-full" />)}</div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {data.map((banner: any) => (
                <div key={banner.id} className="relative rounded-lg border overflow-hidden group">
                  <img src={banner.image} alt={banner.title} className="w-full h-32 object-cover" />
                  <div className="p-3">
                    <div className="flex items-center justify-between">
                      <h3 className="font-medium text-sm truncate">{banner.title}</h3>
                      <Badge variant={banner.isActive ? "default" : "secondary"}>
                        {banner.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-xs text-muted-foreground">Position: {banner.position}</span>
                      <div className="flex gap-1">
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(banner)}>
                          <Pencil className="h-3 w-3" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => deleteMutation.mutate(banner.id)}>
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              {data.length === 0 && (
                <div className="col-span-full flex flex-col items-center justify-center py-12 text-muted-foreground">
                  <Image className="h-8 w-8 mb-2" />
                  <p>No banners yet</p>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editingBanner ? "Edit Banner" : "Add Banner"}</DialogTitle></DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input id="title" {...register("title", { required: true })} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="subtitle">Subtitle</Label>
              <Input id="subtitle" {...register("subtitle")} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="image">Image URL</Label>
              <Input id="image" {...register("image", { required: true })} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="mobileImage">Mobile Image URL</Label>
              <Input id="mobileImage" {...register("mobileImage")} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="linkType">Link Type</Label>
              <select className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm" {...register("linkType")}>
                <option value="NONE">None</option>
                <option value="URL">URL</option>
                <option value="PRODUCT">Product</option>
                <option value="CATEGORY">Category</option>
              </select>
            </div>
            {linkType === "URL" && (
              <div className="space-y-2">
                <Label htmlFor="linkUrl">Link URL</Label>
                <Input id="linkUrl" {...register("linkUrl")} />
              </div>
            )}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="position">Position</Label>
                <Input id="position" type="number" {...register("position", { valueAsNumber: true })} />
              </div>
              <div className="flex items-center gap-2 pt-6">
                <Switch checked={isActive} onCheckedChange={(checked) => setValue("isActive", checked)} />
                <Label>Active</Label>
              </div>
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