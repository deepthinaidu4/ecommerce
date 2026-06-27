"use client"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { customerApi } from "@/api/customer.api"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Badge } from "@/components/ui/badge"
import { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { toast } from "sonner"

export default function CustomerList() {
  const queryClient = useQueryClient()
  const [search, setSearch] = useState("")
  const [selectedCustomer, setSelectedCustomer] = useState<any>(null)
  const [detailsOpen, setDetailsOpen] = useState(false)

  const { data, isLoading, refetch } = useQuery({
    queryKey: ["customers", { search }],
    queryFn: () => customerApi.getCustomers({ page: 1, limit: 50, search: search || undefined }),
  })

  const blockMutation = useMutation({
    mutationFn: customerApi.blockCustomer,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["customers"] })
      toast.success("Customer blocked")
    },
  })

  const unblockMutation = useMutation({
    mutationFn: customerApi.unblockCustomer,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["customers"] })
      toast.success("Customer unblocked")
    },
  })

  const openDetails = async (customer: any) => {
    setSelectedCustomer(customer)
    setDetailsOpen(true)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Customers</h1>
        <p className="text-muted-foreground">Manage your customers</p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <div className="relative flex-1 max-w-sm">
              <Input
                placeholder="Search customers..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <Button variant="outline" onClick={() => refetch()}>Refresh</Button>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">{[...Array(5)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
          ) : (
            <div className="relative w-full overflow-auto">
              <table className="w-full caption-bottom text-sm text-left">
                <thead className="[&_tr]:border-b">
                  <tr className="border-b transition-colors hover:bg-muted/50">
                    <th className="h-10 px-4 align-middle font-medium">Name</th>
                    <th className="h-10 px-4 align-middle font-medium">Email</th>
                    <th className="h-10 px-4 align-middle font-medium">Phone</th>
                    <th className="h-10 px-4 align-middle font-medium">Status</th>
                    <th className="h-10 px-4 align-middle font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="[&_tr:last-child]:border-0">
                  {data.map((customer: any) => (
                    <tr key={customer.id} className="border-b transition-colors hover:bg-muted/50">
                      <td className="p-4 align-middle font-medium">{customer.firstName} {customer.lastName}</td>
                      <td className="p-4 align-middle">{customer.email}</td>
                      <td className="p-4 align-middle">{customer.phone || "—"}</td>
                      <td className="p-4 align-middle">
                        <Badge variant={customer.isActive ? "default" : "destructive"}>
                          {customer.isActive ? "Active" : "Blocked"}
                        </Badge>
                      </td>
                      <td className="p-4 align-middle text-right">
                        <Button variant="ghost" size="sm" onClick={() => openDetails(customer)}>
                          View Details
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-destructive"
                          onClick={() => customer.isActive ? blockMutation.mutate(customer.id) : unblockMutation.mutate(customer.id)}
                        >
                          {customer.isActive ? "Block" : "Unblock"}
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Customer Details</DialogTitle>
          </DialogHeader>
          {selectedCustomer && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium">Name</p>
                  <p className="text-sm text-muted-foreground">{selectedCustomer.firstName} {selectedCustomer.lastName}</p>
                </div>
                <div>
                  <p className="text-sm font-medium">Email</p>
                  <p className="text-sm text-muted-foreground">{selectedCustomer.email}</p>
                </div>
                <div>
                  <p className="text-sm font-medium">Phone</p>
                  <p className="text-sm text-muted-foreground">{selectedCustomer.phone || "—"}</p>
                </div>
                <div>
                  <p className="text-sm font-medium">Status</p>
                  <p className="text-sm text-muted-foreground">{selectedCustomer.isActive ? "Active" : "Blocked"}</p>
                </div>
                <div>
                  <p className="text-sm font-medium">Orders</p>
                  <p className="text-sm text-muted-foreground">{selectedCustomer._count?.orders || 0}</p>
                </div>
                <div>
                  <p className="text-sm font-medium">Reviews</p>
                  <p className="text-sm text-muted-foreground">{selectedCustomer._count?.reviews || 0}</p>
                </div>
              </div>
              <div>
                <p className="text-sm font-medium mb-2">Recent Orders</p>
                <div className="space-y-2">
                  {selectedCustomer.orders?.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No orders yet</p>
                  ) : (
                    selectedCustomer.orders?.map((order: any) => (
                      <div key={order.id} className="flex justify-between items-center p-2 rounded bg-muted/50">
                        <span className="text-sm font-mono">#{order.orderId?.slice(-8) || order.id.slice(-8)}</span>
                        <span className="text-sm">₹{order.total}</span>
                        <Badge variant="outline">{order.status}</Badge>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDetailsOpen(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}