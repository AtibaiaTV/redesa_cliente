const BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000/api'

function getToken() {
  return localStorage.getItem('redesa_token')
}

async function req(path, options = {}) {
  const token = getToken()
  const headers = { 'Content-Type': 'application/json', ...options.headers }
  if (token) headers['Authorization'] = `Bearer ${token}`

  const res = await fetch(`${BASE}${path}`, { ...options, headers })
  const json = await res.json()
  if (!res.ok) throw new Error(json?.error || `Erro ${res.status}`)
  return json
}

// Auth
export const register = (data) => req('/auth/register', { method: 'POST', body: JSON.stringify(data) })
export const login = (credential, password) => req('/auth/login', { method: 'POST', body: JSON.stringify({ credential, password }) })
export const adminLogin = (email, password) => req('/auth/admin-login', { method: 'POST', body: JSON.stringify({ email, password }) })
export const getMe = () => req('/auth/me')

// Establishment
export const getEstablishment = () => req('/establishment')
export const updateEstablishment = (data) => req('/establishment', { method: 'PUT', body: JSON.stringify(data) })
export const updateLinks = (data) => req('/establishment/links', { method: 'PUT', body: JSON.stringify(data) })
export const updateMedia = (data) => req('/establishment/media', { method: 'PUT', body: JSON.stringify(data) })
export const updateMenu = (data) => req('/establishment/menu', { method: 'PUT', body: JSON.stringify(data) })
export const getVisits = () => req('/establishment/visits')

// Professionals
export const getProfessionals = (params = {}) => {
  const qs = new URLSearchParams(params).toString()
  return req(`/professionals${qs ? '?' + qs : ''}`)
}
export const createProfessional = (data) => req('/professionals', { method: 'POST', body: JSON.stringify(data) })
export const updateProfessional = (id, data) => req(`/professionals/${id}`, { method: 'PUT', body: JSON.stringify(data) })
export const deleteProfessional = (id) => req(`/professionals/${id}`, { method: 'DELETE' })

// Musicians
export const getMusicians = (params = {}) => {
  const qs = new URLSearchParams(params).toString()
  return req(`/musicians${qs ? '?' + qs : ''}`)
}
export const createMusician = (data) => req('/musicians', { method: 'POST', body: JSON.stringify(data) })
export const updateMusician = (id, data) => req(`/musicians/${id}`, { method: 'PUT', body: JSON.stringify(data) })
export const deleteMusician = (id) => req(`/musicians/${id}`, { method: 'DELETE' })

// Submissions
export const getMySubmission = () => req('/submissions/mine')
export const submitForApproval = (category) => req('/submissions', { method: 'POST', body: JSON.stringify({ category }) })
export const getAllSubmissions = (adminToken, status) => {
  const qs = status ? `?status=${status}` : ''
  return fetch(`${BASE}/submissions${qs}`, {
    headers: { Authorization: `Bearer ${adminToken}` },
  }).then((r) => r.json())
}
export const updateSubmissionStatus = (adminToken, id, data) =>
  fetch(`${BASE}/submissions/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify(data),
  }).then((r) => r.json())
