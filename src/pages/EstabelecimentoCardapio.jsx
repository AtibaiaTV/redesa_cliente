import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { Plus, Trash2, ChevronDown, ChevronRight, CheckCircle, Save, Edit2 } from 'lucide-react'

function ItemRow({ item, onDelete, onEdit }) {
  return (
    <div className="flex items-center gap-3 p-3 rounded-lg border border-gray-100 hover:border-gray-200 bg-white group">
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-gray-800">{item.name}</span>
          {item.price && (
            <span className="text-xs bg-green-50 text-green-700 border border-green-200 px-1.5 py-0.5 rounded font-medium">
              R$ {item.price}
            </span>
          )}
        </div>
        {item.description && <p className="text-xs text-gray-500 mt-0.5 truncate">{item.description}</p>}
      </div>
      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button onClick={onEdit} className="p-1.5 rounded-md hover:bg-gray-100 text-gray-400 hover:text-gray-600">
          <Edit2 size={14} />
        </button>
        <button onClick={onDelete} className="p-1.5 rounded-md hover:bg-red-50 text-gray-400 hover:text-red-500">
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  )
}

export default function EstabelecimentoCardapio() {
  const { menu, saveMenu, user } = useAuth()
  const [categories, setCategories] = useState([])
  const [saved, setSaved] = useState(false)
  const [openCats, setOpenCats] = useState({})
  const [newCatName, setNewCatName] = useState('')
  const [editingItem, setEditingItem] = useState(null) // {catIdx, itemIdx|null}
  const [itemForm, setItemForm] = useState({ name: '', description: '', price: '' })

  const isHotel = user?.establishmentCategory === 'hospedagem'
  const catPlaceholder = isHotel ? 'Ex: Quartos Standard, Suítes, Café da manhã...' : 'Ex: Entradas, Pratos principais, Sobremesas...'
  const itemLabel = isHotel ? 'Acomodação / Serviço' : 'Item do cardápio'

  useEffect(() => {
    if (menu?.categories) setCategories(menu.categories)
  }, [menu])

  const toggleCat = (i) => setOpenCats((o) => ({ ...o, [i]: !o[i] }))

  const addCategory = () => {
    if (!newCatName.trim()) return
    const newCat = { name: newCatName.trim(), items: [] }
    const idx = categories.length
    setCategories((c) => [...c, newCat])
    setOpenCats((o) => ({ ...o, [idx]: true }))
    setNewCatName('')
  }

  const deleteCategory = (i) =>
    setCategories((c) => c.filter((_, idx) => idx !== i))

  const openItemForm = (catIdx, itemIdx = null) => {
    setEditingItem({ catIdx, itemIdx })
    if (itemIdx !== null) {
      setItemForm({ ...categories[catIdx].items[itemIdx] })
    } else {
      setItemForm({ name: '', description: '', price: '' })
    }
  }

  const saveItem = () => {
    if (!itemForm.name.trim()) return
    const { catIdx, itemIdx } = editingItem
    setCategories((cats) => {
      const updated = cats.map((c, i) => {
        if (i !== catIdx) return c
        const items = [...c.items]
        if (itemIdx !== null) {
          items[itemIdx] = { ...itemForm }
        } else {
          items.push({ ...itemForm })
        }
        return { ...c, items }
      })
      return updated
    })
    setEditingItem(null)
    setItemForm({ name: '', description: '', price: '' })
  }

  const deleteItem = (catIdx, itemIdx) =>
    setCategories((cats) =>
      cats.map((c, i) =>
        i === catIdx ? { ...c, items: c.items.filter((_, j) => j !== itemIdx) } : c,
      ),
    )

  const handleSave = async () => {
    try {
      await saveMenu({ categories })
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    } catch { /* silencioso */ }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {isHotel ? 'Acomodações & Serviços' : 'Cardápio'}
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            Organize por categorias e adicione itens com descrição e preço
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={handleSave} className="btn-primary">
            <Save size={16} /> Salvar cardápio
          </button>
          {saved && <span className="text-green-600 text-sm flex items-center gap-1"><CheckCircle size={14} /> Salvo!</span>}
        </div>
      </div>

      {/* Add category */}
      <div className="card p-4">
        <label className="label">Adicionar categoria</label>
        <div className="flex gap-2">
          <input className="input" value={newCatName} onChange={(e) => setNewCatName(e.target.value)}
            placeholder={catPlaceholder}
            onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addCategory())} />
          <button onClick={addCategory} className="btn-primary shrink-0"><Plus size={16} /> Adicionar</button>
        </div>
      </div>

      {/* Categories */}
      {categories.length === 0 && (
        <div className="card p-10 text-center">
          <p className="text-gray-400 text-sm">Nenhuma categoria ainda. Adicione acima para começar.</p>
        </div>
      )}
      {categories.map((cat, catIdx) => (
        <div key={catIdx} className="card overflow-hidden">
          <button
            onClick={() => toggleCat(catIdx)}
            className="w-full flex items-center justify-between px-5 py-4 hover:bg-gray-50 transition-colors"
          >
            <div className="flex items-center gap-3">
              {openCats[catIdx] ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
              <span className="font-semibold text-gray-900">{cat.name}</span>
              <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
                {cat.items.length} item(s)
              </span>
            </div>
            <button
              onClick={(e) => { e.stopPropagation(); deleteCategory(catIdx) }}
              className="p-1.5 rounded hover:bg-red-50 text-gray-300 hover:text-red-500 transition-colors">
              <Trash2 size={15} />
            </button>
          </button>

          {openCats[catIdx] && (
            <div className="px-5 pb-4 space-y-2 border-t border-gray-100">
              <div className="pt-3 space-y-2">
                {cat.items.map((item, itemIdx) => (
                  <ItemRow key={itemIdx} item={item}
                    onDelete={() => deleteItem(catIdx, itemIdx)}
                    onEdit={() => openItemForm(catIdx, itemIdx)} />
                ))}
              </div>
              <button onClick={() => openItemForm(catIdx)}
                className="flex items-center gap-2 text-sm text-primary-600 hover:text-primary-700 font-medium mt-2 px-1">
                <Plus size={15} /> Adicionar {itemLabel.toLowerCase()}
              </button>
            </div>
          )}
        </div>
      ))}

      {/* Item form modal */}
      {editingItem !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 space-y-4">
            <h3 className="font-semibold text-gray-900">
              {editingItem.itemIdx !== null ? `Editar ${itemLabel}` : `Novo ${itemLabel}`}
            </h3>
            <div>
              <label className="label">Nome *</label>
              <input className="input" value={itemForm.name}
                onChange={(e) => setItemForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="Ex: Risoto de cogumelos" autoFocus />
            </div>
            <div>
              <label className="label">Descrição</label>
              <input className="input" value={itemForm.description}
                onChange={(e) => setItemForm((f) => ({ ...f, description: e.target.value }))}
                placeholder="Ex: Com cogumelos shitake, parmesão e trufa negra" />
            </div>
            <div>
              <label className="label">Preço (opcional)</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">R$</span>
                <input className="input pl-8" value={itemForm.price}
                  onChange={(e) => setItemForm((f) => ({ ...f, price: e.target.value }))}
                  placeholder="49,90" />
              </div>
            </div>
            <div className="flex gap-2 pt-2">
              <button onClick={saveItem} className="btn-primary flex-1">Salvar</button>
              <button onClick={() => setEditingItem(null)} className="btn-secondary flex-1">Cancelar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
