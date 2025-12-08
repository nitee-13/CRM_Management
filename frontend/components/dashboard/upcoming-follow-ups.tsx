import Link from 'next/link'
import { Badge } from '@/components/ui/badge'
import { format, isToday, isTomorrow, isPast } from 'date-fns'
import { Phone, Mail, MessageSquare, Calendar, Users } from 'lucide-react'

interface FollowUp {
  id: string
  subject: string | null
  scheduled_date: string
  follow_up_type: string | null
  clients: {
    client_name: string
  } | null
}

interface UpcomingFollowUpsProps {
  followUps: FollowUp[]
}

const typeIcons: Record<string, React.ElementType> = {
  Call: Phone,
  Email: Mail,
  WhatsApp: MessageSquare,
  Meeting: Users,
}

function getDateBadge(date: Date) {
  if (isPast(date) && !isToday(date)) {
    return { label: 'Overdue', className: 'bg-red-500/10 text-red-400 border-red-500/20' }
  }
  if (isToday(date)) {
    return { label: 'Today', className: 'bg-orange-500/10 text-orange-400 border-orange-500/20' }
  }
  if (isTomorrow(date)) {
    return { label: 'Tomorrow', className: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20' }
  }
  return { label: format(date, 'MMM d'), className: 'bg-slate-500/10 text-slate-400 border-slate-500/20' }
}

export function UpcomingFollowUps({ followUps }: UpcomingFollowUpsProps) {
  if (followUps.length === 0) {
    return (
      <div className="text-center py-8 text-slate-400">
        No pending follow-ups. Great job staying on top of things!
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {followUps.map((followUp) => {
        const date = new Date(followUp.scheduled_date)
        const dateBadge = getDateBadge(date)
        const Icon = typeIcons[followUp.follow_up_type || ''] || Calendar

        return (
          <Link
            key={followUp.id}
            href="/follow-ups"
            className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-800/50 transition-colors"
          >
            <div className="p-2 rounded-lg bg-blue-500/10">
              <Icon className="h-4 w-4 text-blue-400" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">
                {followUp.subject || followUp.follow_up_type || 'Follow-up'}
              </p>
              <p className="text-xs text-slate-400 truncate">
                {followUp.clients?.client_name || 'Unknown client'}
              </p>
            </div>
            <Badge variant="outline" className={dateBadge.className}>
              {dateBadge.label}
            </Badge>
          </Link>
        )
      })}
    </div>
  )
}

