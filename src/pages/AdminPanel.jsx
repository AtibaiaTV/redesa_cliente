import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { apiLogin, getCities, uploadPhotos, publishGastronomy, publishAccommodation, publishService } from '../services/api'
import { getAllSubmissions, updateSubmissionStatus as apiUpdateStatus, adminLogin as backendAdminLogin } from '../services/backendApi'
import {
  Lock, LogOut, CheckCircle, XCircle, Clock, Send, Eye, X,
  MapPin, Phone, Mail, Instagram, Globe, Image, AlertCircle,
} from 'lucide-react'

const STATUS_CONFIG = {
  pending:   { label: 'Aguardando',  color: 'bg-yellow-100 text-yellow-800 border-yellow-200' },
  approved:  { label: 'Aprovado',    color: 'bg-green-100 text-green-700 border-green-200' },
  rejected:  { label: 'Rejeitado',   color: 'bg-red-100 text-red-700 border-red-200' },
  published: { label: 'Publicado ✓', color: 'bg-blue-100 text-blue-700 border-blue-200' },
}

const CAT_LABEL = { gastronomia: 'Gastronomia 🍽️', hospedagem: 'Hospedagem 🏨', servicos: 'Serviços 🛎️' }

function StatusBadge({ status }) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.pending
  return (
    <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${cfg.color}`}>
      {cfg.label}
    </span>
  )
}

function ReviewModal({ submission, cities, adminToken, onClose, onStatusChange }) {
  const [notes, setNotes] = useState(submission.adminNotes || '')
  const [publishing, setPublishing] = useState(false)
  const [publishError, setPublishError] = useState('')
  const [publishSuccess, setPublishSuccess] = useState(false)

  const est = submission.establishment || {}
  const media = submission.media || { photos: [], videos: [] }

  const cityId = cities.find(
    (c) => c.name?.toLowerCase() === est.city?.toLowerCase() ||
           c.slug === est.city?.toLowerCase().replace(/\s+/g, '-')
  )?._id || null

  const handlePublish = async () => {
    if (!cityId) {
      setPublishError(`Cidade "${est.city}" não encontrada na API. Verifique o nome da cidade no perfil do estabelecimento.`)
      return
    }
    setPublishing(true)
    setPublishError('')
    try {
      // Upload new photos (base64 only)
      const base64Photos = (media.photos || []).filter((p) => p.url?.startsWith('data:'))
      let uploadedUrls = []
      if (base64Photos.length > 0) {
        uploadedUrls = await uploadPhotos(base64Photos, adminToken)
      }

      // Publish to correct endpoint
      let result
      const cat = submission.category
      if (cat === 'gastronomia') {
        result = await publishGastronomy(est, media, uploadedUrls, cityId, adminToken)
      } else if (cat === 'hospedagem') {
        result = await publishAccommodation(est, media, uploadedUrls, cityId, adminToken)
      } else {
        result = await publishService(est, media, uploadedUrls, cityId, adminToken)
      }

      const publishedId = result?.data?._id || result?.data?.id || 'publicado'
      onStatusChange(submission.id, 'published', notes, publishedId)
      setPublishSuccess(true)
    } catch (err) {
      setPublishError(err.message || 'Erro ao publicar. Tente novamente.')
    } finally {
      setPublishing(false)
    }
  }

  const handleReject = () => {
    if (!notes.trim()) {
      setPublishError('Informe o motivo da rejeição para o estabelecimento.')
      return
    }
    onStatusChange(submission.id, 'rejected', notes)
    onClose()
  }

  if (publishSuccess) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-sm w-full text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto">
            <CheckCircle size={36} className="text-green-500" />
          </div>
          <h3 className="text-xl font-bold text-gray-900">Publicado com sucesso!</h3>
          <p className="text-gray-500 text-sm">
            <strong>{est.name}</strong> foi publicado no guia Redesa.
          </p>
          <button onClick={onClose} className="btn-primary w-full">Fechar</button>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl my-4">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b">
          <div>
            <h3 className="font-bold text-gray-900 text-lg">{est.name}</h3>
            <div className="flex items-center gap-2 mt-1">
              <StatusBadge status={submission.status} />
              <span className="text-xs text-gray-400">{CAT_LABEL[submission.category]}</span>
              <span className="text-xs text-gray-400">
                Enviado {new Date(submission.submittedAt).toLocaleDateString('pt-BR')}
              </span>
            </div>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X size={22} />
          </button>
        </div>

        <div className="p-5 space-y-4 max-h-[70vh] overflow-y-auto">
          {/* City match warning */}
          {!cityId && est.city && (
            <div className="flex items-center gap-2 text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
              <AlertCircle size={15} />
              Cidade <strong>"{est.city}"</strong> não encontrada. Peça ao estabelecimento corrigir o nome da cidade.
            </div>
          )}

          {/* Info grid */}
          <div className="grid sm:grid-cols-2 gap-3">
            {est.description && (
              <div className="sm:col-span-2 p-3 bg-gray-50 rounded-lg">
                <p className="text-xs text-gray-400 mb-1">Descrição</p>
                <p className="text-sm text-gray-700">{est.description}</p>
              </div>
            )}
            {[
              { icon: MapPin, label: 'Endereço', value: [est.address, est.city, est.state].filter(Boolean).join(', ') },
              { icon: Phone, label: 'Contato', value: est.phone || est.whatsapp },
              { icon: Mail, label: 'E-mail', value: est.email },
              { icon: Globe, label: 'Site', value: est.websiteUrl },
              { icon: Instagram, label: 'Instagram', value: est.instagramUrl },
              { icon: Globe, label: 'Reservas', value: est.reservationUrl },
            ].filter((f) => f.value).map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-start gap-2 p-2 rounded-lg border border-gray-100">
                <Icon size={14} className="text-gray-400 mt-0.5 shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs text-gray-400">{label}</p>
                  <p className="text-xs text-gray-700 truncate">{value}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Photos */}
          {media.photos?.length > 0 && (
            <div>
              <p className="text-xs text-gray-400 mb-2 flex items-center gap-1">
                <Image size={12} /> {media.photos.length} foto(s)
              </p>
              <div className="flex gap-2 overflow-x-auto pb-1">
                {media.photos.slice(0, 6).map((p, i) => (
                  <img key={i} src={p.url} alt="" className="w-20 h-20 rounded-lg object-cover shrink-0 border border-gray-200" />
                ))}
              </div>
            </div>
          )}

          {/* Admin notes */}
          <div>
            <label className="label">
              {submission.status === 'pending' ? 'Mensagem para o estabelecimento (obrigatória ao rejeitar)' : 'Anotações do admin'}
            </label>
            <textarea
              className="input resize-none"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ex: Faltam fotos de qualidade. Por favor adicione pelo menos 3 fotos do ambiente."
              disabled={submission.status === 'published'}
            />
          </div>

          {publishError && (
            <div className="flex items-start gap-2 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              <AlertCircle size={15} className="shrink-0 mt-0.5" /> {publishError}
            </div>
          )}
        </div>

        {/* Actions */}
        {submission.status !== 'published' && (
          <div className="p-5 border-t flex gap-3 flex-wrap">
            <button
              onClick={handlePublish}
              disabled={publishing || !cityId}
              className="btn-primary flex-1"
            >
              <Send size={16} />
              {publishing ? 'Publicando...' : 'Aprovar e Publicar no Backoffice'}
            </button>
            <button
              onClick={handleReject}
              disabled={publishing}
              className="btn-danger flex-1"
            >
              <XCircle size={16} /> Rejeitar
            </button>
          </div>
        )}
        {submission.status === 'published' && (
          <div className="p-5 border-t">
            <div className="flex items-center gap-2 text-green-600 text-sm font-medium">
              <CheckCircle size={16} /> Publicado no guia · ID: {submission.publishedId}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default function AdminPanel() {
  const { adminToken, adminUser, setAdminSession, logoutAdmin } = useAuth()
  const [loginForm, setLoginForm] = useState({ email: '', password: '' })
  const [loginError, setLoginError] = useState('')
  const [loginLoading, setLoginLoading] = useState(false)
  const [cities, setCities] = useState([])
  const [submissions, setSubmissions] = useState([])
  const [filter, setFilter] = useState('pending')
  const [reviewing, setReviewing] = useState(null)

  useEffect(() => {
    if (adminToken) {
      getAllSubmissions(adminToken).then(d => setSubmissions(Array.isArray(d) ? d : [])).catch(() => {})
      getCities(adminToken).then(setCities).catch(() => {})
    }
  }, [adminToken])

  const refresh = () => {
    if (adminToken) getAllSubmissions(adminToken).then(d => setSubmissions(Array.isArray(d) ? d : [])).catch(() => {})
  }

  const handleLogin = async (e) => {
    e.preventDefault()
    setLoginLoading(true)
    setLoginError('')
    try {
      const result = await apiLogin(loginForm.email, loginForm.password)
      if (result?.success) {
        setAdminSession(result.data.accessToken, result.data.user)
      } else {
        setLoginError('Credenciais inválidas.')
      }
    } catch {
      setLoginError('Erro de conexão com a API.')
    } finally {
      setLoginLoading(false)
    }
  }

  const handleStatusChange = async (id, status, notes, publishedId) => {
    await apiUpdateStatus(adminToken, id, { status, adminNotes: notes, publishedId })
    refresh()
  }

  if (!adminToken) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-primary-950 flex items-center justify-center p-4">
        <div className="w-full max-w-sm">
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-primary-600 text-white mb-4">
              <Lock size={26} />
            </div>
            <h1 className="text-xl font-bold text-white">Painel do Gestor</h1>
            <p className="text-gray-400 text-sm mt-1">Aprovação de estabelecimentos</p>
          </div>
          <div className="bg-white rounded-2xl shadow-xl p-6">
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="label">E-mail do gestor</label>
                <input className="input" type="email" required
                  value={loginForm.email} onChange={(e) => setLoginForm((f) => ({ ...f, email: e.target.value }))}
                  placeholder="admin@redesa.com.br" />
              </div>
              <div>
                <label className="label">Senha</label>
                <input className="input" type="password" required
                  value={loginForm.password} onChange={(e) => setLoginForm((f) => ({ ...f, password: e.target.value }))}
                  placeholder="••••••••" />
              </div>
              {loginError && (
                <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                  {loginError}
                </div>
              )}
              <button type="submit" disabled={loginLoading} className="btn-primary w-full py-2.5">
                {loginLoading ? 'Entrando...' : 'Entrar como Gestor'}
              </button>
            </form>
          </div>
        </div>
      </div>
    )
  }

  const counts = { pending: 0, approved: 0, rejected: 0, published: 0 }
  submissions.forEach((s) => { if (counts[s.status] !== undefined) counts[s.status]++ })
  const filtered = submissions.filter((s) => filter === 'all' || s.status === filter)

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Painel do Gestor</h1>
          <p className="text-gray-500 text-sm mt-1">
            Logado como <strong>{adminUser?.name}</strong> · {adminUser?.email}
          </p>
        </div>
        <button onClick={logoutAdmin} className="btn-secondary text-sm">
          <LogOut size={15} /> Sair do painel admin
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { key: 'pending', label: 'Aguardando', icon: Clock, color: 'text-yellow-600 bg-yellow-50' },
          { key: 'published', label: 'Publicados', icon: CheckCircle, color: 'text-green-600 bg-green-50' },
          { key: 'rejected', label: 'Rejeitados', icon: XCircle, color: 'text-red-600 bg-red-50' },
          { key: 'all', label: 'Total', icon: Eye, color: 'text-gray-600 bg-gray-100' },
        ].map(({ key, label, icon: Icon, color }) => (
          <button key={key} onClick={() => setFilter(key)}
            className={`card p-4 text-left transition-all ${filter === key ? 'ring-2 ring-primary-400' : ''}`}>
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center mb-2 ${color}`}>
              <Icon size={16} />
            </div>
            <p className="text-2xl font-bold text-gray-900">{key === 'all' ? submissions.length : counts[key]}</p>
            <p className="text-xs text-gray-500">{label}</p>
          </button>
        ))}
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <div className="card p-10 text-center">
          <Clock size={36} className="mx-auto text-gray-200 mb-3" />
          <p className="text-gray-400">
            {filter === 'pending' ? 'Nenhum estabelecimento aguardando aprovação.' : 'Nenhum resultado.'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((sub) => {
            const est = sub.establishment || {}
            return (
              <div key={sub.id} className="card p-4 flex items-center gap-4 flex-wrap">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-semibold text-gray-900">{est.name || sub.userName}</p>
                    <StatusBadge status={sub.status} />
                    <span className="text-xs text-gray-400">{CAT_LABEL[sub.category]}</span>
                  </div>
                  <div className="flex items-center gap-3 mt-1 text-xs text-gray-400 flex-wrap">
                    {est.city && <span className="flex items-center gap-1"><MapPin size={11} /> {est.city}/{est.state}</span>}
                    <span>Enviado: {new Date(sub.submittedAt).toLocaleDateString('pt-BR')}</span>
                    {sub.adminNotes && <span className="text-amber-600">"{sub.adminNotes}"</span>}
                  </div>
                </div>
                <button
                  onClick={() => setReviewing(sub)}
                  className="btn-secondary shrink-0 text-sm"
                >
                  <Eye size={14} />
                  {sub.status === 'pending' ? 'Revisar' : 'Ver detalhes'}
                </button>
              </div>
            )
          })}
        </div>
      )}

      {reviewing && (
        <ReviewModal
          submission={reviewing}
          cities={cities}
          adminToken={adminToken}
          onClose={() => { setReviewing(null); refresh() }}
          onStatusChange={(id, status, notes, publishedId) => {
            handleStatusChange(id, status, notes, publishedId)
            if (status === 'rejected') setReviewing(null)
            else refresh()
          }}
        />
      )}
    </div>
  )
}
