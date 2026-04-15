import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { ESTABLISHMENT_CATEGORIES } from '../data/professions'
import { Save, CheckCircle } from 'lucide-react'

const HOURS = Array.from({ length: 24 }, (_, i) => {
  const h = i.toString().padStart(2, '0')
  return `${h}:00`
})

const WEEK_DAYS = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo']

export default function EstabelecimentoPerfil() {
  const { establishment, saveEstablishment, user } = useAuth()
  const [form, setForm] = useState({
    name: '', description: '', address: '', city: '', state: 'SP',
    phone: '', whatsapp: '', email: '',
    category: user?.establishmentCategory || '',
    subcategory: '',
    openDays: [true, true, true, true, true, true, false],
    openTime: '08:00', closeTime: '22:00',
    features: '',
    googleMapsUrl: '',
  })
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (establishment && Object.keys(establishment).length) {
      setForm((f) => ({ ...f, ...establishment }))
    }
  }, [establishment])

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))
  const toggleDay = (i) => {
    const days = [...form.openDays]
    days[i] = !days[i]
    set('openDays', days)
  }

  const catData = ESTABLISHMENT_CATEGORIES[form.category]

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      await saveEstablishment(form)
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    } catch { /* silencioso */ }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Perfil do Estabelecimento</h1>
        <p className="text-gray-500 text-sm mt-1">Informações exibidas no guia Redesa</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic info */}
        <div className="card p-6 space-y-4">
          <h2 className="font-semibold text-gray-900">Informações básicas</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Nome do estabelecimento *</label>
              <input className="input" value={form.name} onChange={(e) => set('name', e.target.value)}
                placeholder="Ex: Restaurante Serra Verde" required />
            </div>
            <div>
              <label className="label">Categoria</label>
              <select className="input" value={form.category} onChange={(e) => { set('category', e.target.value); set('subcategory', '') }}>
                <option value="">Selecione...</option>
                {Object.entries(ESTABLISHMENT_CATEGORIES).map(([k, v]) => (
                  <option key={k} value={k}>{v.icon} {v.label}</option>
                ))}
              </select>
            </div>
            {catData && (
              <div>
                <label className="label">Tipo de estabelecimento</label>
                <select className="input" value={form.subcategory} onChange={(e) => set('subcategory', e.target.value)}>
                  <option value="">Selecione...</option>
                  {catData.types.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
            )}
            <div className="sm:col-span-2">
              <label className="label">Descrição</label>
              <textarea className="input resize-none" rows={3}
                value={form.description} onChange={(e) => set('description', e.target.value)}
                placeholder="Descreva seu estabelecimento, especialidades, diferenciais..." />
            </div>
            <div className="sm:col-span-2">
              <label className="label">Características / Recursos</label>
              <input className="input" value={form.features}
                onChange={(e) => set('features', e.target.value)}
                placeholder="Ex: Estacionamento, Aceita pets, Wi-Fi, Área infantil, Varanda..." />
              <p className="text-xs text-gray-400 mt-1">Separe por vírgula</p>
            </div>
          </div>
        </div>

        {/* Address */}
        <div className="card p-6 space-y-4">
          <h2 className="font-semibold text-gray-900">Localização</h2>
          <div className="grid sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="label">Endereço</label>
              <input className="input" value={form.address} onChange={(e) => set('address', e.target.value)}
                placeholder="Rua, número, bairro" />
            </div>
            <div>
              <label className="label">Cidade</label>
              <input className="input" value={form.city} onChange={(e) => set('city', e.target.value)}
                placeholder="Ex: Atibaia" />
            </div>
            <div>
              <label className="label">Estado</label>
              <input className="input" value={form.state} onChange={(e) => set('state', e.target.value)} placeholder="SP" />
            </div>
            <div className="sm:col-span-2">
              <label className="label">Link do Google Maps</label>
              <input className="input" value={form.googleMapsUrl} onChange={(e) => set('googleMapsUrl', e.target.value)}
                placeholder="https://maps.google.com/..." />
            </div>
          </div>
        </div>

        {/* Contact */}
        <div className="card p-6 space-y-4">
          <h2 className="font-semibold text-gray-900">Contato</h2>
          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="label">Telefone</label>
              <input className="input" value={form.phone} onChange={(e) => set('phone', e.target.value)}
                placeholder="(11) 3333-4444" />
            </div>
            <div>
              <label className="label">WhatsApp</label>
              <input className="input" value={form.whatsapp} onChange={(e) => set('whatsapp', e.target.value)}
                placeholder="(11) 99999-8888" />
            </div>
            <div>
              <label className="label">E-mail de contato</label>
              <input className="input" value={form.email} onChange={(e) => set('email', e.target.value)}
                placeholder="contato@seulocal.com.br" />
            </div>
          </div>
        </div>

        {/* Hours */}
        <div className="card p-6 space-y-4">
          <h2 className="font-semibold text-gray-900">Horário de funcionamento</h2>
          <div>
            <label className="label mb-2">Dias de funcionamento</label>
            <div className="flex flex-wrap gap-2">
              {WEEK_DAYS.map((d, i) => (
                <button key={d} type="button" onClick={() => toggleDay(i)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-colors ${
                    form.openDays[i]
                      ? 'bg-primary-600 text-white border-primary-600'
                      : 'bg-white text-gray-500 border-gray-300 hover:border-gray-400'
                  }`}>
                  {d}
                </button>
              ))}
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-4 max-w-xs">
            <div>
              <label className="label">Abre às</label>
              <select className="input" value={form.openTime} onChange={(e) => set('openTime', e.target.value)}>
                {HOURS.map((h) => <option key={h} value={h}>{h}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Fecha às</label>
              <select className="input" value={form.closeTime} onChange={(e) => set('closeTime', e.target.value)}>
                {HOURS.map((h) => <option key={h} value={h}>{h}</option>)}
              </select>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button type="submit" className="btn-primary">
            <Save size={16} /> Salvar alterações
          </button>
          {saved && (
            <div className="flex items-center gap-2 text-green-600 text-sm">
              <CheckCircle size={16} /> Salvo com sucesso!
            </div>
          )}
        </div>
      </form>
    </div>
  )
}
