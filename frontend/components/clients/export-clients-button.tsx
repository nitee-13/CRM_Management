'use client'

import { useState } from 'react'
import { Download } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { exportToExcel, exportToCSV } from '@/lib/export-utils'
import { Client, PipelineStage } from '@/types/database'

type ClientWithStage = Client & {
  pipeline_stages: PipelineStage | null
}

interface ExportClientsButtonProps {
  clients: ClientWithStage[]
}

export function ExportClientsButton({ clients }: ExportClientsButtonProps) {
  const [isExporting, setIsExporting] = useState(false)

  const handleExportExcel = () => {
    setIsExporting(true)
    try {
      exportToExcel(clients)
    } catch (error) {
      console.error('Error exporting to Excel:', error)
    } finally {
      setIsExporting(false)
    }
  }

  const handleExportCSV = () => {
    setIsExporting(true)
    try {
      exportToCSV(clients)
    } catch (error) {
      console.error('Error exporting to CSV:', error)
    } finally {
      setIsExporting(false)
    }
  }

  if (clients.length === 0) {
    return null
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" disabled={isExporting} className="border-slate-700 text-white hover:bg-slate-800">
          <Download className="h-4 w-4 mr-2" />
          {isExporting ? 'Exporting...' : 'Export'}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="bg-slate-800 border-slate-700">
        <DropdownMenuItem onClick={handleExportExcel} className="text-white cursor-pointer hover:bg-slate-700">
          Export as Excel (.xlsx)
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleExportCSV} className="text-white cursor-pointer hover:bg-slate-700">
          Export as CSV (.csv)
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
