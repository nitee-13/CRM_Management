'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import {
  LayoutDashboard,
  Users,
  Kanban,
  FileText,
  Bell,
  Settings,
  Building2,
} from 'lucide-react'

const navigation = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard },
  { name: 'Pipeline', href: '/pipeline', icon: Kanban },
  { name: 'Clients', href: '/clients', icon: Users },
  { name: 'Quotations', href: '/quotations', icon: FileText },
  { name: 'Follow-ups', href: '/follow-ups', icon: Bell },
]

export function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col">
      <div className="flex min-h-0 flex-1 flex-col bg-slate-900 border-r border-slate-800">
        {/* Logo */}
        <div className="flex h-16 shrink-0 items-center px-6 border-b border-slate-800">
          <Building2 className="h-8 w-8 text-blue-500" />
          <span className="ml-3 text-xl font-bold text-white">CRM</span>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 px-3 py-4">
          {navigation.map((item) => {
            const isActive = pathname === item.href || 
              (item.href !== '/' && pathname.startsWith(item.href))
            
            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  'group flex items-center px-3 py-2.5 text-sm font-medium rounded-lg transition-colors',
                  isActive
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                )}
              >
                <item.icon
                  className={cn(
                    'mr-3 h-5 w-5 shrink-0',
                    isActive ? 'text-white' : 'text-slate-400 group-hover:text-white'
                  )}
                />
                {item.name}
              </Link>
            )
          })}
        </nav>

        {/* Settings at bottom */}
        <div className="shrink-0 border-t border-slate-800 p-3">
          <Link
            href="/settings"
            className="group flex items-center px-3 py-2.5 text-sm font-medium text-slate-300 rounded-lg hover:bg-slate-800 hover:text-white transition-colors"
          >
            <Settings className="mr-3 h-5 w-5 text-slate-400 group-hover:text-white" />
            Settings
          </Link>
        </div>
      </div>
    </aside>
  )
}

