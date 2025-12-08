import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { format } from 'date-fns'
import { Calendar, User, Mail, Phone, MapPin } from 'lucide-react'
import { ClientVisit } from '@/types/database'

interface ClientVisitsProps {
  visits: ClientVisit[]
  clientId: string
}

export function ClientVisits({ visits }: ClientVisitsProps) {
  if (visits.length === 0) {
    return (
      <Card className="bg-slate-900 border-slate-800">
        <CardContent className="py-8 text-center text-slate-400">
          No visits recorded yet
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      {visits.map((visit) => (
        <Card key={visit.id} className="bg-slate-900 border-slate-800">
          <CardContent className="pt-6">
            <div className="flex items-start justify-between">
              <div className="space-y-2">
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
              <div className="flex flex-col items-end gap-2">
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
                <p className="text-sm text-slate-300">{visit.remarks}</p>
              </div>
            )}
            {visit.follow_up && (
              <div className="mt-2 text-sm text-slate-400">
                <strong>Follow-up:</strong> {visit.follow_up}
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

