'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { format } from 'date-fns'
import { Calendar, User, Mail, Phone, MapPin, Plus, Pencil, Trash2 } from 'lucide-react'
import { ClientVisit } from '@/types/database'
import { AddVisitDialog } from './add-visit-dialog'
import { EditVisitDialog } from './edit-visit-dialog'

interface ClientVisitsProps {
  visits: ClientVisit[]
  clientId: string
}

export function ClientVisits({ visits, clientId }: ClientVisitsProps) {
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [visitToDelete, setVisitToDelete] = useState<ClientVisit | null>(null)
  const [deleting, setDeleting] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  const handleDeleteClick = (visit: ClientVisit) => {
    setVisitToDelete(visit)
    setDeleteDialogOpen(true)
  }

  const handleDeleteConfirm = async () => {
    if (!visitToDelete) return

    setDeleting(true)

    // Delete the visit
    const { error: deleteError } = await supabase
      .from('client_visits')
      .delete()
      .eq('id', visitToDelete.id)

    if (deleteError) {
      console.error('Error deleting visit:', deleteError)
      toast.error('Failed to delete visit')
      setDeleting(false)
      return
    }

    // Log activity
    const activityData = {
      client_id: visitToDelete.client_id,
      activity_type: 'visit_deleted',
      title: 'Visit Deleted',
      description: `Deleted visit from ${visitToDelete.visit_date ? new Date(visitToDelete.visit_date).toLocaleDateString() : 'unknown date'}`,
    }

    const { error: activityError } = await supabase
      .from('activities')
      .insert(activityData)

    if (activityError) {
      console.error('Error logging activity:', activityError)
      // Don't show error to user, activity logging is secondary
    }

    toast.success('Visit deleted successfully')
    setDeleteDialogOpen(false)
    setVisitToDelete(null)
    router.refresh()
    setDeleting(false)
  }
  return (
    <div className="space-y-4">
      {/* Add Visit Button */}
      <AddVisitDialog clientId={clientId}>
        <Button className="bg-blue-600 hover:bg-blue-700 text-white">
          <Plus className="h-4 w-4 mr-2" />
          Add Visit
        </Button>
      </AddVisitDialog>

      {/* Visits List */}
      {visits.length === 0 ? (
        <Card className="bg-slate-900 border-slate-800">
          <CardContent className="py-8 text-center text-slate-400">
            No visits recorded yet. Click "Add Visit" to create your first visit.
          </CardContent>
        </Card>
      ) : (
        visits.map((visit) => (
          <Card key={visit.id} className="bg-slate-900 border-slate-800">
            <CardContent className="pt-6">
              <div className="flex items-start justify-between">
                <div className="space-y-2 flex-1">
                  {visit.visit_date && (
                    <div className="flex items-center gap-2 text-sm text-slate-300">
                      <Calendar className="h-4 w-4 text-slate-500" />
                      {format(new Date(visit.visit_date), 'PPP')}
                    </div>
                  )}
                  {visit.contact_person && (
                    <div className="flex items-center gap-2 text-sm text-slate-300">
                      <User className="h-4 w-4 text-slate-500" />
                      {visit.contact_person}
                    </div>
                  )}
                  {visit.email && (
                    <div className="flex items-center gap-2 text-sm text-slate-300">
                      <Mail className="h-4 w-4 text-slate-500" />
                      {visit.email}
                    </div>
                  )}
                  {visit.contact_number && (
                    <div className="flex items-center gap-2 text-sm text-slate-300">
                      <Phone className="h-4 w-4 text-slate-500" />
                      {visit.contact_number}
                    </div>
                  )}
                  {visit.address && (
                    <div className="flex items-center gap-2 text-sm text-slate-300">
                      <MapPin className="h-4 w-4 text-slate-500" />
                      {visit.address}
                    </div>
                  )}
                </div>
                <div className="flex flex-col items-end gap-2 ml-4">
                  {/* Action Buttons */}
                  <div className="flex gap-2">
                    <EditVisitDialog visit={visit}>
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-8 w-8 border-slate-700 text-slate-400 hover:text-white hover:bg-slate-800"
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                    </EditVisitDialog>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => handleDeleteClick(visit)}
                      className="h-8 w-8 border-slate-700 text-red-400 hover:text-red-300 hover:bg-red-950/20"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                  {/* Badges */}
                  {visit.shipping_type && (
                    <Badge variant="outline" className="text-slate-300">
                      {visit.shipping_type}
                    </Badge>
                  )}
                  {visit.partnership_potential && (
                    <Badge
                      variant="outline"
                      className={
                        visit.partnership_potential === 'High'
                          ? 'border-green-500/50 text-green-400'
                          : visit.partnership_potential === 'Medium'
                          ? 'border-yellow-500/50 text-yellow-400'
                          : 'border-slate-500/50 text-slate-400'
                      }
                    >
                      {visit.partnership_potential} Potential
                    </Badge>
                  )}
                </div>
              </div>
              {visit.remarks && (
                <div className="mt-4 p-3 bg-slate-800 rounded-lg">
                  <p className="text-sm font-medium text-slate-300 mb-1">Notes:</p>
                  <p className="text-sm text-slate-400">{visit.remarks}</p>
                </div>
              )}
              {visit.follow_up && (
                <div className="mt-2 text-sm text-slate-400">
                  <strong>Follow-up:</strong> {visit.follow_up}
                </div>
              )}
            </CardContent>
          </Card>
        ))
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent className="bg-slate-900 border-slate-800">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-white">Delete Visit</AlertDialogTitle>
            <AlertDialogDescription className="text-slate-400">
              Are you sure you want to delete this visit from{' '}
              {visitToDelete && visitToDelete.visit_date && format(new Date(visitToDelete.visit_date), 'PPP')}? This action
              cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              className="border-slate-700 text-white hover:bg-slate-800"
              disabled={deleting}
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              disabled={deleting}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              {deleting ? 'Deleting...' : 'Delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

