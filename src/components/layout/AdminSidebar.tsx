'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  LayoutGrid, Home, LogOut, Settings, Menu, X, Calendar, Clock,
  ShoppingBag, Image, MessageSquare, Zap
} from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'

const navItems = [
  { href: '/admin',               label: 'Dashboard',         icon: LayoutGrid,     exact: true },
  { href: '/admin/agenda',        label: 'Agenda',            icon: Calendar },
  { href: '/admin/disponibilidade', label: 'Disponibilidade', icon: Clock },
  { href: '/admin/servicos',      label: 'Serviços',          icon: ShoppingBag },
  { href: '/admin/antes-depois',  label: 'Antes & Depois',    icon: Image },
  { href: '/admin/depoimentos',   label: 'Depoimentos',       icon: MessageSquare },
  { href: '/admin/promocoes',     label: 'Promoções',         icon: Zap },
  { href: '/admin/ajustes',       label: 'Ajustes',           icon: Settings },
]

function SidebarContent({
  onLinkClick,
  showClose,
  onClose,
}: {
  onLinkClick?: () => void
  showClose?: boolean
  onClose?: () => void
}) {
  const pathname = usePathname()
  const router = useRouter()
  const { signOut } = useAuth()

  async function handleLogout() {
    await signOut()
    router.replace('/admin/login')
  }

  return (
    <>
      {/* Cabeçalho */}
      <div className="p-4 border-b border-sage-200 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-caramel-500 rounded-lg flex items-center justify-center">
            <Settings className="w-4 h-4 text-white" />
          </div>
          <span className="font-semibold text-forest-800 text-sm">Admin</span>
        </div>
        {showClose && (
          <button
            onClick={onClose}
            aria-label="Fechar menu"
            className="p-1.5 text-sage-600 hover:text-forest-800 transition-colors rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Navegação */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {navItems.map(({ href, label, icon: Icon, exact }) => {
          const active = exact ? pathname === href : pathname.startsWith(href)
          return (
            <Link
              key={href}
              href={href}
              onClick={onLinkClick}
              aria-current={active ? 'page' : undefined}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                active
                  ? 'bg-caramel-100 text-caramel-700'
                  : 'text-sage-600 hover:text-forest-800 hover:bg-sand-200'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {label}
            </Link>
          )
        })}
      </nav>

      {/* Rodapé */}
      <div className="p-3 border-t border-sage-200 space-y-1 shrink-0">
        <Link
          href="/"
          aria-label="Ver site público"
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-sage-600 hover:text-forest-800 hover:bg-sand-200 transition-colors"
        >
          <Home className="w-4 h-4 shrink-0" />
          Ver site
        </Link>
        <button
          onClick={handleLogout}
          aria-label="Sair"
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-sage-600 hover:text-red-600 hover:bg-red-50 transition-colors"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          Sair
        </button>
      </div>
    </>
  )
}

export function AdminSidebar() {
  const [isOpen, setIsOpen] = useState(false)
  const pathname = usePathname()

  useEffect(() => {
    // Close drawer when navigation occurs
    const handleNavigation = () => setIsOpen(false)
    handleNavigation()
  }, [pathname])

  return (
    <>
      {/* Sidebar fixa no desktop */}
      <aside className="hidden md:flex w-64 bg-cream-50 border-r border-sage-200 flex-col min-h-screen shrink-0">
        <SidebarContent />
      </aside>

      {/* Botão hambúrguer no mobile */}
      <button
        onClick={() => setIsOpen(true)}
        aria-label="Abrir menu"
        className="fixed top-4 left-4 z-40 flex md:hidden items-center justify-center w-9 h-9 bg-cream-50 border border-sage-200 rounded-lg text-sage-600 hover:text-forest-800 shadow-sm transition-colors"
      >
        <Menu className="w-5 h-5" />
      </button>

      {/* Drawer mobile */}
      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-40 bg-black/20 md:hidden"
            onClick={() => setIsOpen(false)}
            aria-hidden="true"
          />
          <aside
            className="fixed inset-y-0 left-0 z-50 w-64 bg-cream-50 border-r border-sage-200 flex flex-col md:hidden"
            aria-label="Menu de navegação"
          >
            <SidebarContent
              showClose
              onClose={() => setIsOpen(false)}
              onLinkClick={() => setIsOpen(false)}
            />
          </aside>
        </>
      )}
    </>
  )
}
