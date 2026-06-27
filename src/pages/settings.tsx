"use client"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { settingApi } from "@/api/setting.api"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Save } from "lucide-react"
import { useState } from "react"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"

const emptySettings = {
  storeName: "E-Commerce Store",
  storeEmail: "support@ecommerce.com",
  storePhone: "",
  supportEmail: "",
  supportPhone: "",
  gstNumber: "",
  gstPercentage: 0,
  deliveryCharge: 0,
  freeDeliveryAbove: 500,
  currency: "INR",
  currencySymbol: "₹",
  logoUrl: "",
  faviconUrl: "",
  socialLinks: {},
  aboutUs: "",
  privacyPolicy: "",
  termsAndConditions: "",
  returnPolicy: "",
}

export default function SettingsPage() {
  const queryClient = useQueryClient()
  const [logoPreview, setLogoPreview] = useState<string | null>(null)

  const { data, isLoading } = useQuery({
    queryKey: ["settings"],
    queryFn: settingApi.getSettings,
  })

  const updateMutation = useMutation({
    mutationFn: settingApi.updateSettings,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["settings"] })
      toast.success("Settings saved successfully")
    },
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const form = e.target as HTMLFormElement
    const formData = new FormData(form)
    const data: any = {}
    formData.forEach((value, key) => {
      if (key === "gstPercentage" || key === "deliveryCharge" || key === "freeDeliveryAbove") {
        data[key] = parseFloat(value as string)
      } else {
        data[key] = value
      }
    })
    data.socialLinks = {
      facebook: (form.querySelector('#facebook') as HTMLInputElement)?.value || "",
      instagram: (form.querySelector('#instagram') as HTMLInputElement)?.value || "",
      twitter: (form.querySelector('#twitter') as HTMLInputElement)?.value || "",
    }
    updateMutation.mutate(data)
  }

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => setLogoPreview(reader.result as string)
      reader.readAsDataURL(file)
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <div className="space-y-3">{[...Array(4)].map((_, i) => <div key={i} className="h-32 w-full animate-pulse rounded-md bg-muted" />)}</div>
      </div>
    )
  }

  const settings = data || emptySettings

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground">Manage store configuration</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader><CardTitle>Store Information</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="storeName">Store Name</Label>
                <Input id="storeName" name="storeName" defaultValue={settings.storeName} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="storeEmail">Store Email</Label>
                <Input id="storeEmail" name="storeEmail" type="email" defaultValue={settings.storeEmail} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="storePhone">Store Phone</Label>
                <Input id="storePhone" name="storePhone" defaultValue={settings.storePhone} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="supportEmail">Support Email</Label>
                <Input id="supportEmail" name="supportEmail" type="email" defaultValue={settings.supportEmail} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="supportPhone">Support Phone</Label>
                <Input id="supportPhone" name="supportPhone" defaultValue={settings.supportPhone} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="gstNumber">GST Number</Label>
                <Input id="gstNumber" name="gstNumber" defaultValue={settings.gstNumber} />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Pricing & Delivery</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="gstPercentage">GST Percentage</Label>
                <Input id="gstPercentage" name="gstPercentage" type="number" defaultValue={settings.gstPercentage} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="deliveryCharge">Delivery Charge (₹)</Label>
                <Input id="deliveryCharge" name="deliveryCharge" type="number" defaultValue={settings.deliveryCharge} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="freeDeliveryAbove">Free Delivery Above (₹)</Label>
                <Input id="freeDeliveryAbove" name="freeDeliveryAbove" type="number" defaultValue={settings.freeDeliveryAbove} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="currency">Currency</Label>
                <Input id="currency" name="currency" defaultValue={settings.currency} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="currencySymbol">Currency Symbol</Label>
                <Input id="currencySymbol" name="currencySymbol" defaultValue={settings.currencySymbol} />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Social Media</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="facebook">Facebook URL</Label>
                <Input id="facebook" name="facebook" defaultValue={(settings.socialLinks as any)?.facebook || ""} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="instagram">Instagram URL</Label>
                <Input id="instagram" name="instagram" defaultValue={(settings.socialLinks as any)?.instagram || ""} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="twitter">Twitter URL</Label>
                <Input id="twitter" name="twitter" defaultValue={(settings.socialLinks as any)?.twitter || ""} />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Store Logo</CardTitle></CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              {logoPreview && (
                <img src={logoPreview} alt="Logo preview" className="h-16 w-16 rounded object-cover" />
              )}
              {!logoPreview && settings.logoUrl && (
                <img src={settings.logoUrl} alt="Current logo" className="h-16 w-16 rounded object-cover" />
              )}
              <Input type="file" accept="image/*" onChange={handleLogoChange} className="max-w-xs" />
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end">
          <Button type="submit" disabled={updateMutation.isPending}>
            <Save className="mr-2 h-4 w-4" />
            {updateMutation.isPending ? "Saving..." : "Save Settings"}
          </Button>
        </div>
      </form>
    </div>
  )
}