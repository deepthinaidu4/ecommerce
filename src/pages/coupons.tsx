"use client"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { couponApi } from "@/api/coupon.api"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { Plus, MoreVertical, Pencil, Trash2, ToggleLeft, ToggleRight } from "lucide-react"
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
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"

const emptyCoupon = { code: "", description: "", discountType: "FLAT", discountValue: 0, minOrderAmount: "", maxDiscountAmount: "", usageLimit: "", perUserLimit: 1, startDate: "", endDate: "", isActive: true }
type CouponForm = typeof emptyCoupon

export default function CouponList() {
  const queryClient = useQueryClient()
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState("")
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingCoupon, setEditingCoupon] = useState<any>(null)

  const { data, isLoading } = useQuery({
    queryKey: ["coupons", { page, search }],
    queryFn: () => couponApi.getCoupons({ page, limit: 10, search: search || undefined }),
  })

  const createMutation = useMutation({
    mutationFn: couponApi.createCoupon,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["coupons"] })
      setDialogOpen(false)
      toast.success("Coupon created successfully")
    },
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) =>
      couponApi.updateCoupon(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["coupons"] })
      setDialogOpen(false)
      setEditingCoupon(null)
      toast.success("Coupon updated successfully")
    },
  })

  const deleteMutation = useMutation({
    mutationFn: couponApi.deleteCoupon,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["coupons"] })
      toast.success("Coupon deleted successfully")
    },
  })

  const toggleMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      couponApi.toggleActive(id, isActive),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["coupons"] })
    },
  })

  const { register, handleSubmit, reset, setValue, watch } = useForm<CouponForm>({
    defaultValues: emptyCoupon,
  })
  const isActive = watch("isActive")

  const onSubmit = (values: CouponForm) => {
    if (editingCoupon) {
      updateMutation.mutate({ id: editingCoupon.id, data: values })
    } else {
      createMutation.mutate(values)
    }
    reset(emptyCoupon)
  }

  const openCreate = () => {
    setEditingCoupon(null)
    reset(emptyCoupon)
    setDialogOpen(true)
  }

  const openEdit = (coupon: any) => {
    setEditingCoupon(coupon)
    reset({
      code: coupon.code || "",
      description: coupon.description || "",
      discountType: coupon.discountType || "FLAT",
      discountValue: parseFloat(coupon.discountValue) || 0,
      minOrderAmount: coupon.minOrderAmount || "",
      maxDiscountAmount: coupon.maxDiscountAmount || "",
      usageLimit: coupon.usageLimit || "",
      perUserLimit: coupon.perUserLimit || 1,
      startDate: coupon.startDate ? new Date(coupon.startDate).toISOString().slice(0, 10) : "",
      endDate: coupon.endDate ? new Date(coupon.endDate).toISOString().slice(0, 10) : "",
      isActive: coupon.isActive ?? true,
    })
    setDialogOpen(true)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Coupons</h1>
          <p className="text-muted-foreground">Manage discount coupons</p>
        </div>
        <Button onClick={openCreate}><Plus className="mr-2 h-4 w-4" /> Create Coupon</Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <div className="relative flex-1 max-w-sm">
              <Input placeholder="Search coupons..." value={search} onChange={e => setSearch(e.target.value)} />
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
                      <th className="h-10 px-4 align-middle font-medium">Code</th>
                      <th className="h-10 px-4 align-middle font-medium">Discount</th>
                      <th className="h-10 px-4 align-middle font-medium">Usage</th>
                      <th className="h-10 px-4 align-middle font-medium">Status</th>
                      <th className="h-10 px-4 align-middle font-medium">Expires</th>
                      <th className="h-10 px-4 align-middle font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.map((coupon: any) => (
                      <tr key={coupon.id} className="border-b hover:bg-muted/50">
                        <td className="p-4 align-middle font-medium font-mono">{coupon.code}</td>
                        <td className="p-4 align-medium">
                          {coupon.discountType === "PERCENTAGE" ? `${coupon.discountValue}%` : `₹${coupon.discountValue}`}
                        </td>
                        <td className="p-4 align-medium text-muted-foreground">
                          {coupon.usageCount} / {coupon.usageLimit || "∞"}
                        </td>
                        <td className="p-4 align-middle">
                          <Badge variant={coupon.isActive ? "default" : "secondary"}>
                            {coupon.isActive ? "Active" : "Inactive"}
                          </Badge>
                        </td>
                        <td className="p-4 align-medium text-muted-foreground">
                          {new Date(coupon.endDate).toLocaleDateString()}
                        </td>
                        <td className="p-4 align-medium text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon"><MoreVertical className="h-4 w-4" /></Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => openEdit(coupon)}><Pencil className="mr-2 h-4 w-4" /> Edit</DropdownMenuItem>
                              <DropdownMenuItem onClick={() => toggleMutation.mutate({ id: coupon.id, isActive: !coupon.isActive })}>
                                {coupon.isActive ? <ToggleLeft className="mr-2 h-4 w-4" /> : <ToggleRight className="mr-2 h-4 w-4" />}
                                {coupon.isActive ? "Deactivate" : "Activate"}
                              </DropdownMenuItem>
                              <DropdownMenuItem className="text-destructive" onClick={() => deleteMutation.mutate(coupon.id)}><Trash2 className="mr-2 h-4 w-4" /> Delete</DropdownMenuItem>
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
          <DialogHeader><DialogTitle>{editingCoupon ? "Edit Coupon" : "Create Coupon"}</DialogTitle></DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="code">Coupon Code</Label>
                <Input id="code" {...register("code", { required: true })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="discountType">Discount Type</Label>
                <select className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm" {...register("discountType")}>
                  <option value="FLAT">Flat</option>
                  <option value="PERCENTAGE">Percentage</option>
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="discountValue">Discount Value</Label>
                <Input id="discountValue" type="number" {...register("discountValue", { required: true, valueAsNumber: true })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="minOrderAmount">Min Order Amount</Label>
                <Input id="minOrderAmount" type="number" {...register("minOrderAmount")} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="maxDiscountAmount">Max Discount</Label>
                <Input id="maxDiscountAmount" type="number" {...register("maxDiscountAmount")} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="perUserLimit">Per User Limit</Label>
                <Input id="perUserLimit" type="number" {...register("perUserLimit", { valueAsNumber: true })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="startDate">Start Date</Label>
                <Input id="startDate" type="date" {...register("startDate", { required: true })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="endDate">End Date</Label>
                <Input id="endDate" type="date" {...register("endDate", { required: true })} />
              </div>
              <div className="space-y-2 col-span-2">
                <Label htmlFor="description">Description</Label>
                <textarea
                  id="description"
                  className="flex min-h-[60px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm"
                  {...register("description")}
                />
              </div>
              <div className="flex items-center gap-2 col-span-2">
                <Switch checked={isActive} onCheckedChange={(checked) => setValue("isActive", checked)} />
                <Label>Active</Label>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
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