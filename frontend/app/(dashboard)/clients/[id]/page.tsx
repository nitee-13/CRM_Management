import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ArrowLeft, Building2, Mail, Phone, MapPin, Package, Truck } from 'lucide-react'
import { ClientEditForm } from '@/components/clients/client-edit-form'
import { ClientVisits } from '@/components/clients/client-visits'
import { ClientQuotations } from '@/components/clients/client-quotations'
import { ClientActivities } from '@/components/clients/client-activities'

// Force dynamic rendering and disable caching
export const dynamic = 'force-dynamic'
export const revalidate = 0

interface ClientPageProps {
  params: Promise<{ id: string }>
  searchParams: Promise<{ edit?: string }>
}

async function getClient(id: string) {
  const supabase = await createClient()
  
  const { data: client } = await supabase
    .from('clients')
    .select('*, pipeline_stages(*)')
    .eq('id', id)
    .single()

  if (!client) return null

  const [
    { data: visits },
    { data: quotations },
    { data: activities },
    { data: stages },
  ] = await Promise.all([
    supabase.from('client_visits').select('*').eq('client_id', id).order('visit_date', { ascending: false }),
    supabase.from('quotations').select('*').eq('client_id', id).order('quotation_date', { ascending: false }),
    supabase.from('activities').select('*').eq('client_id', id).order('created_at', { ascending: false }),
    supabase.from('pipeline_stages').select('*').order('display_order'),
  ])

  return {
    client,
    visits: visits || [],
    quotations: quotations || [],
    activities: activities || [],
    stages: stages || [],
  }
}

export default async function ClientPage({ params, searchParams }: ClientPageProps) {
  const { id } = await params
  const { edit } = await searchParams
  const data = await getClient(id)

  if (!data) {
    notFound()
  }

  const { client, visits, quotations, activities, stages } = data
  const isEditing = edit === 'true'

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/clients">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-white">{client.client_name}</h1>
            {client.pipeline_stages && (
              <Badge
                variant="outline"
                style={{
                  borderColor: client.pipeline_stages.color || '#6B7280',
                  color: client.pipeline_stages.color || '#6B7280',
                }}
              >
                {client.pipeline_stages.name}
              </Badge>
            )}
            {client.priority && (
              <Badge
                variant="outline"
                className={
                  client.priority === 'High'
                    ? 'border-red-500/50 text-red-400'
                    : client.priority === 'Medium'
                    ? 'border-yellow-500/50 text-yellow-400'
                    : 'border-green-500/50 text-green-400'
                }
              >
                {client.priority}
              </Badge>
            )}
          </div>
          <p className="text-slate-400 mt-1">
            {client.contact_person && `${client.contact_person} • `}
            {client.email || 'No email'}
          </p>
        </div>
        {!isEditing && (
          <Button asChild className="bg-blue-600 hover:bg-blue-700">
            <Link href={`/clients/${id}?edit=true`}>Edit Client</Link>
          </Button>
        )}
      </div>

      {isEditing ? (
        <ClientEditForm client={client} stages={stages} />
      ) : (
        <>
          {/* Client Info Cards */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card className="bg-slate-900 border-slate-800">
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-blue-500/10">
                    <Building2 className="h-5 w-5 text-blue-400" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-400">Company</p>
                    <p className="text-sm text-white font-medium">{client.client_name}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-slate-900 border-slate-800">
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-green-500/10">
                    <Phone className="h-5 w-5 text-green-400" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-400">Phone</p>
                    <p className="text-sm text-white font-medium">
                      {client.contact_number || 'Not provided'}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-slate-900 border-slate-800">
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-purple-500/10">
                    <Mail className="h-5 w-5 text-purple-400" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-400">Email</p>
                    <p className="text-sm text-white font-medium truncate">
                      {client.email || 'Not provided'}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-slate-900 border-slate-800">
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-orange-500/10">
                    <Truck className="h-5 w-5 text-orange-400" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-400">Shipping Type</p>
                    <p className="text-sm text-white font-medium">
                      {client.shipping_type || 'Not specified'}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Additional Info */}
          {(client.address || client.product_service || client.notes) && (
            <div className="grid gap-4 md:grid-cols-2">
              {client.address && (
                <Card className="bg-slate-900 border-slate-800">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm text-slate-400 flex items-center gap-2">
                      <MapPin className="h-4 w-4" />
                      Address
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-white">{client.address}</p>
                  </CardContent>
                </Card>
              )}
              {client.product_service && (
                <Card className="bg-slate-900 border-slate-800">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm text-slate-400 flex items-center gap-2">
                      <Package className="h-4 w-4" />
                      Product/Service
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-white">{client.product_service}</p>
                  </CardContent>
                </Card>
              )}
            </div>
          )}

          {/* Tabs for related data */}
          <Tabs defaultValue="visits" className="space-y-4">
            <TabsList className="bg-slate-800 border-slate-700">
              <TabsTrigger value="visits" className="data-[state=active]:bg-slate-700">
                Visits ({visits.length})
              </TabsTrigger>
              <TabsTrigger value="quotations" className="data-[state=active]:bg-slate-700">
                Quotations ({quotations.length})
              </TabsTrigger>
              <TabsTrigger value="activity" className="data-[state=active]:bg-slate-700">
                Activity ({activities.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="visits">
              <ClientVisits visits={visits} clientId={id} />
            </TabsContent>

            <TabsContent value="quotations">
              <ClientQuotations quotations={quotations} clientId={id} />
            </TabsContent>

            <TabsContent value="activity">
              <ClientActivities activities={activities} />
            </TabsContent>
          </Tabs>
        </>
      )}
    </div>
  )
}

