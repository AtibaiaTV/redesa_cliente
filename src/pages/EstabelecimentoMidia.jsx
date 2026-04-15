import { useState, useEffect, useRef } from 'react'
import { useAuth } from '../context/AuthContext'
import { Upload, Trash2, Plus, Video, Image, CheckCircle, X, Play } from 'lucide-react'

function PhotoGrid({ photos, onDelete }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
      {photos.map((p, i) => (
        <div key={i} className="relative group aspect-square rounded-xl overflow-hidden bg-gray-100 border border-gray-200">
          <img src={p.url} alt={p.name} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
            <button onClick={() => onDelete(i)}
              className="w-8 h-8 rounded-full bg-red-500 text-white flex items-center justify-center hover:bg-red-600">
              <Trash2 size={14} />
            </button>
          </div>
          {p.name && (
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent px-2 py-1">
              <p className="text-white text-xs truncate">{p.name}</p>
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

export default function EstabelecimentoMidia() {
  const { establishment, saveMedia } = useAuth()
  const [photos, setPhotos] = useState([])
  const [videos, setVideos] = useState([])
  const [videoUrl, setVideoUrl] = useState('')
  const [videoTitle, setVideoTitle] = useState('')
  const [saved, setSaved] = useState(false)
  const [saving, setSaving] = useState(false)
  const fileRef = useRef()

  useEffect(() => {
    if (establishment) {
      setPhotos(establishment.photos || [])
      setVideos(establishment.videos || [])
    }
  }, [establishment])

  const handleFiles = (e) => {
    const files = Array.from(e.target.files)
    files.forEach((file) => {
      const reader = new FileReader()
      reader.onload = (ev) => setPhotos((prev) => [...prev, { url: ev.target.result, name: file.name }])
      reader.readAsDataURL(file)
    })
    e.target.value = ''
  }

  const deletePhoto = (i) => setPhotos((prev) => prev.filter((_, idx) => idx !== i))
  const deleteVideo = (i) => setVideos((prev) => prev.filter((_, idx) => idx !== i))

  const addVideo = () => {
    if (!videoUrl.trim()) return
    setVideos((prev) => [...prev, { url: videoUrl.trim(), title: videoTitle.trim() || 'Vídeo sem título' }])
    setVideoUrl(''); setVideoTitle('')
  }

  const getYouTubeThumb = (url) => {
    const match = url.match(/(?:v=|youtu\.be\/)([^&?\s]+)/)
    return match ? `https://img.youtube.com/vi/${match[1]}/hqdefault.jpg` : null
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      await saveMedia({ photos, videos })
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    } catch { /* silencioso */ } finally { setSaving(false) }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Fotos & Vídeos</h1>
          <p className="text-gray-500 text-sm mt-1">Imagens e vídeos exibidos no seu perfil</p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={handleSave} disabled={saving} className="btn-primary">
            <CheckCircle size={16} /> {saving ? 'Salvando...' : 'Salvar mídia'}
          </button>
          {saved && <span className="text-green-600 text-sm flex items-center gap-1"><CheckCircle size={14} /> Salvo!</span>}
        </div>
      </div>

      <div className="card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-semibold text-gray-900 flex items-center gap-2"><Image size={18} className="text-purple-500" /> Fotos</h2>
            <p className="text-xs text-gray-400 mt-0.5">{photos.length} foto(s)</p>
          </div>
          <button onClick={() => fileRef.current?.click()} className="btn-secondary"><Upload size={15} /> Adicionar fotos</button>
          <input ref={fileRef} type="file" multiple accept="image/*" className="hidden" onChange={handleFiles} />
        </div>
        {photos.length > 0 ? (
          <PhotoGrid photos={photos} onDelete={deletePhoto} />
        ) : (
          <div onClick={() => fileRef.current?.click()}
            className="border-2 border-dashed border-gray-200 rounded-xl p-10 text-center cursor-pointer hover:border-primary-300 hover:bg-primary-50 transition-colors">
            <Upload size={32} className="mx-auto text-gray-300 mb-2" />
            <p className="text-sm text-gray-500 font-medium">Clique para adicionar fotos</p>
            <p className="text-xs text-gray-400 mt-1">JPG, PNG, WEBP</p>
          </div>
        )}
      </div>

      <div className="card p-6 space-y-4">
        <h2 className="font-semibold text-gray-900 flex items-center gap-2"><Video size={18} className="text-red-500" /> Vídeos</h2>
        <div className="flex gap-2 flex-wrap sm:flex-nowrap">
          <input className="input" value={videoUrl} onChange={(e) => setVideoUrl(e.target.value)} placeholder="https://youtube.com/watch?v=..." />
          <input className="input sm:max-w-[200px]" value={videoTitle} onChange={(e) => setVideoTitle(e.target.value)} placeholder="Título (opcional)" />
          <button onClick={addVideo} className="btn-primary shrink-0"><Plus size={16} /> Adicionar</button>
        </div>
        {videos.length > 0 && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-2">
            {videos.map((v, i) => {
              const thumb = getYouTubeThumb(v.url)
              return (
                <div key={i} className="relative rounded-xl overflow-hidden bg-gray-100 border border-gray-200">
                  <a href={v.url} target="_blank" rel="noreferrer" className="block">
                    {thumb ? (
                      <div className="relative aspect-video">
                        <img src={thumb} alt={v.title} className="w-full h-full object-cover" />
                        <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                          <div className="w-12 h-12 rounded-full bg-white/90 flex items-center justify-center shadow">
                            <Play size={20} className="text-red-600 ml-0.5" />
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="aspect-video flex items-center justify-center bg-gray-200"><Video size={32} className="text-gray-400" /></div>
                    )}
                    <div className="p-2"><p className="text-xs font-medium text-gray-700 truncate">{v.title}</p></div>
                  </a>
                  <button onClick={() => deleteVideo(i)}
                    className="absolute top-2 right-2 w-6 h-6 rounded-full bg-red-500 text-white flex items-center justify-center hover:bg-red-600">
                    <X size={12} />
                  </button>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
