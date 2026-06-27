import { createBrowserRouter, Navigate } from "react-router-dom"
import DashboardLayout from "@/layouts/dashboard-layout"
import LoginPage from "@/pages/login"
import Dashboard from "@/pages/dashboard"
import ProductList from "@/pages/products"
import CategoryList from "@/pages/categories"
import BrandList from "@/pages/brands"
import OrderList from "@/pages/orders"
import OrderDetailsPage from "@/pages/order-details"
import CustomerList from "@/pages/customers"
import CustomerDetails from "@/pages/customer-details"
import CouponList from "@/pages/coupons"
import OfferList from "@/pages/offers"
import BannerList from "@/pages/banners"
import NotificationList from "@/pages/notifications"
import SettingsPage from "@/pages/settings"
import ReviewList from "@/pages/reviews"

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const token = localStorage.getItem("accessToken")
  if (!token) {
    return <Navigate to="/login" replace />
  }
  return <>{children}</>
}

export const router = createBrowserRouter([
  {
    path: "/login",
    element: <LoginPage />,
  },
  {
    path: "/",
    element: (
      <ProtectedRoute>
        <DashboardLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <Dashboard /> },
      { path: "products", element: <ProductList /> },
      { path: "categories", element: <CategoryList /> },
      { path: "brands", element: <BrandList /> },
      { path: "orders", element: <OrderList /> },
      { path: "orders/:id", element: <OrderDetailsPage /> },
      { path: "customers", element: <CustomerList /> },
      { path: "customers/:id", element: <CustomerDetails /> },
      { path: "reviews", element: <ReviewList /> },
      { path: "coupons", element: <CouponList /> },
      { path: "offers", element: <OfferList /> },
      { path: "banners", element: <BannerList /> },
      { path: "notifications", element: <NotificationList /> },
      { path: "settings", element: <SettingsPage /> },
    ],
  },
])