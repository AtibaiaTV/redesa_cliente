import { useState, useEffect, useRef } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { PROFESSIONAL_CATEGORIES } from '../data/professions'
import { Save, ArrowLeft, User } from 'lucide-react'
import * as api from '../services/backendApi'

export default function ProfissionalForm() {
  const { id } = useParams()
  const isEdit = !!id
  const navigate = useNavigate()
  const fileRef = useRef()

  const [form, setForm] = useState({
    name:'', category:'', subcategory:'', role:'', bio:'', experience:'', skills:'',
    availability:'Disponível', city:'', state:'SP', phone:'', whatsapp:'', email:'',
    instagram:'', linkedin:'', photo:'',
  })
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  useEffect(() => {
    if (isEdit) {
      api.getProfessionals().then(list => {
        const found = list.find(p => p._id === id)
        if (found) setForm(found)
      }).catch(() => {})
    }
  }, [id])

  const catData = PROFESSIONAL_CATEGORIES[form.category]
  const subcatData = catData?.subcategories[form.subcategory]

  const handlePhoto = (e) => {
    const file = e.target.files[0]; if (!file) return
    const reader = new FileReader()
    reader.onload = ev => set('photo', ev.target.result)
    reader.readAsDataURL(file)
  }

  const handleSubmit = async (e) => {
    e.preventDefault(); setError('')
    if (!form.name.trim()) return setError('Informe o nome.')
    if (!form.category) return setError('Selecione a categoria.')
    if (!form.role) return setError('Selecione o cargo/função.')
    setSaving(true)
    try {
      if (isEdit) { await api.updateProfessional(id, form) }
      else { await api.createProfessional(form) }
      navigate('/profissionais')
    } catch (err) { setError(err.message) } finally { setSaving(false) }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/profissionais')} className="btn-secondary"><ArrowLeft size={16}/></button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{isEdit ? 'Editar Profissional' : 'Cadastrar Currículo'}</h1>
          <p className="text-gray-500 text-sm mt-1">Preencha os dados do profissional</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="card p-6">
          <div className="flex gap-5 items-start">
            <div className="shrink-0">
              <div onClick={() => fileRef.current?.click()}
                className="w-20 h-20 rounded-2xl bg-gray-100 border-2 border-dashed border-gray-300 flex items-center justify-center cursor-pointer hover:border-primary-400 hover:bg-primary-50 transition-colors overflow-hidden">
                {form.photo ? <img src={form.photo} alt="foto" className="w-full h-full object-cover"/> : <div className="text-center"><User size={24} className="mx-auto text-gray-300"/><p className="text-xs text-gray-400 mt-1">Foto</p></div>}
              </div>
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handlePhoto}/>
            </div>
            <div className="flex-1 grid sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="label">Nome completo *</label>
                <input className="input" value={form.name} onChange={e => set('name', e.target.value)} placeholder="Ex: Maria da Silva" required/>
              </div>
              <div><label className="label">Cidade</label><input className="input" value={form.city} onChange={e => set('city', e.target.value)} placeholder="Ex: Atibaia"/></div>
              <div><label className="label">Estado</label><input className="input" value={form.state} onChange={e => set('state', e.target.value)} placeholder="SP"/></div>
            </div>
          </div>
        </div>

        <div className="card p-6 space-y-4">
          <h2 className="font-semibold text-gray-900">Área de atuação</h2>
          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="label">Setor *</label>
              <select className="input" value={form.category} onChange={e => { set('category', e.target.value); set('subcategory',''); set('role','') }}>
                <option value="">Selecione...</option>
                {Object.entries(PROFESSIONAL_CATEGORIES).map(([k,v]) => <option key={k} value={k}>{v.icon} {v.label}</option>)}
              </select>
            </div>
            {catData && (
              <div>
                <label className="label">Departamento</label>
                <select className="input" value={form.subcategory} onChange={e => { set('subcategory', e.target.value); set('role','') }}>
                  <option value="">Selecione...</option>
                  {Object.entries(catData.subcategories).map(([k,s]) => <option key={k} value={k}>{s.label}</option>)}
                </select>
              </div>
            )}
            {subcatData && (
              <div>
                <label className="label">Cargo / Função *</label>
                <select className="input" value={form.role} onChange={e => set('role', e.target.value)}>
                  <option value="">Selecione...</option>
                  {subcatData.roles.map(r => <option key={r} value={r}>{r}</option>)}
                </select>
              </div>
            )}
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Experiência</label>
              <select className="input" value={form.experience} onChange={e => set('experience', e.target.value)}>
                <option value="">Selecione...</option>
                {['Menos de 1 ano','1-2 anos','3-5 anos','5-10 anos','Mais de 10 anos'].map(o => <option key={o} value={o}>{o}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Disponibilidade</label>
              <select className="input" value={form.availability} onChange={e => set('availability', e.target.value)}>
                <option>Disponível</option><option>Aberto a propostas</option><option>Indisponível</option>
              </select>
            </div>
          </div>
          <div><label className="label">Habilidades</label><input className="input" value={form.skills} onChange={e => set('skills', e.target.value)} placeholder="Ex: Cozinha italiana, gestão de equipe..."/></div>
          <div><label className="label">Resumo / Apresentação</label><textarea className="input resize-none" rows={3} value={form.bio} onChange={e => set('bio', e.target.value)} placeholder="Breve apresentação profissional..."/></div>
        </div>

        <div className="card p-6 space-y-4">
          <h2 className="font-semibold text-gray-900">Contato</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div><label className="label">WhatsApp</label><input className="input" value={form.whatsapp} onChange={e => set('whatsapp', e.target.value)} placeholder="(11) 99999-8888"/></div>
            <div><label className="label">E-mail</label><input type="email" className="input" value={form.email} onChange={e => set('email', e.target.value)} placeholder="profissional@email.com"/></div>
            <div><label className="label">Instagram</label><input className="input" value={form.instagram} onChange={e => set('instagram', e.target.value)} placeholder="@seuinstagram"/></div>
            <div><label className="label">LinkedIn</label><input className="input" value={form.linkedin} onChange={e => set('linkedin', e.target.value)} placeholder="linkedin.com/in/..."/></div>
          </div>
        </div>

        {error && <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-2">{error}</div>}
        <div className="flex gap-3">
          <button type="submit" disabled={saving} className="btn-primary"><Save size={16}/>{saving ? 'Salvando...' : isEdit ? 'Salvar alterações' : 'Cadastrar profissional'}</button>
          <button type="button" onClick={() => navigate('/profissionais')} className="btn-secondary">Cancelar</button>
        </div>
      </form>
    </div>
  )
}
