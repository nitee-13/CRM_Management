import { createClient } from '@/lib/supabase/server'
import { ClientsTable } from '@/components/clients/clients-table'
import { AddClientDialog } from '@/components/clients/add-client-dialog'
import { ExportClientsButton } from '@/components/clients/export-clients-button'
import { Button } from '@/components/ui/button'
import { Plus } from 'lucide-react'

interface ClientsPageProps {
  searchParams: Promise<{ search?: string; stage?: string }>
}

async function getClients(search?: string, stage?: string) {
  const supabase = await createClient()
  
  let query = supabase
    .from('clients')
    .select('*, pipeline_stages(*)')
    .order('client_name')

  if (search) {
    query = query.or(`client_name.ilike.%${search}%,contact_person.ilike.%${search}%,email.ilike.%${search}%`)
  }

  if (stage) {
    query = query.eq('stage_id', parseInt(stage, 10))
  }

  const { data } = await query
  return data || []
}

async function getStages() {
  const supabase = await createClient()
  const { data } = await supabase.from('pipeline_stages').select('*').order('display_order')
  return data || []
}

export default async function ClientsPage({ searchParams }: ClientsPageProps) {
  const params = await searchParams
  const [clients, stages] = await Promise.all([
    getClients(params.search, params.stage),
    getStages(),
  ])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Clients</h1>
          <p className="text-slate-400 mt-1">
            Manage your client relationships
          </p>
        </div>
        <div className="flex gap-3">
          <ExportClientsButton clients={clients} />
          <AddClientDialog stages={stages}>
            <Button className="bg-blue-600 hover:bg-blue-700">
              <Plus className="h-4 w-4 mr-2" />
              Add Client
            </Button>
          </AddClientDialog>
        </div>
      </div>

      <ClientsTable 
        clients={clients} 
        stages={stages}
        searchQuery={params.search}
        selectedStage={params.stage}
      />
    </div>
  )
}

