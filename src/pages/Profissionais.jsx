import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { PROFESSIONAL_CATEGORIES } from '../data/professions'
import { Plus, Search, Trash2, Edit2, Phone, Mail, MapPin, Briefcase } from 'lucide-react'
import * as api from '../services/backendApi'

function ProfCard({ prof, onEdit, onDelete }) {
  return (
    <div className="card p-4 hover:shadow-md transition-shadow">
      <div className="flex gap-3">
        <div className="w-12 h-12 rounded-xl bg-gray-100 overflow-hidden shrink-0 flex items-center justify-center">
          {prof.photo ? <img src={prof.photo} alt={prof.name} className="w-full h-full object-cover" />
            : <span className="text-xl font-bold text-gray-300">{prof.name[0]?.toUpperCase()}</span>}
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-gray-900 truncate">{prof.name}</p>
          <p className="text-xs text-primary-600 font-medium truncate">{prof.role}</p>
          {prof.city && <p className="text-xs text-gray-400 flex items-center gap-1 mt-0.5"><MapPin size={11} />{prof.city}</p>}
        </div>
        <div className="flex flex-col gap-1">
          <button onClick={onEdit} className="p-1.5 rounded-md hover:bg-gray-100 text-gray-400 hover:text-gray-600"><Edit2 size={14} /></button>
          <button onClick={onDelete} className="p-1.5 rounded-md hover:bg-red-50 text-gray-400 hover:text-red-500"><Trash2 size={14} /></button>
        </div>
      </div>
      {prof.bio && <p className="text-xs text-gray-500 mt-2 line-clamp-2">{prof.bio}</p>}
      <div className="flex gap-2 mt-3 flex-wrap">
        {prof.experience && <span className="text-xs bg-blue-50 text-blue-700 border border-blue-100 px-2 py-0.5 rounded-full">{prof.experience}</span>}
        {prof.availability && (
          <span className={`text-xs px-2 py-0.5 rounded-full border ${prof.availability === 'Disponível' ? 'bg-green-50 text-green-700 border-green-100' : 'bg-yellow-50 text-yellow-700 border-yellow-100'}`}>
            {prof.availability}
          </span>
        )}
      </div>
      <div className="flex gap-2 mt-3 pt-3 border-t border-gray-100">
        {prof.whatsapp && <a href={`https://wa.me/55${prof.whatsapp.replace(/\D/g,'')}`} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-xs text-green-600 hover:underline"><Phone size={12}/>WhatsApp</a>}
        {prof.email && <a href={`mailto:${prof.email}`} className="flex items-center gap-1 text-xs text-gray-500 hover:underline"><Mail size={12}/>E-mail</a>}
      </div>
    </div>
  )
}

export default function Profissionais() {
  const navigate = useNavigate()
  const [professionals, setProfessionals] = useState([])
  const [search, setSearch] = useState('')
  const [filterCat, setFilterCat] = useState('')
  const [filterRole, setFilterRole] = useState('')

  const load = useCallback(() => {
    const params = {}
    if (filterCat) params.category = filterCat
    if (filterRole) params.role = filterRole
    if (search) params.q = search
    api.getProfessionals(params).then(setProfessionals).catch(() => {})
  }, [filterCat, filterRole, search])

  useEffect(() => { load() }, [load])

  const catOptions = Object.entries(PROFESSIONAL_CATEGORIES).map(([k, v]) => ({ k, label: v.label }))
  const roleOptions = filterCat ? Object.values(PROFESSIONAL_CATEGORIES[filterCat]?.subcategories || {}).flatMap(s => s.roles) : []

  const handleDelete = async (id, name) => {
    if (!confirm(`Remover ${name}?`)) return
    await api.deleteProfessional(id)
    load()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Profissionais</h1>
          <p className="text-gray-500 text-sm mt-1">{professionals.length} profissional(is) cadastrado(s)</p>
        </div>
        <button onClick={() => navigate('/profissionais/novo')} className="btn-primary"><Plus size={16}/>Cadastrar currículo</button>
      </div>

      <div className="card p-4">
        <div className="grid sm:grid-cols-3 gap-3">
          <div className="relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"/>
            <input className="input pl-8" placeholder="Buscar..." value={search} onChange={e => setSearch(e.target.value)}/>
          </div>
          <select className="input" value={filterCat} onChange={e => { setFilterCat(e.target.value); setFilterRole('') }}>
            <option value="">Todas as categorias</option>
            {catOptions.map(({k, label}) => <option key={k} value={k}>{label}</option>)}
          </select>
          <select className="input" value={filterRole} onChange={e => setFilterRole(e.target.value)} disabled={!filterCat}>
            <option value="">Todos os cargos</option>
            {roleOptions.map(r => <option key={r} value={r}>{r}</option>)}
          </select>
        </div>
      </div>

      {professionals.length === 0 ? (
        <div className="card p-12 text-center">
          <Briefcase size={40} className="mx-auto text-gray-200 mb-3"/>
          <p className="text-gray-400 font-medium">Nenhum profissional encontrado.</p>
          <button onClick={() => navigate('/profissionais/novo')} className="btn-primary mt-4"><Plus size={16}/>Cadastrar primeiro profissional</button>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {professionals.map(p => (
            <ProfCard key={p._id} prof={p}
              onEdit={() => navigate(`/profissionais/${p._id}`)}
              onDelete={() => handleDelete(p._id, p.name)} />
          ))}
        </div>
      )}
    </div>
  )
}
