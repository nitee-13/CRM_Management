import Link from 'next/link'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { formatDistanceToNow } from 'date-fns'

interface Client {
  id: string
  client_name: string
  contact_person: string | null
  email: string | null
  created_at: string | null
  pipeline_stages: {
    name: string
    color: string | null
  } | null
}

interface RecentClientsProps {
  clients: Client[]
}

export function RecentClients({ clients }: RecentClientsProps) {
  if (clients.length === 0) {
    return (
      <div className="text-center py-8 text-slate-400">
        No clients yet. Add your first client to get started.
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {clients.map((client) => (
        <Link
          key={client.id}
          href={`/clients/${client.id}`}
          className="flex items-center gap-4 p-3 rounded-lg hover:bg-slate-800/50 transition-colors"
        >
          <Avatar className="h-10 w-10">
            <AvatarFallback className="bg-blue-600 text-white text-sm">
              {client.client_name.slice(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">
              {client.client_name}
            </p>
            <p className="text-xs text-slate-400 truncate">
              {client.contact_person || client.email || 'No contact info'}
            </p>
          </div>
          <div className="flex flex-col items-end gap-1">
            {client.pipeline_stages && (
              <Badge
                variant="outline"
                style={{
                  borderColor: client.pipeline_stages.color || '#6B7280',
                  color: client.pipeline_stages.color || '#6B7280',
                }}
              >
                {client.pipeline_stages.name}
              </Badge>
            )}
            {client.created_at && (
              <span className="text-xs text-slate-500">
                {formatDistanceToNow(new Date(client.created_at), { addSuffix: true })}
              </span>
            )}
          </div>
        </Link>
      ))}
    </div>
  )
}

