"use client"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { offerApi } from "@/api/offer.api"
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
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"

const emptyOffer = { name: "", description: "", offerType: "FLAT_DISCOUNT", discountType: "FLAT", discountValue: 0, startDate: "", endDate: "", bannerImage: "", productIds: [] as string[], isActive: false }
type OfferForm = typeof emptyOffer

export default function OfferList() {
  const queryClient = useQueryClient()
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState("")
  const [isActive, setIsActive] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingOffer, setEditingOffer] = useState<any>(null)

  const { data, isLoading } = useQuery({
    queryKey: ["offers", { page, search }],
    queryFn: () => offerApi.getOffers({ page, limit: 10, search: search || undefined }),
  })

  const createMutation = useMutation({
    mutationFn: offerApi.createOffer,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["offers"] })
      setDialogOpen(false)
      toast.success("Offer created successfully")
    },
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) =>
      offerApi.updateOffer(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["offers"] })
      setDialogOpen(false)
      setEditingOffer(null)
      toast.success("Offer updated successfully")
    },
  })

  const deleteMutation = useMutation({
    mutationFn: offerApi.deleteOffer,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["offers"] })
      toast.success("Offer deleted successfully")
    },
  })

  const { register, handleSubmit, reset, setValue } = useForm<OfferForm>({
    defaultValues: emptyOffer,
  })

  const onSubmit = (values: OfferForm) => {
    if (editingOffer) {
      updateMutation.mutate({ id: editingOffer.id, data: values })
    } else {
      createMutation.mutate(values)
    }
    reset(emptyOffer)
  }

  const openCreate = () => {
    setEditingOffer(null)
    reset(emptyOffer)
    setDialogOpen(true)
  }

  const openEdit = (offer: any) => {
    setEditingOffer(offer)
    reset({
      name: offer.name || "",
      description: offer.description || "",
      offerType: offer.offerType || "FLAT_DISCOUNT",
      discountType: offer.discountType || "FLAT",
      discountValue: parseFloat(offer.discountValue) || 0,
      startDate: offer.startDate ? new Date(offer.startDate).toISOString().slice(0, 10) : "",
      endDate: offer.endDate ? new Date(offer.endDate).toISOString().slice(0, 10) : "",
      bannerImage: offer.bannerImage || "",
      productIds: offer.products?.map((p: any) => p.id) || [],
      isActive: offer.isActive ?? false,
    })
    setIsActive(offer.isActive ?? false)
    setDialogOpen(true)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Offers</h1>
          <p className="text-muted-foreground">Create and manage promotional offers</p>
        </div>
        <Button onClick={openCreate}><Plus className="mr-2 h-4 w-4" /> Create Offer</Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <div className="relative flex-1 max-w-sm">
              <Input placeholder="Search offers..." value={search} onChange={e => setSearch(e.target.value)} />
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
                      <th className="h-10 px-4 align-middle font-medium">Type</th>
                      <th className="h-10 px-4 align-middle font-medium">Discount</th>
                      <th className="h-10 px-4 align-middle font-medium">Status</th>
                      <th className="h-10 px-4 align-middle font-medium">End Date</th>
                      <th className="h-10 px-4 align-middle font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.map((offer: any) => (
                      <tr key={offer.id} className="border-b hover:bg-muted/50">
                        <td className="p-4 align-middle font-medium">{offer.name}</td>
                        <td className="p-4 align-medium text-muted-foreground">
                          <Badge variant="outline">{offer.offerType?.replace(/_/g, " ")}</Badge>
                        </td>
                        <td className="p-4 align-medium">
                          {offer.discountType === "PERCENTAGE" ? `${offer.discountValue}%` : `₹${offer.discountValue}`}
                        </td>
                        <td className="p-4 align-middle">
                          <Badge variant={offer.isActive ? "default" : "secondary"}>
                            {offer.isActive ? "Active" : "Inactive"}
                          </Badge>
                        </td>
                        <td className="p-4 align-medium text-muted-foreground">
                          {new Date(offer.endDate).toLocaleDateString()}
                        </td>
                        <td className="p-4 align-medium text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon"><MoreVertical className="h-4 w-4" /></Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => openEdit(offer)}><Pencil className="mr-2 h-4 w-4" /> Edit</DropdownMenuItem>
                              <DropdownMenuItem className="text-destructive" onClick={() => deleteMutation.mutate(offer.id)}><Trash2 className="mr-2 h-4 w-4" /> Delete</DropdownMenuItem>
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
        <DialogContent className="max-w-2xl">
          <DialogHeader><DialogTitle>{editingOffer ? "Edit Offer" : "Create Offer"}</DialogTitle></DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Name</Label>
                <Input id="name" {...register("name", { required: true })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="offerType">Offer Type</Label>
                <select className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm" {...register("offerType")}>
                  <option value="FLAT_DISCOUNT">Flat Discount</option>
                  <option value="PERCENTAGE_DISCOUNT">Percentage Discount</option>
                  <option value="FESTIVAL_OFFER">Festival Offer</option>
                  <option value="FLASH_SALE">Flash Sale</option>
                  <option value="TODAYS_OFFER">Today's Offer</option>
                </select>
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
                <Label htmlFor="startDate">Start Date</Label>
                <Input id="startDate" type="date" {...register("startDate", { required: true })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="endDate">End Date</Label>
                <Input id="endDate" type="date" {...register("endDate", { required: true })} />
              </div>
              <div className="space-y-2 col-span-2">
                <Label htmlFor="bannerImage">Banner Image URL</Label>
                <Input id="bannerImage" {...register("bannerImage")} />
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
                <Switch checked={isActive} onCheckedChange={(checked) => { setIsActive(checked); setValue("isActive", checked) }} />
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