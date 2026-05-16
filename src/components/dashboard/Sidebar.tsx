'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { signOut } from 'next-auth/react'
import { Cpu, FolderOpen, Home, LogOut, Music2, Plus, Settings } from 'lucide-react'
import { cn } from '@/lib/utils'

interface Props {
  user?: { name?: string | null; email?: string | null }
}

export default function Sidebar({ user }: Props) {
  const pathname = usePathname()

  const navItems = [
    { href: '/dashboard', label: 'Übersicht', icon: Home },
    { href: '/dashboard/scenes', label: 'Alle Szenen', icon: Music2 },
    { href: '/dashboard/folders', label: 'Ordner', icon: FolderOpen },
    { href: '/dashboard/ai', label: 'KI Generator', icon: Cpu },
  ]

  return (
    <aside className="w-60 flex flex-col bg-gray-900 border-r border-gray-800 shrink-0">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-gray-800">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
            <Cpu size={16} className="text-white" />
          </div>
          <span className="text-lg font-bold text-white">X32 KI</span>
        </div>
      </div>

      {/* Quick Action */}
      <div className="px-3 pt-4">
        <Link
          href="/dashboard/ai"
          className="flex items-center gap-2 w-full bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium rounded-lg px-3 py-2 transition"
        >
          <Plus size={16} />
          Neue KI-Szene
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 pt-4 space-y-0.5">
        {navItems.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={cn(
              'flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition',
              pathname === href
                ? 'bg-gray-800 text-white'
                : 'text-gray-400 hover:text-white hover:bg-gray-800/60'
            )}
          >
            <Icon size={16} />
            {label}
          </Link>
        ))}
      </nav>

      {/* User */}
      <div className="px-3 pb-4 border-t border-gray-800 pt-3">
        <div className="px-3 py-2 rounded-lg bg-gray-800/50 mb-1">
          <p className="text-sm text-white font-medium truncate">{user?.name || 'Benutzer'}</p>
          <p className="text-xs text-gray-500 truncate">{user?.email}</p>
        </div>
        <button
          onClick={() => signOut({ callbackUrl: '/login' })}
          className="flex items-center gap-3 w-full px-3 py-2 rounded-lg text-sm text-gray-400 hover:text-white hover:bg-gray-800/60 transition"
        >
          <LogOut size={16} />
          Abmelden
        </button>
      </div>
    </aside>
  )
}
