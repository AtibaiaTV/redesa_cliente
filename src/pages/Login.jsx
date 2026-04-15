import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Mail, Phone, Lock, Eye, EyeOff, AlertCircle } from 'lucide-react'

export default function Login() {
  const [tab, setTab] = useState('email')
  const [credential, setCredential] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!credential.trim() || !password) return setError('Preencha todos os campos.')
    setLoading(true)
    try {
      await login(credential.trim(), password)
      navigate('/dashboard')
    } catch (err) {
      setError(err.message || 'Credenciais inválidas.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-primary-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary-600 text-white text-3xl font-bold mb-4 shadow-lg">R</div>
          <h1 className="text-2xl font-bold text-white">Bem-vindo à Redesa</h1>
          <p className="text-gray-400 text-sm mt-1">Painel de gestão de estabelecimentos</p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">Entrar na sua conta</h2>

          <div className="flex rounded-lg bg-gray-100 p-1 mb-5">
            <button onClick={() => { setTab('email'); setCredential('') }}
              className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-md text-sm font-medium transition-all ${tab === 'email' ? 'bg-white shadow text-gray-900' : 'text-gray-500'}`}>
              <Mail size={15} /> E-mail
            </button>
            <button onClick={() => { setTab('whatsapp'); setCredential('') }}
              className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-md text-sm font-medium transition-all ${tab === 'whatsapp' ? 'bg-white shadow text-gray-900' : 'text-gray-500'}`}>
              <Phone size={15} /> WhatsApp
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">{tab === 'email' ? 'E-mail' : 'Número do WhatsApp'}</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-gray-400">
                  {tab === 'email' ? <Mail size={16} /> : <Phone size={16} />}
                </div>
                <input type={tab === 'email' ? 'email' : 'tel'}
                  placeholder={tab === 'email' ? 'seu@email.com' : '(11) 99999-9999'}
                  value={credential} onChange={(e) => setCredential(e.target.value)} className="input pl-9" />
              </div>
            </div>

            <div>
              <label className="label">Senha</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input type={showPass ? 'text' : 'password'} placeholder="••••••••"
                  value={password} onChange={(e) => setPassword(e.target.value)} className="input pl-9 pr-9" />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  className="absolute inset-y-0 right-3 flex items-center text-gray-400 hover:text-gray-600">
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                <AlertCircle size={15} /> {error}
              </div>
            )}

            <button type="submit" disabled={loading} className="btn-primary w-full py-2.5 text-base mt-2">
              {loading ? 'Entrando...' : 'Entrar'}
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-6">
            Não tem conta?{' '}
            <Link to="/register" className="text-primary-600 font-medium hover:underline">Cadastre-se grátis</Link>
          </p>
        </div>
        <p className="text-center text-xs text-gray-500 mt-4">© {new Date().getFullYear()} Redesa – Entre Serras e Águas</p>
      </div>
    </div>
  )
}
