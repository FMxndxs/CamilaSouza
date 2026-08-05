'use client'

import Link from 'next/link'
import { Calendar, Clock, ShoppingBag, Image, MessageSquare, Zap } from 'lucide-react'

const quickLinks = [
  { href: '/admin/agenda', label: 'Agenda', icon: Calendar, color: 'bg-blue-100 text-blue-600' },
  { href: '/admin/disponibilidade', label: 'Disponibilidade', icon: Clock, color: 'bg-green-100 text-green-600' },
  { href: '/admin/servicos', label: 'Serviços', icon: ShoppingBag, color: 'bg-purple-100 text-purple-600' },
  { href: '/admin/antes-depois', label: 'Antes & Depois', icon: Image, color: 'bg-pink-100 text-pink-600' },
  { href: '/admin/depoimentos', label: 'Depoimentos', icon: MessageSquare, color: 'bg-yellow-100 text-yellow-600' },
  { href: '/admin/promocoes', label: 'Promoções', icon: Zap, color: 'bg-orange-100 text-orange-600' },
]

export default function AdminDashboard() {
  return (
    <div>
      <h1 className="text-3xl font-bold text-forest-800 mb-2">Dashboard</h1>
      <p className="text-sage-600 mb-8">Bem-vindo ao painel de administração</p>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {quickLinks.map(({ href, label, icon: Icon, color }) => (
          <Link
            key={href}
            href={href}
            className="group relative overflow-hidden bg-white rounded-xl border border-sage-200 p-6 hover:shadow-md transition-all hover:border-caramel-300"
          >
            <div className={`w-12 h-12 ${color} rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
              <Icon className="w-6 h-6" />
            </div>
            <h3 className="font-semibold text-forest-800 mb-1">{label}</h3>
            <p className="text-sm text-sage-600">Gerenciar {label.toLowerCase()}</p>
          </Link>
        ))}
      </div>

      <div className="mt-12 bg-blue-50 border border-blue-200 rounded-xl p-6">
        <h2 className="font-semibold text-blue-900 mb-2">Dica</h2>
        <p className="text-sm text-blue-800">Use o menu lateral para navegar entre as diferentes seções do painel administrativo.</p>
      </div>
    </div>
  )
}
