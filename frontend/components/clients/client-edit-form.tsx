'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Loader2 } from 'lucide-react'
import { Client, PipelineStage } from '@/types/database'

interface ClientWithStage extends Client {
  pipeline_stages: PipelineStage | null
}

interface ClientEditFormProps {
  client: ClientWithStage
  stages: PipelineStage[]
}

export function ClientEditForm({ client, stages }: ClientEditFormProps) {
  const [loading, setLoading] = useState(false)

  // Parse existing shipping_type value
  const parseShippingType = (shippingType: string | null) => {
    if (!shippingType) return { category: '', mode: '' }
    const parts = shippingType.split(' - ')
    if (parts.length === 2) {
      return { category: parts[0], mode: parts[1] }
    }
    return { category: '', mode: '' }
  }

  const { category: initialCategory, mode: initialMode } = parseShippingType(client.shipping_type)
  const [shippingCategory, setShippingCategory] = useState<string>(initialCategory)
  const [transportMode, setTransportMode] = useState<string>(initialMode)

  const router = useRouter()
  const supabase = createClient()

  // Handle shipping category change
  const handleShippingCategoryChange = (value: string) => {
    setShippingCategory(value)
    // Auto-select Land for Domestic
    if (value === 'Domestic') {
      setTransportMode('Land')
    } else if (value !== shippingCategory) {
      setTransportMode('')
    }
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)

    const formData = new FormData(e.currentTarget)

    // Combine shipping category and transport mode
    const shippingTypeValue = shippingCategory && transportMode
      ? `${shippingCategory} - ${transportMode}`
      : null

    const data = {
      client_name: formData.get('client_name') as string,
      contact_person: formData.get('contact_person') as string || null,
      email: formData.get('email') as string || null,
      contact_number: formData.get('contact_number') as string || null,
      address: formData.get('address') as string || null,
      product_service: formData.get('product_service') as string || null,
      shipping_type: shippingTypeValue,
      stage_id: formData.get('stage_id') ? parseInt(formData.get('stage_id') as string, 10) : null,
      priority: formData.get('priority') as string || null,
      status: formData.get('status') as string || null,
      notes: formData.get('notes') as string || null,
    }

    const { error } = await supabase
      .from('clients')
      .update(data)
      .eq('id', client.id)

    if (error) {
      toast.error('Failed to update client')
    } else {
      toast.success('Client updated successfully')
      router.push(`/clients/${client.id}`)
      router.refresh()
    }

    setLoading(false)
  }

  return (
    <Card className="bg-slate-900 border-slate-800">
      <CardHeader>
        <CardTitle className="text-white">Edit Client</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <Label htmlFor="client_name" className="text-slate-200">
                Client Name *
              </Label>
              <Input
                id="client_name"
                name="client_name"
                defaultValue={client.client_name}
                required
                className="bg-slate-800 border-slate-700 text-white mt-1"
              />
            </div>

            <div>
              <Label htmlFor="contact_person" className="text-slate-200">
                Contact Person
              </Label>
              <Input
                id="contact_person"
                name="contact_person"
                defaultValue={client.contact_person || ''}
                className="bg-slate-800 border-slate-700 text-white mt-1"
              />
            </div>

            <div>
              <Label htmlFor="email" className="text-slate-200">
                Email
              </Label>
              <Input
                id="email"
                name="email"
                type="email"
                defaultValue={client.email || ''}
                className="bg-slate-800 border-slate-700 text-white mt-1"
              />
            </div>

            <div>
              <Label htmlFor="contact_number" className="text-slate-200">
                Phone Number
              </Label>
              <Input
                id="contact_number"
                name="contact_number"
                defaultValue={client.contact_number || ''}
                className="bg-slate-800 border-slate-700 text-white mt-1"
              />
            </div>

            <div>
              <Label htmlFor="shipping_category" className="text-slate-200">
                Shipping Type
              </Label>
              <Select value={shippingCategory} onValueChange={handleShippingCategoryChange}>
                <SelectTrigger className="bg-slate-800 border-slate-700 text-white mt-1">
                  <SelectValue placeholder="Select shipping type" />
                </SelectTrigger>
                <SelectContent className="bg-slate-800 border-slate-700">
                  <SelectItem value="International" className="text-white">International</SelectItem>
                  <SelectItem value="Domestic" className="text-white">Domestic</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="transport_mode" className="text-slate-200">
                Transport Mode
              </Label>
              <Select
                value={transportMode}
                onValueChange={setTransportMode}
                disabled={!shippingCategory}
              >
                <SelectTrigger className="bg-slate-800 border-slate-700 text-white mt-1">
                  <SelectValue placeholder={shippingCategory ? "Select transport mode" : "Select shipping type first"} />
                </SelectTrigger>
                <SelectContent className="bg-slate-800 border-slate-700">
                  <SelectItem value="Air" className="text-white">Air</SelectItem>
                  <SelectItem value="Sea" className="text-white">Sea</SelectItem>
                  <SelectItem value="Land" className="text-white">Land</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="stage_id" className="text-slate-200">
                Pipeline Stage
              </Label>
              <Select name="stage_id" defaultValue={client.stage_id?.toString() || '1'}>
                <SelectTrigger className="bg-slate-800 border-slate-700 text-white mt-1">
                  <SelectValue placeholder="Select stage" />
                </SelectTrigger>
                <SelectContent className="bg-slate-800 border-slate-700">
                  {stages.map((stage) => (
                    <SelectItem
                      key={stage.id}
                      value={stage.id.toString()}
                      className="text-white"
                    >
                      {stage.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="priority" className="text-slate-200">
                Priority
              </Label>
              <Select name="priority" defaultValue={client.priority || 'Medium'}>
                <SelectTrigger className="bg-slate-800 border-slate-700 text-white mt-1">
                  <SelectValue placeholder="Select priority" />
                </SelectTrigger>
                <SelectContent className="bg-slate-800 border-slate-700">
                  <SelectItem value="High" className="text-white">High</SelectItem>
                  <SelectItem value="Medium" className="text-white">Medium</SelectItem>
                  <SelectItem value="Low" className="text-white">Low</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="status" className="text-slate-200">
                Status
              </Label>
              <Select name="status" defaultValue={client.status || 'Pending'}>
                <SelectTrigger className="bg-slate-800 border-slate-700 text-white mt-1">
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent className="bg-slate-800 border-slate-700">
                  <SelectItem value="Pending" className="text-white">Pending</SelectItem>
                  <SelectItem value="Active" className="text-white">Active</SelectItem>
                  <SelectItem value="Won" className="text-white">Won</SelectItem>
                  <SelectItem value="Lost" className="text-white">Lost</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="md:col-span-2">
              <Label htmlFor="address" className="text-slate-200">
                Address
              </Label>
              <Input
                id="address"
                name="address"
                defaultValue={client.address || ''}
                className="bg-slate-800 border-slate-700 text-white mt-1"
              />
            </div>

            <div className="md:col-span-2">
              <Label htmlFor="product_service" className="text-slate-200">
                Product/Service
              </Label>
              <Input
                id="product_service"
                name="product_service"
                defaultValue={client.product_service || ''}
                className="bg-slate-800 border-slate-700 text-white mt-1"
              />
            </div>

            <div className="md:col-span-2">
              <Label htmlFor="notes" className="text-slate-200">
                Notes
              </Label>
              <Textarea
                id="notes"
                name="notes"
                defaultValue={client.notes || ''}
                rows={3}
                className="bg-slate-800 border-slate-700 text-white mt-1"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button
              type="button"
              variant="ghost"
              onClick={() => router.push(`/clients/${client.id}`)}
            >
              Cancel
            </Button>
            <Button type="submit" className="bg-blue-600 hover:bg-blue-700" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                'Save Changes'
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}

