import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { ESTABLISHMENT_CATEGORIES } from '../data/professions'
import { User, Mail, Phone, Lock, Eye, EyeOff, AlertCircle, Store, Briefcase, Music } from 'lucide-react'

const ACCOUNT_TYPES = [
  { id: 'establishment', icon: Store, label: 'Estabelecimento', desc: 'Restaurante, hotel, pousada, serviços...' },
  { id: 'professional', icon: Briefcase, label: 'Profissional', desc: 'Cadastre seu currículo na plataforma' },
  { id: 'musician', icon: Music, label: 'Músico / Artista', desc: 'Divulgue seu trabalho para contratantes' },
]

export default function Register() {
  const [step, setStep] = useState(1)
  const [accountType, setAccountType] = useState('')
  const [form, setForm] = useState({ name: '', email: '', whatsapp: '', password: '', confirmPassword: '', loginMethod: 'email', establishmentCategory: '' })
  const [showPass, setShowPass] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { register } = useAuth()
  const navigate = useNavigate()

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))

  const handleNext = () => {
    if (!accountType) return setError('Selecione um tipo de conta.')
    setError(''); setStep(2)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!form.name.trim()) return setError('Informe o nome.')
    const cred = form.loginMethod === 'email' ? form.email : form.whatsapp
    if (!cred.trim()) return setError('Informe e-mail ou WhatsApp.')
    if (form.password.length < 6) return setError('Senha mínima: 6 caracteres.')
    if (form.password !== form.confirmPassword) return setError('Senhas não coincidem.')
    if (accountType === 'establishment' && !form.establishmentCategory) return setError('Selecione a categoria.')

    setLoading(true)
    try {
      await register({
        name: form.name.trim(),
        email: form.loginMethod === 'email' ? form.email.trim() : '',
        whatsapp: form.loginMethod === 'whatsapp' ? form.whatsapp.trim() : '',
        password: form.password,
        accountType,
        establishmentCategory: form.establishmentCategory,
      })
      navigate('/dashboard')
    } catch (err) {
      setError(err.message || 'Erro ao criar conta.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-primary-950 flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary-600 text-white text-3xl font-bold mb-4 shadow-lg">R</div>
          <h1 className="text-2xl font-bold text-white">Criar conta na Redesa</h1>
          <p className="text-gray-400 text-sm mt-1">Passo {step} de 2</p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-8">
          {step === 1 ? (
            <>
              <h2 className="text-lg font-semibold text-gray-900 mb-1">Que tipo de conta deseja criar?</h2>
              <p className="text-sm text-gray-500 mb-5">Escolha o perfil que melhor representa você.</p>
              <div className="space-y-3">
                {ACCOUNT_TYPES.map((t) => (
                  <button key={t.id} onClick={() => setAccountType(t.id)}
                    className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 transition-all text-left ${accountType === t.id ? 'border-primary-500 bg-primary-50' : 'border-gray-200 hover:border-gray-300'}`}>
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${accountType === t.id ? 'bg-primary-100 text-primary-600' : 'bg-gray-100 text-gray-500'}`}>
                      <t.icon size={20} />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900 text-sm">{t.label}</p>
                      <p className="text-xs text-gray-500">{t.desc}</p>
                    </div>
                  </button>
                ))}
              </div>
              {error && <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2 mt-4"><AlertCircle size={15} /> {error}</div>}
              <button onClick={handleNext} className="btn-primary w-full py-2.5 text-base mt-5">Continuar</button>
            </>
          ) : (
            <>
              <button onClick={() => setStep(1)} className="text-sm text-gray-500 hover:text-gray-700 mb-4 flex items-center gap-1">← Voltar</button>
              <h2 className="text-lg font-semibold text-gray-900 mb-5">Seus dados de acesso</h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="label">{accountType === 'establishment' ? 'Nome do Estabelecimento' : 'Seu Nome'}</label>
                  <div className="relative">
                    <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input type="text" placeholder={accountType === 'establishment' ? 'Ex: Restaurante Sabor da Serra' : 'Ex: João Silva'}
                      value={form.name} onChange={(e) => set('name', e.target.value)} className="input pl-9" />
                  </div>
                </div>
                {accountType === 'establishment' && (
                  <div>
                    <label className="label">Categoria do estabelecimento</label>
                    <select className="input" value={form.establishmentCategory} onChange={(e) => set('establishmentCategory', e.target.value)}>
                      <option value="">Selecione...</option>
                      {Object.entries(ESTABLISHMENT_CATEGORIES).map(([k, v]) => (
                        <option key={k} value={k}>{v.icon} {v.label}</option>
                      ))}
                    </select>
                  </div>
                )}
                <div>
                  <label className="label">Método de acesso</label>
                  <div className="flex rounded-lg bg-gray-100 p-1 mb-3">
                    <button type="button" onClick={() => set('loginMethod', 'email')}
                      className={`flex-1 flex items-center justify-center gap-2 py-1.5 rounded-md text-xs font-medium transition-all ${form.loginMethod === 'email' ? 'bg-white shadow text-gray-900' : 'text-gray-500'}`}>
                      <Mail size={13} /> E-mail
                    </button>
                    <button type="button" onClick={() => set('loginMethod', 'whatsapp')}
                      className={`flex-1 flex items-center justify-center gap-2 py-1.5 rounded-md text-xs font-medium transition-all ${form.loginMethod === 'whatsapp' ? 'bg-white shadow text-gray-900' : 'text-gray-500'}`}>
                      <Phone size={13} /> WhatsApp
                    </button>
                  </div>
                  {form.loginMethod === 'email' ? (
                    <div className="relative">
                      <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input type="email" placeholder="seu@email.com" value={form.email} onChange={(e) => set('email', e.target.value)} className="input pl-9" />
                    </div>
                  ) : (
                    <div className="relative">
                      <Phone size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input type="tel" placeholder="(11) 99999-9999" value={form.whatsapp} onChange={(e) => set('whatsapp', e.target.value)} className="input pl-9" />
                    </div>
                  )}
                </div>
                <div>
                  <label className="label">Senha</label>
                  <div className="relative">
                    <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input type={showPass ? 'text' : 'password'} placeholder="Mínimo 6 caracteres"
                      value={form.password} onChange={(e) => set('password', e.target.value)} className="input pl-9 pr-9" />
                    <button type="button" onClick={() => setShowPass(!showPass)}
                      className="absolute inset-y-0 right-3 flex items-center text-gray-400 hover:text-gray-600">
                      {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="label">Confirmar senha</label>
                  <div className="relative">
                    <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input type={showPass ? 'text' : 'password'} placeholder="Repita a senha"
                      value={form.confirmPassword} onChange={(e) => set('confirmPassword', e.target.value)} className="input pl-9" />
                  </div>
                </div>
                {error && <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2"><AlertCircle size={15} /> {error}</div>}
                <button type="submit" disabled={loading} className="btn-primary w-full py-2.5 text-base">{loading ? 'Criando conta...' : 'Criar conta'}</button>
              </form>
            </>
          )}
          <p className="text-center text-sm text-gray-500 mt-5">
            Já tem conta? <Link to="/login" className="text-primary-600 font-medium hover:underline">Entrar</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
