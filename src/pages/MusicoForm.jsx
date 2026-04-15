import { useState, useEffect, useRef } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { MUSIC_GENRES, ARTIST_TYPES } from '../data/professions'
import { Save, ArrowLeft, Music } from 'lucide-react'
import * as api from '../services/backendApi'

export default function MusicoForm() {
  const { id } = useParams()
  const isEdit = !!id
  const navigate = useNavigate()
  const fileRef = useRef()

  const [form, setForm] = useState({
    name:'', genre:'', type:'', instruments:'', bio:'', city:'', state:'SP',
    whatsapp:'', phone:'', email:'', instagram:'', youtube:'', spotify:'', tiktok:'', cachet:'', photo:'',
  })
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  useEffect(() => {
    if (isEdit) {
      api.getMusicians().then(list => {
        const found = list.find(m => m._id === id)
        if (found) setForm(found)
      }).catch(() => {})
    }
  }, [id])

  const handlePhoto = e => {
    const file = e.target.files[0]; if (!file) return
    const reader = new FileReader()
    reader.onload = ev => set('photo', ev.target.result)
    reader.readAsDataURL(file)
  }

  const handleSubmit = async e => {
    e.preventDefault(); setError('')
    if (!form.name.trim()) return setError('Informe o nome do artista.')
    if (!form.genre) return setError('Selecione o gênero musical.')
    setSaving(true)
    try {
      if (isEdit) { await api.updateMusician(id, form) }
      else { await api.createMusician(form) }
      navigate('/musicos')
    } catch (err) { setError(err.message) } finally { setSaving(false) }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/musicos')} className="btn-secondary"><ArrowLeft size={16}/></button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{isEdit ? 'Editar Artista' : 'Cadastrar Músico / Artista'}</h1>
          <p className="text-gray-500 text-sm mt-1">Perfil de apresentação do artista</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="card p-6">
          <div className="flex gap-5 items-start">
            <div className="shrink-0">
              <div onClick={() => fileRef.current?.click()}
                className="w-20 h-20 rounded-2xl bg-gradient-to-br from-purple-100 to-pink-100 border-2 border-dashed border-purple-300 flex items-center justify-center cursor-pointer hover:border-purple-400 transition-colors overflow-hidden">
                {form.photo ? <img src={form.photo} alt="foto" className="w-full h-full object-cover"/> : <Music size={28} className="text-purple-300"/>}
              </div>
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handlePhoto}/>
              <p className="text-xs text-gray-400 text-center mt-1">Foto</p>
            </div>
            <div className="flex-1 grid sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2"><label className="label">Nome artístico / Nome da banda *</label><input className="input" value={form.name} onChange={e => set('name', e.target.value)} placeholder="Ex: João & a Banda do Morro" required/></div>
              <div><label className="label">Cidade</label><input className="input" value={form.city} onChange={e => set('city', e.target.value)} placeholder="Ex: Atibaia"/></div>
              <div><label className="label">Estado</label><input className="input" value={form.state} onChange={e => set('state', e.target.value)} placeholder="SP"/></div>
            </div>
          </div>
        </div>

        <div className="card p-6 space-y-4">
          <h2 className="font-semibold text-gray-900">Informações artísticas</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div><label className="label">Gênero musical *</label><select className="input" value={form.genre} onChange={e => set('genre', e.target.value)}><option value="">Selecione...</option>{MUSIC_GENRES.map(g => <option key={g} value={g}>{g}</option>)}</select></div>
            <div><label className="label">Tipo de artista</label><select className="input" value={form.type} onChange={e => set('type', e.target.value)}><option value="">Selecione...</option>{ARTIST_TYPES.map(t => <option key={t} value={t}>{t}</option>)}</select></div>
            <div><label className="label">Instrumentos</label><input className="input" value={form.instruments} onChange={e => set('instruments', e.target.value)} placeholder="Ex: Violão, voz, percussão..."/></div>
            <div><label className="label">Cachê</label><input className="input" value={form.cachet} onChange={e => set('cachet', e.target.value)} placeholder="Ex: R$ 800, A consultar..."/></div>
          </div>
          <div><label className="label">Bio / Apresentação</label><textarea className="input resize-none" rows={3} value={form.bio} onChange={e => set('bio', e.target.value)} placeholder="Descreva o artista, estilo, repertório..."/></div>
        </div>

        <div className="card p-6 space-y-4">
          <h2 className="font-semibold text-gray-900">Contato & Redes sociais</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div><label className="label">WhatsApp</label><input className="input" value={form.whatsapp} onChange={e => set('whatsapp', e.target.value)} placeholder="(11) 99999-8888"/></div>
            <div><label className="label">E-mail</label><input type="email" className="input" value={form.email} onChange={e => set('email', e.target.value)} placeholder="contato@artista.com"/></div>
            <div><label className="label">Instagram</label><input className="input" value={form.instagram} onChange={e => set('instagram', e.target.value)} placeholder="@nomeartista"/></div>
            <div><label className="label">YouTube</label><input className="input" value={form.youtube} onChange={e => set('youtube', e.target.value)} placeholder="https://youtube.com/@canal"/></div>
            <div><label className="label">Spotify</label><input className="input" value={form.spotify} onChange={e => set('spotify', e.target.value)} placeholder="https://open.spotify.com/artist/..."/></div>
            <div><label className="label">TikTok</label><input className="input" value={form.tiktok} onChange={e => set('tiktok', e.target.value)} placeholder="@nomeartista"/></div>
          </div>
        </div>

        {error && <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-2">{error}</div>}
        <div className="flex gap-3">
          <button type="submit" disabled={saving} className="btn-primary"><Save size={16}/>{saving ? 'Salvando...' : isEdit ? 'Salvar alterações' : 'Cadastrar artista'}</button>
          <button type="button" onClick={() => navigate('/musicos')} className="btn-secondary">Cancelar</button>
        </div>
      </form>
    </div>
  )
}
