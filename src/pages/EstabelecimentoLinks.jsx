import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { Save, CheckCircle, Instagram, Facebook, ExternalLink, Phone, Globe, MapPin, CalendarCheck } from 'lucide-react'

const LINK_FIELDS = [
  { key: 'instagramUrl',  label: 'Instagram',                   icon: Instagram,    placeholder: 'https://instagram.com/seulocal' },
  { key: 'facebookUrl',   label: 'Facebook',                    icon: Facebook,     placeholder: 'https://facebook.com/seulocal' },
  { key: 'websiteUrl',    label: 'Site próprio',                icon: Globe,        placeholder: 'https://www.seulocal.com.br' },
  { key: 'reservationUrl',label: 'Reservas / Reserva de Mesa',  icon: CalendarCheck,placeholder: 'https://booking.com/...' },
  { key: 'ifoodUrl',      label: 'iFood / Delivery',            icon: ExternalLink, placeholder: 'https://ifood.com.br/...' },
  { key: 'tripadvisorUrl',label: 'TripAdvisor',                 icon: ExternalLink, placeholder: 'https://tripadvisor.com.br/...' },
  { key: 'googleMapsUrl', label: 'Google Maps',                 icon: MapPin,       placeholder: 'https://maps.google.com/...' },
]

export default function EstabelecimentoLinks() {
  const { establishment, saveLinks } = useAuth()
  const [form, setForm] = useState({
    instagramUrl: '', facebookUrl: '', websiteUrl: '', reservationUrl: '',
    ifoodUrl: '', tripadvisorUrl: '', googleMapsUrl: '', whatsappMsg: '',
  })
  const [saved, setSaved] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (establishment) setForm((f) => ({ ...f, ...establishment }))
  }, [establishment])

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      await saveLinks(form)
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    } catch { /* silencioso */ } finally { setSaving(false) }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Links & Contatos</h1>
        <p className="text-gray-500 text-sm mt-1">Redes sociais, reservas e canais de contato</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="card p-6 space-y-4">
          <h2 className="font-semibold text-gray-900">Redes sociais & links externos</h2>
          {LINK_FIELDS.map(({ key, label, icon: Icon, placeholder }) => (
            <div key={key}>
              <label className="label flex items-center gap-1.5"><Icon size={14} className="text-gray-400" /> {label}</label>
              <div className="flex gap-2">
                <input className="input" value={form[key] || ''} onChange={(e) => set(key, e.target.value)} placeholder={placeholder} />
                {form[key] && (
                  <a href={form[key]} target="_blank" rel="noreferrer" className="btn-secondary shrink-0">
                    <ExternalLink size={14} />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="card p-6 space-y-4">
          <h2 className="font-semibold text-gray-900 flex items-center gap-2"><Phone size={18} /> WhatsApp</h2>
          <div>
            <label className="label">Mensagem padrão de boas-vindas</label>
            <textarea className="input resize-none" rows={2} value={form.whatsappMsg || ''}
              onChange={(e) => set('whatsappMsg', e.target.value)}
              placeholder="Ex: Olá! Vi seu perfil na Redesa e gostaria de mais informações..." />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button type="submit" disabled={saving} className="btn-primary">
            <Save size={16} /> {saving ? 'Salvando...' : 'Salvar links'}
          </button>
          {saved && <div className="flex items-center gap-2 text-green-600 text-sm"><CheckCircle size={16} /> Salvo!</div>}
        </div>
      </form>
    </div>
  )
}
