'use client'

import { useState } from 'react'
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragStartEvent,
  DragEndEvent,
} from '@dnd-kit/core'
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'
import { KanbanColumn } from './kanban-column'
import { KanbanCard } from './kanban-card'
import { PipelineStage, Client } from '@/types/database'

interface KanbanBoardProps {
  stages: PipelineStage[]
  clients: Pick<Client, 'id' | 'client_name' | 'contact_person' | 'email' | 'priority' | 'stage_id' | 'status'>[]
}

export function KanbanBoard({ stages, clients: initialClients }: KanbanBoardProps) {
  const [clients, setClients] = useState(initialClients)
  const [activeClient, setActiveClient] = useState<typeof initialClients[0] | null>(null)
  const supabase = createClient()

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event
    const client = clients.find((c) => c.id === active.id)
    if (client) {
      setActiveClient(client)
    }
  }

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event
    setActiveClient(null)

    if (!over) return

    const clientId = active.id as string
    const newStageId = parseInt(over.id as string, 10)

    const client = clients.find((c) => c.id === clientId)
    if (!client || client.stage_id === newStageId) return

    // Optimistic update
    setClients((prev) =>
      prev.map((c) => (c.id === clientId ? { ...c, stage_id: newStageId } : c))
    )

    // Update in database
    const { error } = await supabase
      .from('clients')
      .update({ stage_id: newStageId })
      .eq('id', clientId)

    if (error) {
      // Revert on error
      setClients((prev) =>
        prev.map((c) => (c.id === clientId ? { ...c, stage_id: client.stage_id } : c))
      )
      toast.error('Failed to update client stage')
    } else {
      const newStage = stages.find((s) => s.id === newStageId)
      toast.success(`Moved ${client.client_name} to ${newStage?.name}`)
    }
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="flex gap-4 overflow-x-auto pb-4">
        {stages.map((stage) => {
          const stageClients = clients.filter((c) => c.stage_id === stage.id)
          return (
            <KanbanColumn key={stage.id} stage={stage} clients={stageClients} />
          )
        })}
      </div>

      <DragOverlay>
        {activeClient ? <KanbanCard client={activeClient} isDragging /> : null}
      </DragOverlay>
    </DndContext>
  )
}

