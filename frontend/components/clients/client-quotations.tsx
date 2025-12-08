import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { format } from 'date-fns'
import { FileText, Globe, DollarSign } from 'lucide-react'
import { Quotation } from '@/types/database'

interface ClientQuotationsProps {
  quotations: Quotation[]
  clientId: string
}

const statusColors: Record<string, string> = {
  Pending: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
  Confirmed: 'bg-green-500/10 text-green-400 border-green-500/20',
  Rejected: 'bg-red-500/10 text-red-400 border-red-500/20',
  Cancelled: 'bg-slate-500/10 text-slate-400 border-slate-500/20',
}

export function ClientQuotations({ quotations }: ClientQuotationsProps) {
  if (quotations.length === 0) {
    return (
      <Card className="bg-slate-900 border-slate-800">
        <CardContent className="py-8 text-center text-slate-400">
          No quotations recorded yet
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      {quotations.map((quotation) => (
        <Card key={quotation.id} className="bg-slate-900 border-slate-800">
          <CardContent className="pt-6">
            <div className="flex items-start justify-between">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-blue-400" />
                  <span className="font-medium text-white">
                    {quotation.quotation_number || 'No number'}
                  </span>
                  {quotation.status && (
                    <Badge
                      variant="outline"
                      className={statusColors[quotation.status] || statusColors.Pending}
                    >
                      {quotation.status}
                    </Badge>
                  )}
                </div>

                {quotation.quotation_date && (
                  <div className="text-sm text-slate-400">
                    {format(new Date(quotation.quotation_date), 'PPP')}
                  </div>
                )}

                {(quotation.origin_country || quotation.destination_country) && (
                  <div className="flex items-center gap-2 text-sm text-slate-300">
                    <Globe className="h-4 w-4 text-slate-500" />
                    {quotation.origin_country || 'Unknown'}
                    {' → '}
                    {quotation.destination_country || 'Unknown'}
                  </div>
                )}

                {quotation.shipping_type && (
                  <Badge variant="outline" className="text-slate-300">
                    {quotation.shipping_type}
                  </Badge>
                )}
              </div>

              <div className="text-right">
                {quotation.quotation_amount && (
                  <div className="flex items-center gap-1 text-lg font-semibold text-white">
                    <DollarSign className="h-4 w-4 text-green-400" />
                    {quotation.quotation_amount}
                  </div>
                )}
                {quotation.quotation_amount_numeric && quotation.quotation_currency && (
                  <div className="text-sm text-slate-400">
                    {quotation.quotation_currency} {quotation.quotation_amount_numeric.toLocaleString()}
                  </div>
                )}
                {quotation.assigned_by && (
                  <div className="text-xs text-slate-500 mt-1">
                    By: {quotation.assigned_by}
                  </div>
                )}
              </div>
            </div>

            {quotation.notes && (
              <div className="mt-4 p-3 bg-slate-800 rounded-lg">
                <p className="text-sm text-slate-300">{quotation.notes}</p>
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

