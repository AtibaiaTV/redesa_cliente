const BASE_URL = 'https://api.redesa.com.br/v1'

async function req(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, options)
  const json = await res.json()
  if (!res.ok) throw new Error(json?.message || `Erro ${res.status}`)
  return json
}

export async function apiLogin(email, password) {
  return req('/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  })
}

export async function getCities(token) {
  const data = await req('/cities', { headers: { Authorization: `Bearer ${token}` } })
  return data?.data?.data || []
}

// Convert base64 data URL → Blob
function base64ToBlob(dataUrl) {
  const [header, base64] = dataUrl.split(',')
  const mime = header.match(/:(.*?);/)[1]
  const bytes = atob(base64)
  const ab = new ArrayBuffer(bytes.length)
  const ia = new Uint8Array(ab)
  for (let i = 0; i < bytes.length; i++) ia[i] = bytes.charCodeAt(i)
  return new Blob([ab], { type: mime })
}

export async function uploadPhotos(photos, token) {
  // photos: array of { url: 'data:image/...' | 'https://...' }
  const base64Photos = photos.filter((p) => p.url?.startsWith('data:'))
  if (!base64Photos.length) return []

  const formData = new FormData()
  base64Photos.forEach((p, i) => {
    const blob = base64ToBlob(p.url)
    const ext = blob.type.split('/')[1] || 'jpg'
    formData.append('files', blob, `foto-${i + 1}.${ext}`)
  })

  const data = await req('/uploads/multiple', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  })
  return data?.data || []
}

// Map operating hours from our format to API format
function mapHours(openDays, openTime, closeTime) {
  return (openDays || []).map((open, i) => ({
    dayOfWeek: i + 1,
    open: openTime || '08:00',
    close: closeTime || '22:00',
    closed: !open,
  }))
}

// Map social media links
function mapSocialMedia(inst, fb) {
  const sm = []
  if (inst) sm.push({ platform: 'instagram', url: inst })
  if (fb) sm.push({ platform: 'facebook', url: fb })
  return sm
}

// Build gallery from existing URLs + newly uploaded URLs
function buildGallery(existingPhotos, uploadedUrls) {
  const alreadyUploaded = (existingPhotos || [])
    .filter((p) => p.url?.startsWith('http'))
    .map((p, i) => ({ url: p.url, type: 'image', order: i + 1 }))

  const newUploads = (uploadedUrls || []).map((u, i) => ({
    url: u.url || u,
    type: 'image',
    order: alreadyUploaded.length + i + 1,
  }))

  return [...alreadyUploaded, ...newUploads]
}

// --- PUBLISH FUNCTIONS ---

export async function publishGastronomy(est, media, uploadedUrls, cityId, token) {
  const gallery = buildGallery(media?.photos, uploadedUrls)

  const payload = {
    name: est.name,
    description: est.description || '',
    city: cityId,
    address: {
      street: est.address || '',
      number: est.addressNumber || 'S/N',
      neighborhood: est.neighborhood || '',
      cityName: est.city || '',
      state: est.state || 'SP',
      zipCode: est.zipCode || '',
    },
    contact: {
      phone: est.phone || est.whatsapp || '',
      email: est.email || '',
      website: est.websiteUrl || '',
      socialMedia: mapSocialMedia(est.instagramUrl, est.facebookUrl),
    },
    googleMapsLink: est.googleMapsUrl || '',
    acceptsReservations: !!est.reservationUrl,
    operatingHours: mapHours(est.openDays, est.openTime, est.closeTime),
    gallery,
    cuisineType: 'other',
    priceRange: 'budget',
  }

  return req('/gastronomies', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(payload),
  })
}

export async function publishAccommodation(est, media, uploadedUrls, cityId, token) {
  const gallery = buildGallery(media?.photos, uploadedUrls)

  const payload = {
    name: est.name,
    description: est.description || '',
    city: cityId,
    address: {
      street: est.address || '',
      number: est.addressNumber || 'S/N',
      neighborhood: est.neighborhood || '',
      cityName: est.city || '',
      state: est.state || 'SP',
      zipCode: est.zipCode || '',
    },
    contact: {
      phone: est.phone || est.whatsapp || '',
      email: est.email || '',
      website: est.websiteUrl || '',
      socialMedia: mapSocialMedia(est.instagramUrl, est.facebookUrl),
    },
    googleMapsLink: est.googleMapsUrl || '',
    bookingUrl: est.reservationUrl || '',
    accommodationTypes: ['other'],
    gallery,
    priceRange: 'budget',
  }

  return req('/accommodations', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(payload),
  })
}

export async function publishService(est, media, uploadedUrls, cityId, token) {
  const gallery = buildGallery(media?.photos, uploadedUrls)

  const payload = {
    name: est.name,
    description: est.description || '',
    city: cityId,
    address: {
      street: est.address || '',
      number: est.addressNumber || 'S/N',
      neighborhood: est.neighborhood || '',
      cityName: est.city || '',
      state: est.state || 'SP',
      zipCode: est.zipCode || '',
    },
    contact: {
      phone: est.phone || est.whatsapp || '',
      email: est.email || '',
      website: est.websiteUrl || '',
      socialMedia: mapSocialMedia(est.instagramUrl, est.facebookUrl),
    },
    googleMapsLink: est.googleMapsUrl || '',
    serviceType: 'other',
    servicesOffered: est.features || est.description || '',
    gallery,
    priceRange: 'budget',
  }

  return req('/services', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(payload),
  })
}
