import { createClient } from '@/lib/supabase/server'
import { FollowUpsList } from '@/components/follow-ups/follow-ups-list'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Bell, Clock, CheckCircle, AlertTriangle } from 'lucide-react'
import { isToday, isPast, isThisWeek, startOfDay } from 'date-fns'

async function getFollowUps() {
  const supabase = await createClient()
  
  const { data } = await supabase
    .from('follow_ups')
    .select('*, clients(id, client_name)')
    .order('scheduled_date')

  return data || []
}

async function getClients() {
  const supabase = await createClient()
  const { data } = await supabase.from('clients').select('id, client_name').order('client_name')
  return data || []
}

export default async function FollowUpsPage() {
  const [followUps, clients] = await Promise.all([
    getFollowUps(),
    getClients(),
  ])

  const today = startOfDay(new Date())

  const overdue = followUps.filter(
    (f) => !f.is_completed && isPast(new Date(f.scheduled_date)) && !isToday(new Date(f.scheduled_date))
  )
  const todayFollowUps = followUps.filter(
    (f) => !f.is_completed && isToday(new Date(f.scheduled_date))
  )
  const thisWeek = followUps.filter(
    (f) =>
      !f.is_completed &&
      isThisWeek(new Date(f.scheduled_date)) &&
      !isToday(new Date(f.scheduled_date)) &&
      new Date(f.scheduled_date) > today
  )
  const completed = followUps.filter((f) => f.is_completed)

  const statCards = [
    { title: 'Overdue', value: overdue.length, icon: AlertTriangle, color: 'text-red-400', bgColor: 'bg-red-500/10' },
    { title: 'Today', value: todayFollowUps.length, icon: Bell, color: 'text-orange-400', bgColor: 'bg-orange-500/10' },
    { title: 'This Week', value: thisWeek.length, icon: Clock, color: 'text-blue-400', bgColor: 'bg-blue-500/10' },
    { title: 'Completed', value: completed.length, icon: CheckCircle, color: 'text-green-400', bgColor: 'bg-green-500/10' },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Follow-ups</h1>
        <p className="text-slate-400 mt-1">Track and schedule client follow-ups</p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        {statCards.map((stat) => (
          <Card key={stat.title} className="bg-slate-900 border-slate-800">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-400">
                {stat.title}
              </CardTitle>
              <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                <stat.icon className={`h-4 w-4 ${stat.color}`} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{stat.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <FollowUpsList
        followUps={followUps}
        clients={clients}
        overdue={overdue}
        today={todayFollowUps}
        thisWeek={thisWeek}
        completed={completed}
      />
    </div>
  )
}

