import * as XLSX from 'xlsx'
import { Client, PipelineStage } from '@/types/database'

// Client type with stage relation
type ClientWithStage = Client & {
  pipeline_stages: PipelineStage | null
}

// Format date to readable string
const formatDate = (dateString: string | null): string => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

// Transform client data for export
const transformClientData = (clients: ClientWithStage[]) => {
  return clients.map(client => ({
    'Client Name': client.client_name || '',
    'Contact Person': client.contact_person || '',
    'Email': client.email || '',
    'Phone Number': client.contact_number || '',
    'Address': client.address || '',
    'Product/Service': client.product_service || '',
    'Shipping Type': client.shipping_type || '',
    'Pipeline Stage': client.pipeline_stages?.name || '',
    'Priority': client.priority || '',
    'Status': client.status || '',
    'Notes': client.notes || '',
    'Created Date': formatDate(client.created_at),
  }))
}

// Export clients to Excel
export const exportToExcel = (clients: ClientWithStage[], filename?: string) => {
  const data = transformClientData(clients)
  const worksheet = XLSX.utils.json_to_sheet(data)
  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Clients')

  // Generate filename with timestamp
  const timestamp = new Date().toISOString().split('T')[0]
  const file = filename || `clients-export-${timestamp}.xlsx`

  // Trigger download
  XLSX.writeFile(workbook, file)
}

// Export clients to CSV
export const exportToCSV = (clients: ClientWithStage[], filename?: string) => {
  const data = transformClientData(clients)
  const worksheet = XLSX.utils.json_to_sheet(data)

  // Generate filename with timestamp
  const timestamp = new Date().toISOString().split('T')[0]
  const file = filename || `clients-export-${timestamp}.csv`

  // Convert to CSV and trigger download
  XLSX.writeFile(XLSX.utils.book_new(), file, { bookType: 'csv' })
  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Clients')
  XLSX.writeFile(workbook, file, { bookType: 'csv' })
}
