import { createClient } from '@/lib/supabase/server'
import { QuotationsTable } from '@/components/quotations/quotations-table'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { FileText, CheckCircle, Clock, XCircle } from 'lucide-react'

interface QuotationsPageProps {
  searchParams: Promise<{ status?: string; search?: string }>
}

async function getQuotations(status?: string, search?: string) {
  const supabase = await createClient()
  
  let query = supabase
    .from('quotations')
    .select('*, clients(id, client_name)')
    .order('quotation_date', { ascending: false })

  if (status && status !== 'all') {
    query = query.eq('status', status)
  }

  if (search) {
    query = query.or(`quotation_number.ilike.%${search}%,clients.client_name.ilike.%${search}%`)
  }

  const { data } = await query
  return data || []
}

async function getStats() {
  const supabase = await createClient()
  
  const [
    { count: total },
    { count: pending },
    { count: confirmed },
    { count: rejected },
  ] = await Promise.all([
    supabase.from('quotations').select('*', { count: 'exact', head: true }),
    supabase.from('quotations').select('*', { count: 'exact', head: true }).eq('status', 'Pending'),
    supabase.from('quotations').select('*', { count: 'exact', head: true }).eq('status', 'Confirmed'),
    supabase.from('quotations').select('*', { count: 'exact', head: true }).eq('status', 'Rejected'),
  ])

  return {
    total: total || 0,
    pending: pending || 0,
    confirmed: confirmed || 0,
    rejected: rejected || 0,
  }
}

async function getClients() {
  const supabase = await createClient()
  const { data } = await supabase.from('clients').select('id, client_name').order('client_name')
  return data || []
}

export default async function QuotationsPage({ searchParams }: QuotationsPageProps) {
  const params = await searchParams
  const [quotations, stats, clients] = await Promise.all([
    getQuotations(params.status, params.search),
    getStats(),
    getClients(),
  ])

  const statCards = [
    { title: 'Total Quotations', value: stats.total, icon: FileText, color: 'text-blue-400', bgColor: 'bg-blue-500/10' },
    { title: 'Pending', value: stats.pending, icon: Clock, color: 'text-yellow-400', bgColor: 'bg-yellow-500/10' },
    { title: 'Confirmed', value: stats.confirmed, icon: CheckCircle, color: 'text-green-400', bgColor: 'bg-green-500/10' },
    { title: 'Rejected', value: stats.rejected, icon: XCircle, color: 'text-red-400', bgColor: 'bg-red-500/10' },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Quotations</h1>
        <p className="text-slate-400 mt-1">Track and manage your quotations</p>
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

      <QuotationsTable
        quotations={quotations}
        clients={clients}
        selectedStatus={params.status}
        searchQuery={params.search}
      />
    </div>
  )
}

