import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  LayoutDashboard, Store, Image, UtensilsCrossed, Link2,
  BarChart2, Users, Music, LogOut, ChevronDown, ChevronRight, X, ShieldCheck,
} from 'lucide-react'
import { useState } from 'react'

const NAV = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  {
    label: 'Meu Estabelecimento',
    icon: Store,
    children: [
      { to: '/estabelecimento/perfil', label: 'Perfil & Informações' },
      { to: '/estabelecimento/midia', label: 'Fotos & Vídeos' },
      { to: '/estabelecimento/cardapio', label: 'Cardápio / Serviços' },
      { to: '/estabelecimento/links', label: 'Links & Contatos' },
    ],
  },
  { to: '/analytics', icon: BarChart2, label: 'Visitas & Analytics' },
  { to: '/admin', icon: ShieldCheck, label: 'Painel do Gestor' },
  {
    label: 'Profissionais',
    icon: Users,
    children: [
      { to: '/profissionais', label: 'Buscar Profissionais' },
      { to: '/profissionais/novo', label: 'Cadastrar Currículo' },
    ],
  },
  {
    label: 'Músicos & Artistas',
    icon: Music,
    children: [
      { to: '/musicos', label: 'Buscar Artistas' },
      { to: '/musicos/novo', label: 'Cadastrar Artista' },
    ],
  },
]

function NavGroup({ item, onClose }) {
  const [open, setOpen] = useState(true)
  return (
    <div>
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-gray-300 hover:bg-white/10 hover:text-white transition-colors text-sm font-medium"
      >
        <item.icon size={18} className="shrink-0 text-gray-400" />
        <span className="flex-1 text-left">{item.label}</span>
        {open ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
      </button>
      {open && (
        <div className="ml-7 mt-0.5 space-y-0.5 border-l border-white/10 pl-3">
          {item.children.map((c) => (
            <NavLink
              key={c.to}
              to={c.to}
              onClick={onClose}
              className={({ isActive }) =>
                `block px-2 py-2 rounded-md text-xs font-medium transition-colors ${
                  isActive
                    ? 'bg-primary-600 text-white'
                    : 'text-gray-400 hover:text-white hover:bg-white/10'
                }`
              }
            >
              {c.label}
            </NavLink>
          ))}
        </div>
      )}
    </div>
  )
}

export default function Sidebar({ mobile, onClose }) {
  const { user, establishment, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <aside className="flex flex-col h-full bg-gray-900 text-white w-64 shrink-0">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-4 border-b border-white/10">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-primary-600 flex items-center justify-center text-white font-bold text-sm">R</div>
          <div>
            <p className="text-sm font-bold leading-tight">Redesa</p>
            <p className="text-xs text-gray-400">Painel de Gestão</p>
          </div>
        </div>
        {mobile && (
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <X size={20} />
          </button>
        )}
      </div>

      {/* User info */}
      <div className="px-4 py-3 border-b border-white/10">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-full bg-primary-700 flex items-center justify-center text-white font-semibold text-sm uppercase">
            {(establishment?.name || user?.name || 'U')[0]}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium truncate">
              {establishment?.name || user?.name || 'Meu Estabelecimento'}
            </p>
            <p className="text-xs text-gray-400 truncate">
              {user?.email || user?.whatsapp}
            </p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto px-2 py-3 space-y-1">
        {NAV.map((item) =>
          item.children ? (
            <NavGroup key={item.label} item={item} onClose={onClose} />
          ) : (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-primary-600 text-white'
                    : 'text-gray-300 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <item.icon size={18} className="shrink-0" />
              {item.label}
            </NavLink>
          ),
        )}
      </nav>

      {/* Footer */}
      <div className="px-2 py-3 border-t border-white/10">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-400 hover:bg-white/10 hover:text-white transition-colors"
        >
          <LogOut size={18} />
          Sair
        </button>
      </div>
    </aside>
  )
}
