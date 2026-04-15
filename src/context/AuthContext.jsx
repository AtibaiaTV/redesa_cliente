import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import * as api from '../services/backendApi'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('redesa_user')) } catch { return null }
  })
  const [establishment, setEstablishment] = useState(null)
  const [loading, setLoading] = useState(false)

  // Admin state (Redesa API token)
  const [adminToken, setAdminToken] = useState(() => localStorage.getItem('redesa_admin_token'))
  const [adminUser, setAdminUserState] = useState(() => {
    try { return JSON.parse(localStorage.getItem('redesa_admin_user')) } catch { return null }
  })

  // Carregar dados do estabelecimento ao logar
  const loadEstablishment = useCallback(async () => {
    if (!user) return
    try {
      const est = await api.getEstablishment()
      setEstablishment(est)
    } catch { /* silencioso */ }
  }, [user])

  useEffect(() => { loadEstablishment() }, [loadEstablishment])

  const login = async (credential, password) => {
    const data = await api.login(credential, password)
    localStorage.setItem('redesa_token', data.token)
    localStorage.setItem('redesa_user', JSON.stringify(data.user))
    setUser(data.user)
    return data
  }

  const register = async (formData) => {
    const data = await api.register(formData)
    localStorage.setItem('redesa_token', data.token)
    localStorage.setItem('redesa_user', JSON.stringify(data.user))
    setUser(data.user)
    return data
  }

  const logout = () => {
    localStorage.removeItem('redesa_token')
    localStorage.removeItem('redesa_user')
    setUser(null)
    setEstablishment(null)
  }

  const saveEstablishment = async (data) => {
    const est = await api.updateEstablishment(data)
    setEstablishment(est)
    return est
  }

  const saveMedia = async (data) => {
    const est = await api.updateMedia(data)
    setEstablishment(est)
    return est
  }

  const saveMenu = async (data) => {
    const est = await api.updateMenu(data)
    setEstablishment(est)
    return est
  }

  const saveLinks = async (data) => {
    const est = await api.updateLinks(data)
    setEstablishment(est)
    return est
  }

  // Admin
  const setAdminSession = (token, adminUserData) => {
    localStorage.setItem('redesa_admin_token', token)
    localStorage.setItem('redesa_admin_user', JSON.stringify(adminUserData))
    setAdminToken(token)
    setAdminUserState(adminUserData)
  }

  const logoutAdmin = () => {
    localStorage.removeItem('redesa_admin_token')
    localStorage.removeItem('redesa_admin_user')
    setAdminToken(null)
    setAdminUserState(null)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        establishment,
        loading,
        isAuthenticated: !!user,
        login,
        register,
        logout,
        saveEstablishment,
        saveMedia,
        saveMenu,
        saveLinks,
        loadEstablishment,
        // Admin
        adminToken,
        adminUser,
        setAdminSession,
        logoutAdmin,
        isAdmin: !!adminToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
