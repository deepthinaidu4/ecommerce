"use client"

import { useQuery } from "@tanstack/react-query"
import { dashboardApi } from "@/api/dashboard.api"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { DollarSign, ShoppingCart, Package, Users, TrendingUp, AlertTriangle } from "lucide-react"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["dashboard", "stats"],
    queryFn: dashboardApi.getStats,
  })

  const { data: revenue, isLoading: revenueLoading } = useQuery({
    queryKey: ["dashboard", "revenue"],
    queryFn: dashboardApi.getRevenue,
  })

  const { data: recentOrders, isLoading: ordersLoading } = useQuery({
    queryKey: ["dashboard", "recentOrders"],
    queryFn: dashboardApi.getRecentOrders,
  })

  const { data: topProducts, isLoading: productsLoading } = useQuery({
    queryKey: ["dashboard", "topProducts"],
    queryFn: dashboardApi.getTopProducts,
  })

  const { data: lowStockProducts, isLoading: lowStockLoading } = useQuery({
    queryKey: ["dashboard", "lowStockProducts"],
    queryFn: dashboardApi.getLowStockProducts,
  })

  const statCards = [
    {
      title: "Total Revenue",
      value: statsLoading ? <Skeleton className="h-8 w-24" /> : `₹${stats?.totalRevenue || "0"}`,
      icon: DollarSign,
      color: "text-green-600",
    },
    {
      title: "Today's Revenue",
      value: statsLoading ? <Skeleton className="h-8 w-24" /> : `₹${stats?.todayRevenue || "0"}`,
      icon: TrendingUp,
      color: "text-blue-600",
    },
    {
      title: "Total Orders",
      value: statsLoading ? <Skeleton className="h-8 w-24" /> : (stats?.totalOrders ?? 0),
      icon: ShoppingCart,
      color: "text-purple-600",
    },
    {
      title: "Pending Orders",
      value: statsLoading ? <Skeleton className="h-8 w-24" /> : (stats?.pendingOrders ?? 0),
      icon: AlertTriangle,
      color: "text-yellow-600",
    },
    {
      title: "Products",
      value: statsLoading ? <Skeleton className="h-8 w-24" /> : (stats?.products ?? 0),
      icon: Package,
      color: "text-pink-600",
    },
    {
      title: "Customers",
      value: statsLoading ? <Skeleton className="h-8 w-24" /> : (stats?.customers ?? 0),
      icon: Users,
      color: "text-indigo-600",
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">
          Overview of your store performance
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {statCards.map((card) => (
          <Card key={card.title}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {card.title}
              </CardTitle>
              <card.icon className={`h-4 w-4 ${card.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{card.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Revenue Overview</CardTitle>
          </CardHeader>
          <CardContent className="pl-2">
            {revenueLoading ? (
              <Skeleton className="h-[300px] w-full" />
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={revenue || []}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="revenue" fill="#f97316" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>Top Selling Products</CardTitle>
          </CardHeader>
          <CardContent>
            {productsLoading ? (
              <div className="space-y-3">
                {[...Array(5)].map((_, i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                {topProducts.map((item: any) => (
                  <div key={item.productId} className="flex items-center justify-between">
                    <span className="text-sm font-medium">{item.product?.name || "Unknown"}</span>
                    <span className="text-sm text-muted-foreground">{item._sum.quantity || 0} sold</span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Recent Orders</CardTitle>
          </CardHeader>
          <CardContent>
            {ordersLoading ? (
              <div className="space-y-3">
                {[...Array(5)].map((_, i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : (
              <div className="relative w-full overflow-auto">
                <table className="w-full caption-bottom text-sm text-left">
                  <thead className="[&_tr]:border-b">
                    <tr className="border-b transition-colors hover:bg-muted/50">
                      <th className="h-10 px-4 align-middle font-medium">Order ID</th>
                      <th className="h-10 px-4 align-middle font-medium">Customer</th>
                      <th className="h-10 px-4 align-middle font-medium">Amount</th>
                      <th className="h-10 px-4 align-middle font-medium">Status</th>
                      <th className="h-10 px-4 align-middle font-medium">Date</th>
                    </tr>
                  </thead>
                  <tbody className="[&_tr:last-child]:border-0">
                    {recentOrders.map((order: any) => (
                      <tr key={order.id} className="border-b transition-colors hover:bg-muted/50">
                        <td className="p-4 align-middle font-mono text-xs">#{order.orderId?.slice(-8) || order.id.slice(-8)}</td>
                        <td className="p-4 align-middle">{order.user?.firstName} {order.user?.lastName}</td>
                        <td className="p-4 align-middle">₹{order.total}</td>
                        <td className="p-4 align-middle">
                          <span className="inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ring-1 ring-inset">
                            {order.status}
                          </span>
                        </td>
                        <td className="p-4 align-middle text-muted-foreground">
                          {new Date(order.createdAt).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Low Stock Products</CardTitle>
          </CardHeader>
          <CardContent>
            {lowStockLoading ? (
              <div className="space-y-3">
                {[...Array(5)].map((_, i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : (
              <div className="relative w-full overflow-auto">
                <table className="w-full caption-bottom text-sm text-left">
                  <thead className="[&_tr]:border-b">
                    <tr className="border-b transition-colors hover:bg-muted/50">
                      <th className="h-10 px-4 align-middle font-medium">Product</th>
                      <th className="h-10 px-4 align-middle font-medium">Stock</th>
                      <th className="h-10 px-4 align-middle font-medium">Category</th>
                    </tr>
                  </thead>
                  <tbody className="[&_tr:last-child]:border-0">
                    {lowStockProducts.map((product: any) => (
                      <tr key={product.id} className="border-b transition-colors hover:bg-muted/50">
                        <td className="p-4 align-middle font-medium">{product.name}</td>
                        <td className="p-4 align-middle">
                          <span className={`inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ring-1 ring-inset ${
                            product.stock === 0 ? "bg-red-50 text-red-700 ring-red-600/20" : "bg-yellow-50 text-yellow-800 ring-yellow-600/20"
                          }`}>
                            {product.stock}
                          </span>
                        </td>
                        <td className="p-4 align-middle text-muted-foreground">
                          {product.category?.name || "—"}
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
    </div>
  )
}