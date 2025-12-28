import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { formatDistanceToNow } from 'date-fns'
import {
  Activity as ActivityIcon,
  ArrowRight,
  FileText,
  Phone,
  Mail,
  Calendar,
  Edit,
  Plus,
  MapPin,
  Trash2,
} from 'lucide-react'
import { Activity } from '@/types/database'

interface ClientActivitiesProps {
  activities: Activity[]
}

const activityIcons: Record<string, React.ElementType> = {
  stage_change: ArrowRight,
  quotation: FileText,
  call: Phone,
  email: Mail,
  meeting: Calendar,
  note: Edit,
  created: Plus,
  visit: MapPin,
  visit_updated: Edit,
  visit_deleted: Trash2,
}

const activityColors: Record<string, string> = {
  stage_change: 'bg-blue-500/10 text-blue-400',
  quotation: 'bg-purple-500/10 text-purple-400',
  call: 'bg-green-500/10 text-green-400',
  email: 'bg-orange-500/10 text-orange-400',
  meeting: 'bg-yellow-500/10 text-yellow-400',
  note: 'bg-slate-500/10 text-slate-400',
  created: 'bg-green-500/10 text-green-400',
  visit: 'bg-green-500/10 text-green-400',
  visit_updated: 'bg-blue-500/10 text-blue-400',
  visit_deleted: 'bg-red-500/10 text-red-400',
}

export function ClientActivities({ activities }: ClientActivitiesProps) {
  if (activities.length === 0) {
    return (
      <Card className="bg-slate-900 border-slate-800">
        <CardContent className="py-8 text-center text-slate-400">
          No activity recorded yet
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-2">
      {activities.map((activity) => {
        const Icon = activityIcons[activity.activity_type] || ActivityIcon
        const colorClass = activityColors[activity.activity_type] || activityColors.note

        return (
          <div
            key={activity.id}
            className="flex items-start gap-3 p-3 bg-slate-900 border border-slate-800 rounded-lg"
          >
            <div className={`p-2 rounded-lg ${colorClass}`}>
              <Icon className="h-4 w-4" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-medium text-white">{activity.title}</span>
                <Badge variant="outline" className="text-xs text-slate-400">
                  {activity.activity_type.replace('_', ' ')}
                </Badge>
              </div>
              {activity.description && (
                <p className="text-sm text-slate-400 mt-1">{activity.description}</p>
              )}
              <div className="flex items-center gap-2 mt-2 text-xs text-slate-500">
                {activity.created_at && (
                  <span>
                    {formatDistanceToNow(new Date(activity.created_at), { addSuffix: true })}
                  </span>
                )}
                {activity.performed_by && (
                  <>
                    <span>•</span>
                    <span>by {activity.performed_by}</span>
                  </>
                )}
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

