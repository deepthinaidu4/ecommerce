"use client"
import { useQuery } from "@tanstack/react-query"
import { customerApi } from "@/api/customer.api"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { useParams } from "react-router-dom"

export default function CustomerDetails() {
  const { id } = useParams<{ id: string }>()

  const { data, isLoading } = useQuery({
    queryKey: ["customer", id],
    queryFn: () => customerApi.getCustomer(id!),
    enabled: !!id,
  })

  if (isLoading || !data) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Customer Details</h1>
        <p className="text-muted-foreground">{data.email}</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Profile</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <p><span className="font-medium">Name:</span> {data.firstName} {data.lastName}</p>
            <p><span className="font-medium">Phone:</span> {data.phone || "—"}</p>
            <p><span className="font-medium">Status:</span> {data.isActive ? "Active" : "Inactive"}</p>
            <p><span className="font-medium">Email Verified:</span> {data.isVerified ? "Yes" : "No"}</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}