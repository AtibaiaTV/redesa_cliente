import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import { Eye, Image, CheckCircle, ArrowRight, Users, Music, Send, Clock, XCircle, Globe } from 'lucide-react'
import { ESTABLISHMENT_CATEGORIES } from '../data/professions'
import * as api from '../services/backendApi'

const SUBMISSION_STATUS = {
  pending:   { icon: Clock,       color: 'bg-yellow-50 border-yellow-400 text-yellow-800', label: 'Aguardando aprovação do gestor' },
  approved:  { icon: CheckCircle, color: 'bg-green-50 border-green-400 text-green-800',   label: 'Aprovado! Em breve será publicado.' },
  rejected:  { icon: XCircle,     color: 'bg-red-50 border-red-400 text-red-800',         label: 'Rejeitado – veja a mensagem do gestor.' },
  published: { icon: Globe,       color: 'bg-blue-50 border-blue-500 text-blue-800',      label: 'Publicado no Guia Redesa! ✓' },
}

function StatCard({ icon: Icon, label, value, color, sub }) {
  return (
    <div className="card p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-gray-500 font-medium">{label}</p>
          <p className="text-3xl font-bold text-gray-900 mt-1">{value}</p>
          {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
        </div>
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}>
          <Icon size={20} />
        </div>
      </div>
    </div>
  )
}

function MiniChart({ visits }) {
  if (!visits.length) return null
  const last7 = visits.slice(-7)
  const max = Math.max(...last7.map((d) => d.visits), 1)
  return (
    <div className="flex items-end gap-1 h-12">
      {last7.map((d, i) => (
        <div key={i} className="flex-1">
          <div className="w-full rounded-t bg-primary-500 opacity-80"
            style={{ height: `${(d.visits / max) * 100}%` }} title={`${d.visits} visitas`} />
        </div>
      ))}
    </div>
  )
}

export default function Dashboard() {
  const { user, establishment } = useAuth()
  const navigate = useNavigate()
  const [visits, setVisits] = useState([])
  const [profCount, setProfCount] = useState(0)
  const [musicCount, setMusicCount] = useState(0)
  const [submission, setSubmission] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    api.getVisits().then(setVisits).catch(() => {})
    api.getProfessionals().then((d) => setProfCount(d.length)).catch(() => {})
    api.getMusicians().then((d) => setMusicCount(d.length)).catch(() => {})
    api.getMySubmission().then(setSubmission).catch(() => {})
  }, [])

  const handleSubmitApproval = async () => {
    setSubmitting(true)
    try {
      const sub = await api.submitForApproval(user?.establishmentCategory || 'gastronomia')
      setSubmission(sub)
    } catch { /* silencioso */ } finally { setSubmitting(false) }
  }

  const totalVisits = visits.reduce((s, d) => s + d.visits, 0)
  const thisMonth  = visits.slice(-30).reduce((s, d) => s + d.visits, 0)
  const photos = establishment?.photos?.length || 0
  const videos = establishment?.videos?.length || 0
  const menuItems = (establishment?.menu?.categories || []).reduce((s, c) => s + (c.items?.length || 0), 0)
  const catLabel = ESTABLISHMENT_CATEGORIES[user?.establishmentCategory]?.label || 'Estabelecimento'

  const checks = [!!establishment?.name, !!establishment?.description, !!establishment?.address, photos > 0, !!(establishment?.instagramUrl || establishment?.facebookUrl)]
  const completion = Math.round((checks.filter(Boolean).length / checks.length) * 100)

  const quickActions = [
    { label: 'Editar Perfil', desc: 'Nome, descrição, endereço', to: '/estabelecimento/perfil', },
    { label: 'Adicionar Fotos', desc: `${photos} foto(s) · ${videos} vídeo(s)`, to: '/estabelecimento/midia' },
    { label: 'Cardápio / Serviços', desc: `${menuItems} item(s)`, to: '/estabelecimento/cardapio' },
    { label: 'Links & Redes Sociais', desc: 'Instagram, reservas...', to: '/estabelecimento/links' },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Olá, {establishment?.name || user?.name || 'bem-vindo(a)'}! 👋</h1>
        <p className="text-gray-500 text-sm mt-1">{catLabel} · Confira o resumo do seu painel</p>
      </div>

      {/* Submission status */}
      {submission && (() => {
        const cfg = SUBMISSION_STATUS[submission.status]
        const Icon = cfg?.icon || Clock
        return (
          <div className={`card p-4 border-l-4 flex items-center justify-between gap-4 ${cfg?.color}`}>
            <div className="flex items-center gap-3">
              <Icon size={20} />
              <div>
                <p className="font-semibold text-sm">{cfg?.label}</p>
                {submission.adminNotes && <p className="text-xs mt-0.5 opacity-80">Gestor: "{submission.adminNotes}"</p>}
              </div>
            </div>
            {submission.status !== 'published' && (
              <button onClick={handleSubmitApproval} disabled={submitting} className="btn-secondary shrink-0 text-xs">
                <Send size={13} /> Reenviar
              </button>
            )}
          </div>
        )
      })()}

      {/* Submit CTA */}
      {!submission && establishment?.name && (
        <div className="card p-4 border-l-4 border-primary-500 bg-primary-50 flex items-center justify-between gap-4">
          <div>
            <p className="font-semibold text-primary-800 text-sm">Pronto para publicar no guia?</p>
            <p className="text-xs text-primary-700 mt-0.5">Envie seu perfil para revisão e publicação na Redesa.</p>
          </div>
          <button onClick={handleSubmitApproval} disabled={submitting} className="btn-primary shrink-0">
            <Send size={15} /> {submitting ? 'Enviando...' : 'Enviar para aprovação'}
          </button>
        </div>
      )}

      {/* Completion */}
      {completion < 100 && (
        <div className="card p-4 border-l-4 border-primary-500 bg-primary-50 flex items-center justify-between gap-4">
          <div className="flex-1">
            <p className="font-semibold text-primary-800 text-sm">Perfil {completion}% completo</p>
            <div className="mt-2 h-2 bg-primary-200 rounded-full overflow-hidden">
              <div className="h-full bg-primary-500 rounded-full" style={{ width: `${completion}%` }} />
            </div>
          </div>
          <button onClick={() => navigate('/estabelecimento/perfil')} className="btn-primary shrink-0 text-xs">Completar</button>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Eye} label="Visitas (30 dias)" value={thisMonth.toLocaleString('pt-BR')}
          sub={`${totalVisits.toLocaleString('pt-BR')} no total`} color="bg-primary-50 text-primary-600" />
        <StatCard icon={Image} label="Mídias" value={photos + videos}
          sub={`${photos} fotos · ${videos} vídeos`} color="bg-purple-50 text-purple-600" />
        <StatCard icon={Users} label="Profissionais" value={profCount} sub="na plataforma" color="bg-blue-50 text-blue-600" />
        <StatCard icon={Music} label="Músicos/Artistas" value={musicCount} sub="cadastrados" color="bg-green-50 text-green-600" />
      </div>

      {/* Chart + quick actions */}
      <div className="grid md:grid-cols-5 gap-4">
        <div className="card p-5 md:col-span-3">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-semibold text-gray-900">Visitas últimos 7 dias</h3>
              <p className="text-xs text-gray-400">Cliques no seu estabelecimento</p>
            </div>
            <button onClick={() => navigate('/analytics')} className="text-xs text-primary-600 hover:underline flex items-center gap-1">
              Ver completo <ArrowRight size={12} />
            </button>
          </div>
          <MiniChart visits={visits} />
          <div className="flex justify-between text-xs text-gray-400 mt-2">
            {visits.slice(-7).map((d, i) => (
              <span key={i}>{new Date(d.date).toLocaleDateString('pt-BR', { weekday: 'short' })}</span>
            ))}
          </div>
        </div>

        <div className="card p-5 md:col-span-2">
          <h3 className="font-semibold text-gray-900 mb-4">Ações rápidas</h3>
          <div className="space-y-2">
            {quickActions.map((a) => (
              <button key={a.to} onClick={() => navigate(a.to)}
                className="w-full flex items-center justify-between p-3 rounded-lg border border-gray-100 hover:border-gray-200 hover:bg-gray-50 transition-colors text-left">
                <div>
                  <p className="text-sm font-medium text-gray-800">{a.label}</p>
                  <p className="text-xs text-gray-400">{a.desc}</p>
                </div>
                <ArrowRight size={14} className="text-gray-400 shrink-0" />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Checklist */}
      <div className="card p-5">
        <h3 className="font-semibold text-gray-900 mb-4">Checklist do perfil</h3>
        <div className="grid sm:grid-cols-2 gap-2">
          {[
            { label: 'Nome do estabelecimento', done: !!establishment?.name },
            { label: 'Descrição', done: !!establishment?.description },
            { label: 'Endereço', done: !!establishment?.address },
            { label: 'Pelo menos 1 foto', done: photos > 0 },
            { label: 'Redes sociais', done: !!(establishment?.instagramUrl || establishment?.facebookUrl) },
          ].map((item) => (
            <div key={item.label} className={`flex items-center gap-3 p-3 rounded-lg ${item.done ? 'bg-green-50' : 'bg-gray-50'}`}>
              <CheckCircle size={16} className={item.done ? 'text-green-500' : 'text-gray-300'} />
              <span className={`text-sm ${item.done ? 'text-green-700' : 'text-gray-500'}`}>{item.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
