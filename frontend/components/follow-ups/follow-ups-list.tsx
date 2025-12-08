'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'
import { format } from 'date-fns'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Phone,
  Mail,
  MessageSquare,
  Users,
  Calendar,
  Plus,
  CheckCircle,
  Loader2,
  AlertTriangle,
  Clock,
} from 'lucide-react'
import { FollowUp, Client } from '@/types/database'

interface FollowUpWithClient extends FollowUp {
  clients: Pick<Client, 'id' | 'client_name'> | null
}

interface FollowUpsListProps {
  followUps: FollowUpWithClient[]
  clients: Pick<Client, 'id' | 'client_name'>[]
  overdue: FollowUpWithClient[]
  today: FollowUpWithClient[]
  thisWeek: FollowUpWithClient[]
  completed: FollowUpWithClient[]
}

const typeIcons: Record<string, React.ElementType> = {
  Call: Phone,
  Email: Mail,
  WhatsApp: MessageSquare,
  Meeting: Users,
}

const typeColors: Record<string, string> = {
  Call: 'bg-green-500/10 text-green-400',
  Email: 'bg-blue-500/10 text-blue-400',
  WhatsApp: 'bg-emerald-500/10 text-emerald-400',
  Meeting: 'bg-purple-500/10 text-purple-400',
}

function FollowUpCard({
  followUp,
  onComplete,
  isOverdue,
}: {
  followUp: FollowUpWithClient
  onComplete: (id: string) => void
  isOverdue?: boolean
}) {
  const Icon = typeIcons[followUp.follow_up_type || ''] || Calendar

  return (
    <div className="flex items-start gap-3 p-4 bg-slate-800/50 rounded-lg border border-slate-700">
      <div className={`p-2 rounded-lg ${typeColors[followUp.follow_up_type || ''] || 'bg-slate-500/10 text-slate-400'}`}>
        <Icon className="h-4 w-4" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="font-medium text-white">
            {followUp.subject || followUp.follow_up_type || 'Follow-up'}
          </span>
          {isOverdue && (
            <Badge variant="outline" className="bg-red-500/10 text-red-400 border-red-500/20">
              Overdue
            </Badge>
          )}
        </div>
        {followUp.clients && (
          <Link
            href={`/clients/${followUp.clients.id}`}
            className="text-sm text-blue-400 hover:underline"
          >
            {followUp.clients.client_name}
          </Link>
        )}
        {followUp.message && (
          <p className="text-sm text-slate-400 mt-1 line-clamp-2">{followUp.message}</p>
        )}
        <div className="flex items-center gap-2 mt-2 text-xs text-slate-500">
          <Calendar className="h-3 w-3" />
          {format(new Date(followUp.scheduled_date), 'PPP')}
        </div>
      </div>
      {!followUp.is_completed && (
        <Button
          size="sm"
          variant="ghost"
          className="text-green-400 hover:text-green-300 hover:bg-green-500/10"
          onClick={() => onComplete(followUp.id)}
        >
          <CheckCircle className="h-4 w-4" />
        </Button>
      )}
    </div>
  )
}

export function FollowUpsList({
  clients,
  overdue,
  today,
  thisWeek,
  completed,
}: FollowUpsListProps) {
  const [isAddOpen, setIsAddOpen] = useState(false)
  const [isAdding, setIsAdding] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  const handleComplete = async (id: string) => {
    const { error } = await supabase
      .from('follow_ups')
      .update({ is_completed: true, completed_date: new Date().toISOString() })
      .eq('id', id)

    if (error) {
      toast.error('Failed to mark as complete')
    } else {
      toast.success('Follow-up marked as complete')
      router.refresh()
    }
  }

  const handleAddFollowUp = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsAdding(true)

    const formData = new FormData(e.currentTarget)
    const data = {
      client_id: formData.get('client_id') as string,
      subject: formData.get('subject') as string || null,
      follow_up_type: formData.get('follow_up_type') as string || 'Call',
      scheduled_date: formData.get('scheduled_date') as string,
      message: formData.get('message') as string || null,
      is_completed: false,
    }

    const { error } = await supabase.from('follow_ups').insert(data)

    if (error) {
      toast.error('Failed to create follow-up')
    } else {
      toast.success('Follow-up scheduled successfully')
      setIsAddOpen(false)
      router.refresh()
    }

    setIsAdding(false)
  }

  return (
    <div className="space-y-6">
      {/* Add Follow-up Button */}
      <div className="flex justify-end">
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger asChild>
            <Button className="bg-blue-600 hover:bg-blue-700">
              <Plus className="h-4 w-4 mr-2" />
              Schedule Follow-up
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-slate-900 border-slate-800">
            <DialogHeader>
              <DialogTitle className="text-white">Schedule Follow-up</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleAddFollowUp} className="space-y-4">
              <div>
                <Label className="text-slate-200">Client *</Label>
                <Select name="client_id" required>
                  <SelectTrigger className="bg-slate-800 border-slate-700 text-white mt-1">
                    <SelectValue placeholder="Select client" />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-800 border-slate-700 max-h-48">
                    {clients.map((client) => (
                      <SelectItem key={client.id} value={client.id} className="text-white">
                        {client.client_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="text-slate-200">Subject</Label>
                <Input name="subject" className="bg-slate-800 border-slate-700 text-white mt-1" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-slate-200">Type *</Label>
                  <Select name="follow_up_type" defaultValue="Call">
                    <SelectTrigger className="bg-slate-800 border-slate-700 text-white mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-800 border-slate-700">
                      <SelectItem value="Call" className="text-white">Call</SelectItem>
                      <SelectItem value="Email" className="text-white">Email</SelectItem>
                      <SelectItem value="WhatsApp" className="text-white">WhatsApp</SelectItem>
                      <SelectItem value="Meeting" className="text-white">Meeting</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-slate-200">Date *</Label>
                  <Input
                    name="scheduled_date"
                    type="date"
                    required
                    className="bg-slate-800 border-slate-700 text-white mt-1"
                  />
                </div>
              </div>

              <div>
                <Label className="text-slate-200">Message</Label>
                <Textarea
                  name="message"
                  rows={3}
                  className="bg-slate-800 border-slate-700 text-white mt-1"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <Button type="button" variant="ghost" onClick={() => setIsAddOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" className="bg-blue-600 hover:bg-blue-700" disabled={isAdding}>
                  {isAdding ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Schedule'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Tabs for different views */}
      <Tabs defaultValue="pending" className="space-y-4">
        <TabsList className="bg-slate-800 border-slate-700">
          <TabsTrigger value="pending" className="data-[state=active]:bg-slate-700">
            Pending ({overdue.length + today.length + thisWeek.length})
          </TabsTrigger>
          <TabsTrigger value="completed" className="data-[state=active]:bg-slate-700">
            Completed ({completed.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="pending" className="space-y-6">
          {/* Overdue */}
          {overdue.length > 0 && (
            <Card className="bg-slate-900 border-slate-800 border-l-4 border-l-red-500">
              <CardHeader className="pb-3">
                <CardTitle className="text-red-400 flex items-center gap-2 text-lg">
                  <AlertTriangle className="h-5 w-5" />
                  Overdue ({overdue.length})
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {overdue.map((followUp) => (
                  <FollowUpCard
                    key={followUp.id}
                    followUp={followUp}
                    onComplete={handleComplete}
                    isOverdue
                  />
                ))}
              </CardContent>
            </Card>
          )}

          {/* Today */}
          {today.length > 0 && (
            <Card className="bg-slate-900 border-slate-800 border-l-4 border-l-orange-500">
              <CardHeader className="pb-3">
                <CardTitle className="text-orange-400 flex items-center gap-2 text-lg">
                  <Clock className="h-5 w-5" />
                  Today ({today.length})
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {today.map((followUp) => (
                  <FollowUpCard
                    key={followUp.id}
                    followUp={followUp}
                    onComplete={handleComplete}
                  />
                ))}
              </CardContent>
            </Card>
          )}

          {/* This Week */}
          {thisWeek.length > 0 && (
            <Card className="bg-slate-900 border-slate-800 border-l-4 border-l-blue-500">
              <CardHeader className="pb-3">
                <CardTitle className="text-blue-400 flex items-center gap-2 text-lg">
                  <Calendar className="h-5 w-5" />
                  This Week ({thisWeek.length})
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {thisWeek.map((followUp) => (
                  <FollowUpCard
                    key={followUp.id}
                    followUp={followUp}
                    onComplete={handleComplete}
                  />
                ))}
              </CardContent>
            </Card>
          )}

          {overdue.length === 0 && today.length === 0 && thisWeek.length === 0 && (
            <Card className="bg-slate-900 border-slate-800">
              <CardContent className="py-8 text-center text-slate-400">
                No pending follow-ups. Great job staying on top of things!
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="completed">
          <Card className="bg-slate-900 border-slate-800">
            <CardHeader className="pb-3">
              <CardTitle className="text-green-400 flex items-center gap-2 text-lg">
                <CheckCircle className="h-5 w-5" />
                Completed ({completed.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {completed.length === 0 ? (
                <p className="text-slate-400 text-center py-4">No completed follow-ups yet</p>
              ) : (
                completed.slice(0, 20).map((followUp) => (
                  <FollowUpCard
                    key={followUp.id}
                    followUp={followUp}
                    onComplete={handleComplete}
                  />
                ))
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}

