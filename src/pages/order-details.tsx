"use client"
import { useQuery } from "@tanstack/react-query"
import { orderApi } from "@/api/order.api"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { useParams } from "react-router-dom"

export default function OrderDetailsPage() {
  const { id } = useParams<{ id: string }>()

  const { data: order, isLoading } = useQuery({
    queryKey: ["order", id],
    queryFn: () => orderApi.getOrder(id!),
    enabled: !!id,
  })

  if (isLoading || !order) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-64 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Order Details</h1>
        <p className="text-muted-foreground">#{order.orderId}</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Order Info</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <p><span className="font-medium">Status:</span> {order.status}</p>
              <p><span className="font-medium">Payment:</span> {order.paymentStatus} ({order.paymentMethod})</p>
              <p><span className="font-medium">Total:</span> ₹{order.total}</p>
              <p><span className="font-medium">Created:</span> {new Date(order.createdAt).toLocaleDateString()}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Shipping Address</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-1">
              <p>{order.address?.fullName}</p>
              <p>{order.address?.street}</p>
              <p>{order.address?.city}, {order.address?.state} - {order.address?.pincode}</p>
              <p>Phone: {order.address?.phone}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Order Items</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="relative w-full overflow-auto">
            <table className="w-full caption-bottom text-sm text-left">
              <thead className="[&_tr]:border-b">
                <tr className="border-b transition-colors hover:bg-muted/50">
                  <th className="h-10 px-4 align-middle font-medium">Product</th>
                  <th className="h-10 px-4 align-middle font-medium">Qty</th>
                  <th className="h-10 px-4 align-middle font-medium">Price</th>
                  <th className="h-10 px-4 align-middle font-medium">Total</th>
                </tr>
              </thead>
              <tbody className="[&_tr:last-child]:border-0">
                {order.items?.map((item: any) => (
                  <tr key={item.id} className="border-b transition-colors hover:bg-muted/50">
                    <td className="p-4 align-middle">{item.name}</td>
                    <td className="p-4 align-middle">{item.quantity}</td>
                    <td className="p-4 align-middle">₹{item.price}</td>
                    <td className="p-4 align-middle">₹{item.total}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}