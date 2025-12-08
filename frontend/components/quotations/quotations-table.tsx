'use client'

import { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'
import { format } from 'date-fns'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Search, MoreHorizontal, Plus, CheckCircle, XCircle, Clock, Ban, Loader2 } from 'lucide-react'
import { Quotation, Client } from '@/types/database'

interface QuotationWithClient extends Quotation {
  clients: Pick<Client, 'id' | 'client_name'> | null
}

interface QuotationsTableProps {
  quotations: QuotationWithClient[]
  clients: Pick<Client, 'id' | 'client_name'>[]
  selectedStatus?: string
  searchQuery?: string
}

const statusColors: Record<string, string> = {
  Pending: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
  Confirmed: 'bg-green-500/10 text-green-400 border-green-500/20',
  Rejected: 'bg-red-500/10 text-red-400 border-red-500/20',
  Cancelled: 'bg-slate-500/10 text-slate-400 border-slate-500/20',
}

export function QuotationsTable({
  quotations,
  clients,
  selectedStatus,
  searchQuery = '',
}: QuotationsTableProps) {
  const [search, setSearch] = useState(searchQuery)
  const [isAddOpen, setIsAddOpen] = useState(false)
  const [isAdding, setIsAdding] = useState(false)
  const router = useRouter()
  const searchParams = useSearchParams()
  const supabase = createClient()

  const handleSearch = (value: string) => {
    setSearch(value)
    const params = new URLSearchParams(searchParams.toString())
    if (value) {
      params.set('search', value)
    } else {
      params.delete('search')
    }
    router.push(`/quotations?${params.toString()}`)
  }

  const handleStatusFilter = (value: string) => {
    const params = new URLSearchParams(searchParams.toString())
    if (value && value !== 'all') {
      params.set('status', value)
    } else {
      params.delete('status')
    }
    router.push(`/quotations?${params.toString()}`)
  }

  const handleStatusChange = async (quotationId: string, newStatus: string) => {
    const { error } = await supabase
      .from('quotations')
      .update({ status: newStatus })
      .eq('id', quotationId)

    if (error) {
      toast.error('Failed to update status')
    } else {
      toast.success(`Status updated to ${newStatus}`)
      router.refresh()
    }
  }

  const handleAddQuotation = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsAdding(true)

    const formData = new FormData(e.currentTarget)
    const data = {
      client_id: formData.get('client_id') as string,
      quotation_number: formData.get('quotation_number') as string || null,
      quotation_date: formData.get('quotation_date') as string || null,
      quotation_amount: formData.get('quotation_amount') as string || null,
      quotation_currency: formData.get('quotation_currency') as string || 'USD',
      shipping_type: formData.get('shipping_type') as string || null,
      origin_country: formData.get('origin_country') as string || null,
      destination_country: formData.get('destination_country') as string || null,
      status: 'Pending',
      notes: formData.get('notes') as string || null,
    }

    const { error } = await supabase.from('quotations').insert(data)

    if (error) {
      toast.error('Failed to create quotation')
    } else {
      toast.success('Quotation created successfully')
      setIsAddOpen(false)
      router.refresh()
    }

    setIsAdding(false)
  }

  return (
    <div className="space-y-4">
      {/* Filters and Actions */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input
            placeholder="Search quotations..."
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
            className="pl-10 bg-slate-800 border-slate-700 text-white"
          />
        </div>
        <Select value={selectedStatus || 'all'} onValueChange={handleStatusFilter}>
          <SelectTrigger className="w-40 bg-slate-800 border-slate-700 text-white">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent className="bg-slate-800 border-slate-700">
            <SelectItem value="all" className="text-white">All Status</SelectItem>
            <SelectItem value="Pending" className="text-white">Pending</SelectItem>
            <SelectItem value="Confirmed" className="text-white">Confirmed</SelectItem>
            <SelectItem value="Rejected" className="text-white">Rejected</SelectItem>
            <SelectItem value="Cancelled" className="text-white">Cancelled</SelectItem>
          </SelectContent>
        </Select>

        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger asChild>
            <Button className="bg-blue-600 hover:bg-blue-700">
              <Plus className="h-4 w-4 mr-2" />
              New Quotation
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-slate-900 border-slate-800 max-w-lg">
            <DialogHeader>
              <DialogTitle className="text-white">Create Quotation</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleAddQuotation} className="space-y-4">
              <div>
                <Label className="text-slate-200">Client *</Label>
                <Select name="client_id" required>
                  <SelectTrigger className="bg-slate-800 border-slate-700 text-white mt-1">
                    <SelectValue placeholder="Select client" />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-800 border-slate-700 max-h-48">
                    {clients.map((client) => (
                      <SelectItem key={client.id} value={client.id} className="text-white">
                        {client.client_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-slate-200">Quotation Number</Label>
                  <Input name="quotation_number" className="bg-slate-800 border-slate-700 text-white mt-1" />
                </div>
                <div>
                  <Label className="text-slate-200">Date</Label>
                  <Input name="quotation_date" type="date" className="bg-slate-800 border-slate-700 text-white mt-1" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-slate-200">Amount</Label>
                  <Input name="quotation_amount" className="bg-slate-800 border-slate-700 text-white mt-1" />
                </div>
                <div>
                  <Label className="text-slate-200">Currency</Label>
                  <Select name="quotation_currency" defaultValue="USD">
                    <SelectTrigger className="bg-slate-800 border-slate-700 text-white mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-800 border-slate-700">
                      <SelectItem value="USD" className="text-white">USD</SelectItem>
                      <SelectItem value="EUR" className="text-white">EUR</SelectItem>
                      <SelectItem value="GBP" className="text-white">GBP</SelectItem>
                      <SelectItem value="AED" className="text-white">AED</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-slate-200">Origin Country</Label>
                  <Input name="origin_country" className="bg-slate-800 border-slate-700 text-white mt-1" />
                </div>
                <div>
                  <Label className="text-slate-200">Destination Country</Label>
                  <Input name="destination_country" className="bg-slate-800 border-slate-700 text-white mt-1" />
                </div>
              </div>

              <div>
                <Label className="text-slate-200">Shipping Type</Label>
                <Select name="shipping_type">
                  <SelectTrigger className="bg-slate-800 border-slate-700 text-white mt-1">
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-800 border-slate-700">
                    <SelectItem value="Air" className="text-white">Air</SelectItem>
                    <SelectItem value="Sea" className="text-white">Sea</SelectItem>
                    <SelectItem value="Land" className="text-white">Land</SelectItem>
                    <SelectItem value="Courier" className="text-white">Courier</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="text-slate-200">Notes</Label>
                <Textarea name="notes" rows={2} className="bg-slate-800 border-slate-700 text-white mt-1" />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <Button type="button" variant="ghost" onClick={() => setIsAddOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" className="bg-blue-600 hover:bg-blue-700" disabled={isAdding}>
                  {isAdding ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Create'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Table */}
      <div className="rounded-lg border border-slate-800 overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="border-slate-800 hover:bg-slate-800/50">
              <TableHead className="text-slate-400">Quotation #</TableHead>
              <TableHead className="text-slate-400">Client</TableHead>
              <TableHead className="text-slate-400">Date</TableHead>
              <TableHead className="text-slate-400">Route</TableHead>
              <TableHead className="text-slate-400">Amount</TableHead>
              <TableHead className="text-slate-400">Status</TableHead>
              <TableHead className="text-slate-400 text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {quotations.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8 text-slate-400">
                  No quotations found
                </TableCell>
              </TableRow>
            ) : (
              quotations.map((quotation) => (
                <TableRow key={quotation.id} className="border-slate-800 hover:bg-slate-800/50">
                  <TableCell className="font-medium text-white">
                    {quotation.quotation_number || '-'}
                  </TableCell>
                  <TableCell>
                    {quotation.clients ? (
                      <Link
                        href={`/clients/${quotation.clients.id}`}
                        className="text-blue-400 hover:underline"
                      >
                        {quotation.clients.client_name}
                      </Link>
                    ) : (
                      <span className="text-slate-400">-</span>
                    )}
                  </TableCell>
                  <TableCell className="text-slate-300">
                    {quotation.quotation_date
                      ? format(new Date(quotation.quotation_date), 'MMM d, yyyy')
                      : '-'}
                  </TableCell>
                  <TableCell className="text-slate-300">
                    {quotation.origin_country && quotation.destination_country
                      ? `${quotation.origin_country} → ${quotation.destination_country}`
                      : '-'}
                  </TableCell>
                  <TableCell className="text-white font-medium">
                    {quotation.quotation_amount || '-'}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={statusColors[quotation.status || 'Pending']}
                    >
                      {quotation.status || 'Pending'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="text-slate-400">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="bg-slate-800 border-slate-700">
                        <DropdownMenuItem
                          onClick={() => handleStatusChange(quotation.id, 'Confirmed')}
                          className="text-green-400 focus:bg-green-500/10"
                        >
                          <CheckCircle className="h-4 w-4 mr-2" />
                          Mark Confirmed
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => handleStatusChange(quotation.id, 'Pending')}
                          className="text-yellow-400 focus:bg-yellow-500/10"
                        >
                          <Clock className="h-4 w-4 mr-2" />
                          Mark Pending
                        </DropdownMenuItem>
                        <DropdownMenuSeparator className="bg-slate-700" />
                        <DropdownMenuItem
                          onClick={() => handleStatusChange(quotation.id, 'Rejected')}
                          className="text-red-400 focus:bg-red-500/10"
                        >
                          <XCircle className="h-4 w-4 mr-2" />
                          Mark Rejected
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => handleStatusChange(quotation.id, 'Cancelled')}
                          className="text-slate-400 focus:bg-slate-700"
                        >
                          <Ban className="h-4 w-4 mr-2" />
                          Mark Cancelled
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}

