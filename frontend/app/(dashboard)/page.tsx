import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Users, FileText, CheckCircle, Clock, TrendingUp, AlertCircle } from 'lucide-react'
import { PipelineChart } from '@/components/dashboard/pipeline-chart'
import { RecentClients } from '@/components/dashboard/recent-clients'
import { UpcomingFollowUps } from '@/components/dashboard/upcoming-follow-ups'

async function getStats() {
  const supabase = await createClient()
  
  const [
    { count: clientsCount },
    { count: quotationsCount },
    { count: confirmedQuotations },
    { count: pendingFollowUps },
    { data: pipelineData },
    { data: recentClients },
    { data: upcomingFollowUps },
  ] = await Promise.all([
    supabase.from('clients').select('*', { count: 'exact', head: true }),
    supabase.from('quotations').select('*', { count: 'exact', head: true }),
    supabase.from('quotations').select('*', { count: 'exact', head: true }).eq('status', 'Confirmed'),
    supabase.from('follow_ups').select('*', { count: 'exact', head: true }).eq('is_completed', false),
    supabase.from('pipeline_stages')
      .select(`
        id,
        name,
        color,
        display_order,
        clients:clients(count)
      `)
      .order('display_order'),
    supabase.from('clients')
      .select('id, client_name, contact_person, email, created_at, pipeline_stages(name, color)')
      .order('created_at', { ascending: false })
      .limit(5),
    supabase.from('follow_ups')
      .select('id, subject, scheduled_date, follow_up_type, clients(client_name)')
      .eq('is_completed', false)
      .order('scheduled_date')
      .limit(5),
  ])

  return {
    clientsCount: clientsCount || 0,
    quotationsCount: quotationsCount || 0,
    confirmedQuotations: confirmedQuotations || 0,
    pendingFollowUps: pendingFollowUps || 0,
    pipelineData: pipelineData || [],
    recentClients: recentClients || [],
    upcomingFollowUps: upcomingFollowUps || [],
  }
}

export default async function DashboardPage() {
  const stats = await getStats()

  const statCards = [
    {
      title: 'Total Clients',
      value: stats.clientsCount,
      icon: Users,
      color: 'text-blue-500',
      bgColor: 'bg-blue-500/10',
    },
    {
      title: 'Total Quotations',
      value: stats.quotationsCount,
      icon: FileText,
      color: 'text-purple-500',
      bgColor: 'bg-purple-500/10',
    },
    {
      title: 'Confirmed Deals',
      value: stats.confirmedQuotations,
      icon: CheckCircle,
      color: 'text-green-500',
      bgColor: 'bg-green-500/10',
    },
    {
      title: 'Pending Follow-ups',
      value: stats.pendingFollowUps,
      icon: Clock,
      color: 'text-orange-500',
      bgColor: 'bg-orange-500/10',
    },
  ]

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">Dashboard</h1>
        <p className="text-slate-400 mt-1">Welcome to your CRM overview</p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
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
              <div className="text-3xl font-bold text-white">{stat.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts and Lists */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Pipeline Overview */}
        <Card className="bg-slate-900 border-slate-800">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-blue-500" />
              Pipeline Overview
            </CardTitle>
          </CardHeader>
          <CardContent>
            <PipelineChart data={stats.pipelineData} />
          </CardContent>
        </Card>

        {/* Upcoming Follow-ups */}
        <Card className="bg-slate-900 border-slate-800">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-orange-500" />
              Upcoming Follow-ups
            </CardTitle>
          </CardHeader>
          <CardContent>
            <UpcomingFollowUps followUps={stats.upcomingFollowUps} />
          </CardContent>
        </Card>
      </div>

      {/* Recent Clients */}
      <Card className="bg-slate-900 border-slate-800">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Users className="h-5 w-5 text-blue-500" />
            Recent Clients
          </CardTitle>
        </CardHeader>
        <CardContent>
          <RecentClients clients={stats.recentClients} />
        </CardContent>
      </Card>
    </div>
  )
}

