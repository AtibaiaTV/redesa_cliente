import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import Layout from './components/Layout'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Analytics from './pages/Analytics'
import AdminPanel from './pages/AdminPanel'
import EstabelecimentoPerfil from './pages/EstabelecimentoPerfil'
import EstabelecimentoMidia from './pages/EstabelecimentoMidia'
import EstabelecimentoCardapio from './pages/EstabelecimentoCardapio'
import EstabelecimentoLinks from './pages/EstabelecimentoLinks'
import Profissionais from './pages/Profissionais'
import ProfissionalForm from './pages/ProfissionalForm'
import Musicos from './pages/Musicos'
import MusicoForm from './pages/MusicoForm'

function Protected({ children }) {
  const { isAuthenticated } = useAuth()
  return isAuthenticated ? children : <Navigate to="/login" replace />
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route
        path="/*"
        element={
          <Protected>
            <Layout>
              <Routes>
                <Route index element={<Navigate to="/dashboard" replace />} />
                <Route path="dashboard" element={<Dashboard />} />
                <Route path="analytics" element={<Analytics />} />
                <Route path="estabelecimento/perfil" element={<EstabelecimentoPerfil />} />
                <Route path="estabelecimento/midia" element={<EstabelecimentoMidia />} />
                <Route path="estabelecimento/cardapio" element={<EstabelecimentoCardapio />} />
                <Route path="estabelecimento/links" element={<EstabelecimentoLinks />} />
                <Route path="profissionais" element={<Profissionais />} />
                <Route path="profissionais/novo" element={<ProfissionalForm />} />
                <Route path="profissionais/:id" element={<ProfissionalForm />} />
                <Route path="musicos" element={<Musicos />} />
                <Route path="musicos/novo" element={<MusicoForm />} />
                <Route path="musicos/:id" element={<MusicoForm />} />
                <Route path="admin" element={<AdminPanel />} />
                <Route path="*" element={<Navigate to="/dashboard" replace />} />
              </Routes>
            </Layout>
          </Protected>
        }
      />
    </Routes>
  )
}
