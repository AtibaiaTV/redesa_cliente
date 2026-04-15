import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { MUSIC_GENRES } from '../data/professions'
import { Plus, Search, Trash2, Edit2, Phone, Mail, Music, Instagram, Youtube } from 'lucide-react'
import * as api from '../services/backendApi'

function MusicCard({ artist, onEdit, onDelete }) {
  return (
    <div className="card p-4 hover:shadow-md transition-shadow">
      <div className="flex gap-3">
        <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-purple-100 to-pink-100 overflow-hidden shrink-0 flex items-center justify-center">
          {artist.photo ? <img src={artist.photo} alt={artist.name} className="w-full h-full object-cover"/> : <Music size={24} className="text-purple-300"/>}
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-gray-900 truncate">{artist.name}</p>
          <p className="text-xs text-purple-600 font-medium">{artist.genre}</p>
          {artist.type && <p className="text-xs text-gray-400">{artist.type}</p>}
        </div>
        <div className="flex flex-col gap-1">
          <button onClick={onEdit} className="p-1.5 rounded-md hover:bg-gray-100 text-gray-400 hover:text-gray-600"><Edit2 size={14}/></button>
          <button onClick={onDelete} className="p-1.5 rounded-md hover:bg-red-50 text-gray-400 hover:text-red-500"><Trash2 size={14}/></button>
        </div>
      </div>
      {artist.bio && <p className="text-xs text-gray-500 mt-2 line-clamp-2">{artist.bio}</p>}
      {artist.cachet && <p className="text-xs bg-green-50 text-green-700 border border-green-100 px-2 py-0.5 rounded-full mt-2 inline-block">Cachê: {artist.cachet}</p>}
      <div className="flex gap-3 mt-3 pt-3 border-t border-gray-100 flex-wrap">
        {artist.whatsapp && <a href={`https://wa.me/55${artist.whatsapp.replace(/\D/g,'')}`} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-xs text-green-600 hover:underline"><Phone size={12}/>WhatsApp</a>}
        {artist.instagram && <a href={`https://instagram.com/${artist.instagram.replace('@','')}`} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-xs text-pink-600 hover:underline"><Instagram size={12}/>Instagram</a>}
        {artist.youtube && <a href={artist.youtube} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-xs text-red-600 hover:underline"><Youtube size={12}/>YouTube</a>}
        {artist.email && <a href={`mailto:${artist.email}`} className="flex items-center gap-1 text-xs text-gray-500 hover:underline"><Mail size={12}/>E-mail</a>}
      </div>
    </div>
  )
}

export default function Musicos() {
  const navigate = useNavigate()
  const [musicians, setMusicians] = useState([])
  const [search, setSearch] = useState('')
  const [filterGenre, setFilterGenre] = useState('')

  const load = useCallback(() => {
    const params = {}
    if (filterGenre) params.genre = filterGenre
    if (search) params.q = search
    api.getMusicians(params).then(setMusicians).catch(() => {})
  }, [filterGenre, search])

  useEffect(() => { load() }, [load])

  const handleDelete = async (id, name) => {
    if (!confirm(`Remover ${name}?`)) return
    await api.deleteMusician(id)
    load()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Músicos & Artistas</h1>
          <p className="text-gray-500 text-sm mt-1">{musicians.length} artista(s) cadastrado(s)</p>
        </div>
        <button onClick={() => navigate('/musicos/novo')} className="btn-primary"><Plus size={16}/>Cadastrar artista</button>
      </div>

      <div className="card p-4">
        <div className="grid sm:grid-cols-2 gap-3">
          <div className="relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"/>
            <input className="input pl-8" placeholder="Buscar..." value={search} onChange={e => setSearch(e.target.value)}/>
          </div>
          <select className="input" value={filterGenre} onChange={e => setFilterGenre(e.target.value)}>
            <option value="">Todos os gêneros</option>
            {MUSIC_GENRES.map(g => <option key={g} value={g}>{g}</option>)}
          </select>
        </div>
      </div>

      {musicians.length === 0 ? (
        <div className="card p-12 text-center">
          <Music size={40} className="mx-auto text-gray-200 mb-3"/>
          <p className="text-gray-400 font-medium">Nenhum artista encontrado.</p>
          <button onClick={() => navigate('/musicos/novo')} className="btn-primary mt-4"><Plus size={16}/>Cadastrar primeiro artista</button>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {musicians.map(m => (
            <MusicCard key={m._id} artist={m}
              onEdit={() => navigate(`/musicos/${m._id}`)}
              onDelete={() => handleDelete(m._id, m.name)}/>
          ))}
        </div>
      )}
    </div>
  )
}
