'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from '@/components/ui/command'
import { Users, FileText, Building2 } from 'lucide-react'

interface SearchResult {
  clients: { id: string; client_name: string; email: string | null }[]
  quotations: { id: string; quotation_number: string | null; client_name: string | null }[]
}

export function GlobalSearch() {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult>({ clients: [], quotations: [] })
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  // Open with Cmd+K or Ctrl+K
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setOpen((open) => !open)
      }
    }

    document.addEventListener('keydown', down)
    return () => document.removeEventListener('keydown', down)
  }, [])

  const search = useCallback(
    async (searchQuery: string) => {
      if (!searchQuery.trim()) {
        setResults({ clients: [], quotations: [] })
        return
      }

      setLoading(true)

      const [clientsRes, quotationsRes] = await Promise.all([
        supabase
          .from('clients')
          .select('id, client_name, email')
          .or(`client_name.ilike.%${searchQuery}%,contact_person.ilike.%${searchQuery}%,email.ilike.%${searchQuery}%`)
          .limit(5),
        supabase
          .from('quotations')
          .select('id, quotation_number, clients(client_name)')
          .ilike('quotation_number', `%${searchQuery}%`)
          .limit(5),
      ])

      setResults({
        clients: clientsRes.data || [],
        quotations: (quotationsRes.data || []).map((q) => ({
          id: q.id,
          quotation_number: q.quotation_number,
          client_name: (q.clients as { client_name: string } | null)?.client_name || null,
        })),
      })

      setLoading(false)
    },
    [supabase]
  )

  useEffect(() => {
    const debounce = setTimeout(() => {
      search(query)
    }, 300)

    return () => clearTimeout(debounce)
  }, [query, search])

  const handleSelect = (type: string, id: string) => {
    setOpen(false)
    setQuery('')
    if (type === 'client') {
      router.push(`/clients/${id}`)
    } else if (type === 'quotation') {
      router.push('/quotations')
    }
  }

  const hasResults = results.clients.length > 0 || results.quotations.length > 0

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <Command className="bg-slate-900 border-slate-800">
        <CommandInput
          placeholder="Search clients, quotations..."
          value={query}
          onValueChange={setQuery}
          className="text-white"
        />
        <CommandList className="max-h-[300px]">
          {loading && (
            <div className="py-6 text-center text-sm text-slate-400">
              Searching...
            </div>
          )}
          
          {!loading && !hasResults && query && (
            <CommandEmpty className="py-6 text-center text-sm text-slate-400">
              No results found for &quot;{query}&quot;
            </CommandEmpty>
          )}

          {!loading && !query && (
            <div className="py-6 text-center text-sm text-slate-400">
              Start typing to search...
            </div>
          )}

          {!loading && results.clients.length > 0 && (
            <CommandGroup heading="Clients" className="text-slate-400">
              {results.clients.map((client) => (
                <CommandItem
                  key={client.id}
                  value={client.client_name}
                  onSelect={() => handleSelect('client', client.id)}
                  className="text-white cursor-pointer"
                >
                  <Users className="mr-2 h-4 w-4 text-blue-400" />
                  <div className="flex flex-col">
                    <span>{client.client_name}</span>
                    {client.email && (
                      <span className="text-xs text-slate-400">{client.email}</span>
                    )}
                  </div>
                </CommandItem>
              ))}
            </CommandGroup>
          )}

          {!loading && results.clients.length > 0 && results.quotations.length > 0 && (
            <CommandSeparator className="bg-slate-800" />
          )}

          {!loading && results.quotations.length > 0 && (
            <CommandGroup heading="Quotations" className="text-slate-400">
              {results.quotations.map((quotation) => (
                <CommandItem
                  key={quotation.id}
                  value={quotation.quotation_number || quotation.id}
                  onSelect={() => handleSelect('quotation', quotation.id)}
                  className="text-white cursor-pointer"
                >
                  <FileText className="mr-2 h-4 w-4 text-purple-400" />
                  <div className="flex flex-col">
                    <span>{quotation.quotation_number || 'No number'}</span>
                    {quotation.client_name && (
                      <span className="text-xs text-slate-400">{quotation.client_name}</span>
                    )}
                  </div>
                </CommandItem>
              ))}
            </CommandGroup>
          )}
        </CommandList>
      </Command>
    </CommandDialog>
  )
}

