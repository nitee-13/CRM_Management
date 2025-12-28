'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'
import { ClientVisit } from '@/types/database'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

interface EditVisitDialogProps {
  children: React.ReactNode
  visit: ClientVisit
}

export function EditVisitDialog({ children, visit }: EditVisitDialogProps) {
  const [open, setOpen] = useState(false)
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

  const { category: initialCategory, mode: initialMode } = parseShippingType(visit.shipping_type)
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

    const visitData = {
      visit_date: formData.get('visit_date') as string,
      contact_person: formData.get('contact_person') as string || null,
      contact_number: formData.get('contact_number') as string || null,
      email: formData.get('email') as string || null,
      product_service: formData.get('product_service') as string || null,
      address: formData.get('address') as string || null,
      shipping_type: shippingTypeValue,
      partnership_potential: formData.get('partnership_potential') as string || null,
      remarks: formData.get('remarks') as string,
      follow_up: formData.get('follow_up') as string || null,
    }

    // Update the visit
    const { error: visitError } = await supabase
      .from('client_visits')
      .update(visitData)
      .eq('id', visit.id)

    if (visitError) {
      console.error('Error updating visit:', visitError)
      toast.error('Failed to update visit')
      setLoading(false)
      return
    }

    // Log activity
    const activityData = {
      client_id: visit.client_id,
      activity_type: 'visit_updated',
      title: 'Visit Updated',
      description: `Updated visit from ${visit.visit_date ? new Date(visit.visit_date).toLocaleDateString() : 'unknown date'}`,
    }

    const { error: activityError } = await supabase
      .from('activities')
      .insert(activityData)

    if (activityError) {
      console.error('Error logging activity:', activityError)
      // Don't show error to user, activity logging is secondary
    }

    toast.success('Visit updated successfully')
    setOpen(false)
    router.refresh()
    setLoading(false)
  }

  // Format date for input field (YYYY-MM-DD)
  const formatDateForInput = (dateString: string | null) => {
    if (!dateString) return ''
    const date = new Date(dateString)
    return date.toISOString().split('T')[0]
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="bg-slate-900 border-slate-800 max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-white">Edit Visit</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            {/* Required Fields */}
            <div className="col-span-2">
              <Label htmlFor="visit_date" className="text-white">
                Visit Date <span className="text-red-500">*</span>
              </Label>
              <Input
                id="visit_date"
                name="visit_date"
                type="date"
                required
                defaultValue={formatDateForInput(visit.visit_date)}
                className="bg-slate-800 border-slate-700 text-white"
              />
            </div>

            <div className="col-span-2">
              <Label htmlFor="remarks" className="text-white">
                Notes / Remarks <span className="text-red-500">*</span>
              </Label>
              <Textarea
                id="remarks"
                name="remarks"
                required
                rows={4}
                defaultValue={visit.remarks || ''}
                placeholder="Enter visit notes and remarks..."
                className="bg-slate-800 border-slate-700 text-white"
              />
            </div>

            {/* Optional Fields */}
            <div className="col-span-2 border-t border-slate-700 pt-4">
              <h3 className="text-sm font-medium text-slate-400 mb-3">Optional Information</h3>
            </div>

            <div>
              <Label htmlFor="contact_person" className="text-white">
                Contact Person
              </Label>
              <Input
                id="contact_person"
                name="contact_person"
                type="text"
                defaultValue={visit.contact_person || ''}
                placeholder="e.g., John Doe"
                className="bg-slate-800 border-slate-700 text-white"
              />
            </div>

            <div>
              <Label htmlFor="contact_number" className="text-white">
                Contact Number
              </Label>
              <Input
                id="contact_number"
                name="contact_number"
                type="tel"
                defaultValue={visit.contact_number || ''}
                placeholder="e.g., +1234567890"
                className="bg-slate-800 border-slate-700 text-white"
              />
            </div>

            <div className="col-span-2">
              <Label htmlFor="email" className="text-white">
                Email
              </Label>
              <Input
                id="email"
                name="email"
                type="email"
                defaultValue={visit.email || ''}
                placeholder="e.g., contact@example.com"
                className="bg-slate-800 border-slate-700 text-white"
              />
            </div>

            <div className="col-span-2">
              <Label htmlFor="product_service" className="text-white">
                Product / Service
              </Label>
              <Input
                id="product_service"
                name="product_service"
                type="text"
                defaultValue={visit.product_service || ''}
                placeholder="e.g., Retail & Online Shopping"
                className="bg-slate-800 border-slate-700 text-white"
              />
            </div>

            <div className="col-span-2">
              <Label htmlFor="address" className="text-white">
                Address
              </Label>
              <Input
                id="address"
                name="address"
                type="text"
                defaultValue={visit.address || ''}
                placeholder="e.g., Seeb, Boulevard Complex"
                className="bg-slate-800 border-slate-700 text-white"
              />
            </div>

            <div>
              <Label htmlFor="shipping_category" className="text-white">
                Shipping Type
              </Label>
              <Select value={shippingCategory} onValueChange={handleShippingCategoryChange}>
                <SelectTrigger className="bg-slate-800 border-slate-700 text-white">
                  <SelectValue placeholder="Select shipping type" />
                </SelectTrigger>
                <SelectContent className="bg-slate-800 border-slate-700">
                  <SelectItem value="International" className="text-white">International</SelectItem>
                  <SelectItem value="Domestic" className="text-white">Domestic</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="transport_mode" className="text-white">
                Transport Mode
              </Label>
              <Select
                value={transportMode}
                onValueChange={setTransportMode}
                disabled={!shippingCategory}
              >
                <SelectTrigger className="bg-slate-800 border-slate-700 text-white">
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
              <Label htmlFor="partnership_potential" className="text-white">
                Partnership Potential
              </Label>
              <Input
                id="partnership_potential"
                name="partnership_potential"
                type="text"
                defaultValue={visit.partnership_potential || ''}
                placeholder="e.g., High, Medium, Low"
                className="bg-slate-800 border-slate-700 text-white"
              />
            </div>

            <div className="col-span-2">
              <Label htmlFor="follow_up" className="text-white">
                Follow-up Action
              </Label>
              <Textarea
                id="follow_up"
                name="follow_up"
                rows={2}
                defaultValue={visit.follow_up || ''}
                placeholder="Enter follow-up actions needed..."
                className="bg-slate-800 border-slate-700 text-white"
              />
            </div>
          </div>

          <div className="flex justify-end space-x-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={loading}
              className="border-slate-700 text-white hover:bg-slate-800"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              {loading ? 'Updating...' : 'Update Visit'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
