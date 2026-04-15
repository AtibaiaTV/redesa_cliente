import { useState, useEffect } from 'react'
import { Eye, TrendingUp, TrendingDown, Smartphone, Monitor, MapPin } from 'lucide-react'
import * as api from '../services/backendApi'

function BarChart({ data }) {
  const max = Math.max(...data.map((d) => d.visits), 1)
  return (
    <div className="flex items-end gap-1 h-32 w-full">
      {data.map((d, i) => (
        <div key={i} className="flex-1 flex flex-col items-center group relative">
          <div className="w-full rounded-t bg-primary-500 group-hover:bg-primary-600 transition-colors"
            style={{ height: `${Math.max((d.visits / max) * 128, 4)}px` }}>
            <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-xs px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 whitespace-nowrap z-10">
              {d.visits}
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

export default function Analytics() {
  const [visits, setVisits] = useState([])
  const [range, setRange] = useState('30')

  useEffect(() => { api.getVisits().then(setVisits).catch(() => {}) }, [])

  const filtered = range === '7' ? visits.slice(-7) : range === '14' ? visits.slice(-14) : visits
  const total = filtered.reduce((s, d) => s + d.visits, 0)
  const avg = filtered.length ? Math.round(total / filtered.length) : 0
  const prev = visits.slice(-(parseInt(range) * 2), -parseInt(range))
  const prevTotal = prev.reduce((s, d) => s + d.visits, 0)
  const trend = prevTotal > 0 ? ((total - prevTotal) / prevTotal) * 100 : 0
  const fmt = (iso) => new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Visitas & Analytics</h1>
          <p className="text-gray-500 text-sm mt-1">Acompanhe o desempenho do seu perfil</p>
        </div>
        <div className="flex rounded-lg bg-gray-100 p-1">
          {[['7','7 dias'],['14','14 dias'],['30','30 dias']].map(([v,l]) => (
            <button key={v} onClick={() => setRange(v)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${range === v ? 'bg-white shadow text-gray-900' : 'text-gray-500'}`}>
              {l}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="card p-5">
          <div className="flex items-center gap-2 text-gray-500 text-xs mb-1"><Eye size={14} /> Total de visitas</div>
          <p className="text-3xl font-bold text-gray-900">{total.toLocaleString('pt-BR')}</p>
          <div className={`flex items-center gap-1 text-xs mt-1 ${trend >= 0 ? 'text-green-600' : 'text-red-500'}`}>
            {trend >= 0 ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
            {Math.abs(trend).toFixed(1)}% vs. período anterior
          </div>
        </div>
        <div className="card p-5">
          <div className="flex items-center gap-2 text-gray-500 text-xs mb-1"><Eye size={14} /> Média diária</div>
          <p className="text-3xl font-bold text-gray-900">{avg}</p>
          <p className="text-xs text-gray-400 mt-1">visitas por dia</p>
        </div>
        <div className="card p-5">
          <div className="flex items-center gap-2 text-gray-500 text-xs mb-1"><TrendingUp size={14} /> Melhor dia</div>
          <p className="text-3xl font-bold text-gray-900">{filtered.length ? Math.max(...filtered.map(d => d.visits)) : 0}</p>
          <p className="text-xs text-gray-400 mt-1">{filtered.length ? fmt(filtered.reduce((a,b) => a.visits > b.visits ? a : b).date) : '-'}</p>
        </div>
      </div>

      <div className="card p-5">
        <h3 className="font-semibold text-gray-900 mb-4">Visitas por dia</h3>
        {filtered.length > 0 && <BarChart data={filtered} />}
        <div className="flex justify-between mt-2">
          <span className="text-xs text-gray-400">{filtered.length ? fmt(filtered[0].date) : ''}</span>
          <span className="text-xs text-gray-400">{filtered.length ? fmt(filtered[filtered.length-1].date) : ''}</span>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div className="card p-5">
          <h3 className="font-semibold text-gray-900 mb-4">Dispositivos (estimativa)</h3>
          {[{label:'Mobile',value:64,icon:Smartphone},{label:'Desktop',value:36,icon:Monitor}].map(d => (
            <div key={d.label} className="mb-3">
              <div className="flex items-center justify-between text-sm mb-1">
                <div className="flex items-center gap-2 text-gray-600"><d.icon size={15} />{d.label}</div>
                <span className="font-semibold text-gray-900">{d.value}%</span>
              </div>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div className="h-full bg-primary-500 rounded-full" style={{ width: `${d.value}%` }} />
              </div>
            </div>
          ))}
        </div>
        <div className="card p-5">
          <h3 className="font-semibold text-gray-900 mb-4"><div className="flex items-center gap-2"><MapPin size={16}/>Origem (estimativa)</div></h3>
          {[{label:'Atibaia',value:31},{label:'Bragança Paulista',value:18},{label:'Mairiporã',value:14},{label:'São Paulo',value:22},{label:'Outros',value:15}].map(c => (
            <div key={c.label} className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-600">{c.label}</span>
              <div className="flex items-center gap-2">
                <div className="w-24 h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div className="h-full bg-primary-400 rounded-full" style={{ width: `${c.value}%` }} />
                </div>
                <span className="text-xs text-gray-500 w-6 text-right">{c.value}%</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
