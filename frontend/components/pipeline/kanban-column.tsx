'use client'

import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { PipelineStage, Client } from '@/types/database'
import { KanbanCard } from './kanban-card'
import { cn } from '@/lib/utils'

interface KanbanColumnProps {
  stage: PipelineStage
  clients: Pick<Client, 'id' | 'client_name' | 'contact_person' | 'email' | 'priority' | 'stage_id' | 'status'>[]
}

export function KanbanColumn({ stage, clients }: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: stage.id.toString(),
  })

  return (
    <div className="flex-shrink-0 w-80">
      <div
        className="rounded-lg p-3"
        style={{ backgroundColor: `${stage.color}15` }}
      >
        {/* Column Header */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: stage.color || '#6B7280' }}
            />
            <h3 className="font-semibold text-white">{stage.name}</h3>
          </div>
          <span className="text-sm text-slate-400 bg-slate-800/50 px-2 py-0.5 rounded">
            {clients.length}
          </span>
        </div>

        {/* Cards Container */}
        <div
          ref={setNodeRef}
          className={cn(
            'space-y-2 min-h-[200px] p-2 rounded-lg transition-colors',
            isOver && 'bg-slate-700/30'
          )}
        >
          <SortableContext
            items={clients.map((c) => c.id)}
            strategy={verticalListSortingStrategy}
          >
            {clients.map((client) => (
              <KanbanCard key={client.id} client={client} />
            ))}
          </SortableContext>

          {clients.length === 0 && (
            <div className="flex items-center justify-center h-24 text-sm text-slate-500 border-2 border-dashed border-slate-700 rounded-lg">
              Drop clients here
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

