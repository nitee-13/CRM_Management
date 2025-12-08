'use client'

import { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'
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
} from '@/components/ui/dropdown-menu'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Search, MoreHorizontal, Eye, Pencil, Trash2 } from 'lucide-react'
import { Client, PipelineStage } from '@/types/database'

interface ClientWithStage extends Client {
  pipeline_stages: PipelineStage | null
}

interface ClientsTableProps {
  clients: ClientWithStage[]
  stages: PipelineStage[]
  searchQuery?: string
  selectedStage?: string
}

export function ClientsTable({ clients, stages, searchQuery = '', selectedStage }: ClientsTableProps) {
  const [search, setSearch] = useState(searchQuery)
  const [deleteClient, setDeleteClient] = useState<ClientWithStage | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)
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
    router.push(`/clients?${params.toString()}`)
  }

  const handleStageFilter = (value: string) => {
    const params = new URLSearchParams(searchParams.toString())
    if (value && value !== 'all') {
      params.set('stage', value)
    } else {
      params.delete('stage')
    }
    router.push(`/clients?${params.toString()}`)
  }

  const handleDelete = async () => {
    if (!deleteClient) return
    setIsDeleting(true)

    const { error } = await supabase
      .from('clients')
      .delete()
      .eq('id', deleteClient.id)

    if (error) {
      toast.error('Failed to delete client')
    } else {
      toast.success(`Deleted ${deleteClient.client_name}`)
      router.refresh()
    }

    setIsDeleting(false)
    setDeleteClient(null)
  }

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input
            placeholder="Search clients..."
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
            className="pl-10 bg-slate-800 border-slate-700 text-white"
          />
        </div>
        <Select value={selectedStage || 'all'} onValueChange={handleStageFilter}>
          <SelectTrigger className="w-48 bg-slate-800 border-slate-700 text-white">
            <SelectValue placeholder="Filter by stage" />
          </SelectTrigger>
          <SelectContent className="bg-slate-800 border-slate-700">
            <SelectItem value="all" className="text-white">All Stages</SelectItem>
            {stages.map((stage) => (
              <SelectItem key={stage.id} value={stage.id.toString()} className="text-white">
                {stage.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <div className="rounded-lg border border-slate-800 overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="border-slate-800 hover:bg-slate-800/50">
              <TableHead className="text-slate-400">Client Name</TableHead>
              <TableHead className="text-slate-400">Contact</TableHead>
              <TableHead className="text-slate-400">Email</TableHead>
              <TableHead className="text-slate-400">Stage</TableHead>
              <TableHead className="text-slate-400">Priority</TableHead>
              <TableHead className="text-slate-400 text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {clients.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 text-slate-400">
                  No clients found
                </TableCell>
              </TableRow>
            ) : (
              clients.map((client) => (
                <TableRow key={client.id} className="border-slate-800 hover:bg-slate-800/50">
                  <TableCell className="font-medium text-white">
                    <Link href={`/clients/${client.id}`} className="hover:text-blue-400">
                      {client.client_name}
                    </Link>
                  </TableCell>
                  <TableCell className="text-slate-300">
                    {client.contact_person || '-'}
                  </TableCell>
                  <TableCell className="text-slate-300">
                    {client.email || '-'}
                  </TableCell>
                  <TableCell>
                    {client.pipeline_stages ? (
                      <Badge
                        variant="outline"
                        style={{
                          borderColor: client.pipeline_stages.color || '#6B7280',
                          color: client.pipeline_stages.color || '#6B7280',
                        }}
                      >
                        {client.pipeline_stages.name}
                      </Badge>
                    ) : (
                      '-'
                    )}
                  </TableCell>
                  <TableCell>
                    {client.priority ? (
                      <Badge
                        variant="outline"
                        className={
                          client.priority === 'High'
                            ? 'border-red-500/50 text-red-400'
                            : client.priority === 'Medium'
                            ? 'border-yellow-500/50 text-yellow-400'
                            : 'border-green-500/50 text-green-400'
                        }
                      >
                        {client.priority}
                      </Badge>
                    ) : (
                      '-'
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="text-slate-400">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="bg-slate-800 border-slate-700">
                        <DropdownMenuItem asChild className="text-slate-200 focus:bg-slate-700">
                          <Link href={`/clients/${client.id}`}>
                            <Eye className="h-4 w-4 mr-2" />
                            View
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild className="text-slate-200 focus:bg-slate-700">
                          <Link href={`/clients/${client.id}?edit=true`}>
                            <Pencil className="h-4 w-4 mr-2" />
                            Edit
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => setDeleteClient(client)}
                          className="text-red-400 focus:bg-red-500/10"
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          Delete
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

      {/* Delete Confirmation Dialog */}
      <Dialog open={!!deleteClient} onOpenChange={() => setDeleteClient(null)}>
        <DialogContent className="bg-slate-900 border-slate-800">
          <DialogHeader>
            <DialogTitle className="text-white">Delete Client</DialogTitle>
            <DialogDescription className="text-slate-400">
              Are you sure you want to delete <strong>{deleteClient?.client_name}</strong>? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setDeleteClient(null)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDelete} disabled={isDeleting}>
              {isDeleting ? 'Deleting...' : 'Delete'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

