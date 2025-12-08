'use client'

import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import Link from 'next/link'
import { Client } from '@/types/database'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { GripVertical, Mail, User } from 'lucide-react'

interface KanbanCardProps {
  client: Pick<Client, 'id' | 'client_name' | 'contact_person' | 'email' | 'priority' | 'stage_id' | 'status'>
  isDragging?: boolean
}

const priorityColors: Record<string, string> = {
  High: 'bg-red-500/10 text-red-400 border-red-500/20',
  Medium: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
  Low: 'bg-green-500/10 text-green-400 border-green-500/20',
}

export function KanbanCard({ client, isDragging }: KanbanCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging: isSortableDragging,
  } = useSortable({ id: client.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        'bg-slate-800 border border-slate-700 rounded-lg p-3 cursor-grab active:cursor-grabbing',
        (isDragging || isSortableDragging) && 'opacity-50 shadow-xl ring-2 ring-blue-500'
      )}
    >
      <div className="flex items-start gap-2">
        <button
          {...attributes}
          {...listeners}
          className="mt-1 text-slate-500 hover:text-slate-300 touch-none"
        >
          <GripVertical className="h-4 w-4" />
        </button>

        <div className="flex-1 min-w-0">
          <Link
            href={`/clients/${client.id}`}
            className="font-medium text-white hover:text-blue-400 transition-colors block truncate"
          >
            {client.client_name}
          </Link>

          {client.contact_person && (
            <div className="flex items-center gap-1 mt-1 text-xs text-slate-400">
              <User className="h-3 w-3" />
              <span className="truncate">{client.contact_person}</span>
            </div>
          )}

          {client.email && (
            <div className="flex items-center gap-1 mt-0.5 text-xs text-slate-400">
              <Mail className="h-3 w-3" />
              <span className="truncate">{client.email}</span>
            </div>
          )}

          <div className="flex items-center gap-2 mt-2">
            {client.priority && (
              <Badge
                variant="outline"
                className={cn('text-xs', priorityColors[client.priority])}
              >
                {client.priority}
              </Badge>
            )}
            {client.status && client.status !== 'Pending' && (
              <Badge variant="outline" className="text-xs">
                {client.status}
              </Badge>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

