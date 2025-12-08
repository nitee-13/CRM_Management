import { createClient } from '@/lib/supabase/server'
import { KanbanBoard } from '@/components/pipeline/kanban-board'

async function getPipelineData() {
  const supabase = await createClient()
  
  const [{ data: stages }, { data: clients }] = await Promise.all([
    supabase.from('pipeline_stages')
      .select('*')
      .order('display_order'),
    supabase.from('clients')
      .select('id, client_name, contact_person, email, priority, stage_id, status')
      .order('client_name'),
  ])

  return {
    stages: stages || [],
    clients: clients || [],
  }
}

export default async function PipelinePage() {
  const { stages, clients } = await getPipelineData()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Pipeline</h1>
        <p className="text-slate-400 mt-1">Drag clients between stages to update their status</p>
      </div>

      <KanbanBoard stages={stages} clients={clients} />
    </div>
  )
}

