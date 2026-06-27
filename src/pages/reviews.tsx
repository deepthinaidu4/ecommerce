"use client"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { reviewApi } from "@/api/review.api"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { AlertTriangle, CheckCircle, XCircle } from "lucide-react"
import { useState } from "react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export default function ReviewList() {
  const queryClient = useQueryClient()
  const [isApprovedFilter, setIsApprovedFilter] = useState<string>("all")

  const { data, isLoading } = useQuery({
    queryKey: ["reviews", { isApproved: isApprovedFilter }],
    queryFn: () => reviewApi.getReviews({
      page: 1,
      limit: 50,
      isApproved: isApprovedFilter === "approved" ? true : isApprovedFilter === "pending" ? false : undefined,
    }),
  })

  const approveMutation = useMutation({
    mutationFn: (id: string) => reviewApi.approveReview(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["reviews"] }),
  })

  const rejectMutation = useMutation({
    mutationFn: (id: string) => reviewApi.rejectReview(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["reviews"] }),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => reviewApi.deleteReview(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["reviews"] }),
  })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Reviews</h1>
        <p className="text-muted-foreground">Manage product reviews and approval status</p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <Select value={isApprovedFilter} onValueChange={setIsApprovedFilter}>
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Reviews</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">{[...Array(5)].map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}</div>
          ) : (
            <div className="relative w-full overflow-auto">
              <table className="w-full caption-bottom text-sm text-left">
                <thead className="[&_tr]:border-b">
                  <tr className="border-b transition-colors hover:bg-muted/50">
                    <th className="h-10 px-4 align-middle font-medium">Product</th>
                    <th className="h-10 px-4 align-middle font-medium">User</th>
                    <th className="h-10 px-4 align-middle font-medium">Rating</th>
                    <th className="h-10 px-4 align-middle font-medium">Title</th>
                    <th className="h-10 px-4 align-middle font-medium">Status</th>
                    <th className="h-10 px-4 align-middle font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="[&_tr:last-child]:border-0">
                  {data.map((review: any) => (
                    <tr key={review.id} className="border-b transition-colors hover:bg-muted/50">
                      <td className="p-4 align-middle">{review.product?.name || "—"}</td>
                      <td className="p-4 align-middle">{review.user?.firstName} {review.user?.lastName}</td>
                      <td className="p-4 align-middle">
                        <span className="inline-flex items-center rounded-md px-2 py-1 text-xs font-medium">
                          {"★".repeat(review.rating)}
                        </span>
                      </td>
                      <td className="p-4 align-middle">{review.title}</td>
                      <td className="p-4 align-middle">
                        <span className={`inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ${
                          review.isApproved ? "bg-green-50 text-green-700" : "bg-yellow-50 text-yellow-800"
                        }`}>
                          {review.isApproved ? "Approved" : "Pending"}
                        </span>
                      </td>
                      <td className="p-4 align-middle text-right">
                        <div className="flex gap-2 justify-end">
                          {!review.isApproved ? (
                            <Button size="sm" onClick={() => approveMutation.mutate(review.id)}>
                              <CheckCircle className="h-4 w-4" />
                            </Button>
                          ) : (
                            <Button size="sm" variant="outline" onClick={() => rejectMutation.mutate(review.id)}>
                              <AlertTriangle className="h-4 w-4" />
                            </Button>
                          )}
                          <Button size="sm" variant="destructive" onClick={() => deleteMutation.mutate(review.id)}>
                            <XCircle className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}