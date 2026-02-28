'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase'
import { logActivity } from '@/lib/activity'
import { 
  Plus, 
  Search, 
  Package, 
  Tag, 
  Database, 
  Edit3, 
  Trash2, 
  Loader2, 
  X, 
  LayoutGrid, 
  List,
  Layers,
  Euro,
  Info
} from 'lucide-react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'

import { Modal } from '@/components/ui/Modal'
import { useToast } from '@/components/ui/Toast'
import { useProfile } from '@/components/ProfileProvider'
import { cn, formatCurrency } from '@/lib/utils'

export default function CatalogPage() {
  const { activeCompanyId, profile } = useProfile()
  const [products, setProducts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [editingProduct, setEditingProduct] = useState<any>(null)
  const [newProduct, setNewProduct] = useState({ 
    name: '', 
    description: '', 
    unit_price: 0, 
    unit: 'unité', 
    tax_rate: profile?.default_vat || 18, 
    category: '' 
  })
  const [productToDelete, setProductToDelete] = useState<any>(null)
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list')
  
  const supabase = createClient()
  const { toast } = useToast()

  useEffect(() => {
    if (profile) {
      setNewProduct(prev => ({ ...prev, tax_rate: profile.default_vat || 18 }))
    }
  }, [profile])

  useEffect(() => {
    if (activeCompanyId) {
      fetchProducts()
    }
  }, [activeCompanyId])

  const fetchProducts = async () => {
    if (!activeCompanyId) return
    setLoading(true)
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('profile_id', activeCompanyId)
      .order('name')
    
    if (!error) setProducts(data || [])
    setLoading(false)
  }

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!activeCompanyId) return
    setIsSubmitting(true)

    const productData = {
      ...newProduct,
      profile_id: activeCompanyId
    }

    if (editingProduct) {
      const { error } = await supabase
        .from('products')
        .update(productData)
        .eq('id', editingProduct.id)

        if (!error) {
          toast('Produit mis à jour avec succès')
          
          const { data: { user } } = await supabase.auth.getUser()
          if (user) {
            await logActivity({
              profile_id: activeCompanyId,
              user_id: user.id,
              action: 'Modification Produit',
              entity_type: 'product',
              entity_id: editingProduct.id,
              details: `Mise à jour de ${newProduct.name}`
            })
          }

          setIsModalOpen(false)
          setEditingProduct(null)
          resetForm()
          fetchProducts()
        } else {
          toast('Erreur lors de la mise à jour', 'error')
        }
      } else {
        const { data, error } = await supabase
          .from('products')
          .insert([productData])
          .select()
          .single()

        if (!error && data) {
          toast('Produit ajouté au catalogue')
          
          const { data: { user } } = await supabase.auth.getUser()
          if (user) {
            await logActivity({
              profile_id: activeCompanyId,
              user_id: user.id,
              action: 'Création Produit',
              entity_type: 'product',
              entity_id: data.id,
              details: `Nouveau produit : ${newProduct.name}`
            })
          }

          setIsModalOpen(false)
          resetForm()
          fetchProducts()
        } else {
          toast('Erreur lors de l\'ajout', 'error')
        }
      }
    setIsSubmitting(false)
  }

  const resetForm = () => {
    setNewProduct({ 
      name: '', 
      description: '', 
      unit_price: 0, 
      unit: 'unité', 
      tax_rate: 20, 
      category: '' 
    })
    setEditingProduct(null)
  }

  const handleDeleteProduct = async () => {
    if (!productToDelete) return

    const { error } = await supabase
      .from('products')
      .delete()
      .eq('id', productToDelete.id)

    if (!error) {
      toast('Produit supprimé du catalogue')
      
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        await logActivity({
          profile_id: activeCompanyId,
          user_id: user.id,
          action: 'Suppression Produit',
          entity_type: 'product',
          entity_id: productToDelete.id,
          details: `Suppression de ${productToDelete.name}`
        })
      }

      setProducts(products.filter(p => p.id !== productToDelete.id))
      setProductToDelete(null)
    } else {
      toast('Erreur lors de la suppression', 'error')
    }
  }

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.category?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const uniqueCategories = Array.from(new Set(products.map(p => p.category).filter(Boolean)))

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-sky-600 mb-1">
            <Package size={20} className="fill-sky-100 dark:fill-sky-500/10" />
            <span className="text-xs font-black uppercase tracking-widest">Catalogue</span>
          </div>
          <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white">Produits & Services</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">Gérez votre offre commerciale pour facturer plus rapidement.</p>
        </div>
        
          <div className="flex items-center gap-2">
             <div className="flex items-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-1 shadow-sm">
              <button 
                onClick={() => setViewMode('list')}
                className={cn(
                  "p-1.5 rounded-lg transition-all",
                  viewMode === 'list' ? "bg-slate-100 dark:bg-slate-800 text-sky-600 shadow-sm" : "text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                )}
              >
                <List size={18} />
              </button>
              <button 
                onClick={() => setViewMode('grid')}
                className={cn(
                  "p-1.5 rounded-lg transition-all",
                  viewMode === 'grid' ? "bg-slate-100 dark:bg-slate-800 text-sky-600 shadow-sm" : "text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                )}
              >
                <LayoutGrid size={18} />
              </button>
            </div>
            
            <button 
              onClick={() => { resetForm(); setIsModalOpen(true); }}
              className="flex items-center gap-2 bg-sky-600 hover:bg-sky-700 text-slate-950 px-5 py-2.5 rounded-xl font-black text-sm transition-all shadow-lg shadow-sky-600/20 active:scale-95 shrink-0"
            >
              <Plus size={18} strokeWidth={3} />
              Nouveau Produit
            </button>
          </div>
      </div>

      {/* Search & Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-8">
        <div className="lg:col-span-3 relative group">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-slate-400 group-focus-within:text-sky-500 transition-colors" />
          </div>
          <input
            type="text"
            placeholder="Rechercher par nom ou catégorie..."
            className="block w-full pl-11 pr-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-4 focus:ring-sky-500/10 focus:border-sky-500 transition-all shadow-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-50 dark:bg-emerald-500/10 rounded-xl flex items-center justify-center text-emerald-600">
              <Database size={20} />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Total</p>
              <p className="text-lg font-black text-slate-900 dark:text-white leading-none">{products.length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 bg-white/50 dark:bg-slate-900/50 rounded-3xl border border-dashed border-slate-200 dark:border-slate-800">
          <Loader2 className="h-10 w-10 text-sky-600 animate-spin mb-4" />
          <p className="text-slate-500 font-bold">Chargement de votre catalogue...</p>
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="text-center py-20 bg-white dark:bg-slate-900 rounded-3xl border border-dashed border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="w-20 h-20 bg-slate-50 dark:bg-slate-800/50 rounded-full flex items-center justify-center mx-auto mb-4">
            <Package size={40} className="text-slate-300" />
          </div>
          <h3 className="text-xl font-black text-slate-900 dark:text-white mb-2">Votre catalogue est vide</h3>
          <p className="text-slate-500 dark:text-slate-400 mb-8 max-w-sm mx-auto">
            Ajoutez vos produits ou services récurrents pour générer des factures en quelques secondes.
          </p>
            <button 
              onClick={() => { resetForm(); setIsModalOpen(true); }}
              className="inline-flex items-center gap-2 bg-sky-600 hover:bg-sky-700 text-slate-950 px-6 py-3 rounded-2xl font-black transition-all shadow-lg shadow-sky-600/20 active:scale-95"
            >
              <Plus size={20} strokeWidth={3} />
              Créer mon premier produit
            </button>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <AnimatePresence mode='popLayout'>
            {filteredProducts.map((product) => (
              <motion.div
                key={product.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="group bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 hover:border-sky-500/50 dark:hover:border-sky-500/50 hover:shadow-xl hover:shadow-sky-500/5 transition-all relative overflow-hidden"
              >
                <div className="flex flex-col h-full">
                  <div className="flex items-start justify-between mb-3">
                    <div className="w-10 h-10 bg-slate-50 dark:bg-slate-800 rounded-xl flex items-center justify-center text-slate-400 group-hover:bg-sky-50 dark:group-hover:bg-sky-500/10 group-hover:text-sky-600 transition-colors">
                      <Tag size={20} />
                    </div>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => { setEditingProduct(product); setNewProduct({ ...product }); setIsModalOpen(true); }}
                        className="p-1.5 hover:bg-sky-50 dark:hover:bg-sky-500/10 text-slate-400 hover:text-sky-600 rounded-lg transition-colors"
                      >
                        <Edit3 size={16} />
                      </button>
                      <button 
                        onClick={() => setProductToDelete(product)}
                        className="p-1.5 hover:bg-rose-50 dark:hover:bg-rose-500/10 text-slate-400 hover:text-rose-600 rounded-lg transition-colors"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      {product.category && (
                        <span className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-[10px] font-black uppercase text-slate-500 rounded-md">
                          {product.category}
                        </span>
                      )}
                    </div>
                    <h3 className="font-black text-slate-900 dark:text-white line-clamp-1 group-hover:text-sky-600 transition-colors">{product.name}</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mt-1 leading-relaxed">
                      {product.description || 'Aucune description'}
                    </p>
                  </div>
                  
                  <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                      <div className="flex flex-col">
                        <span className="text-[10px] font-black uppercase text-slate-400">Prix Unitaire</span>
                        <span className="text-base font-black text-sky-600">
                          {formatCurrency(product.unit_price, profile?.currency || 'XOF')}
                          <span className="text-[10px] text-slate-400 ml-1">/{product.unit}</span>
                        </span>
                      </div>

                    <div className="flex flex-col items-end">
                      <span className="text-[10px] font-black uppercase text-slate-400">TVA</span>
                      <span className="text-xs font-bold text-slate-600 dark:text-slate-300">{product.tax_rate}%</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800">
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-400">Produit / Service</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-400">Catégorie</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-400">Prix Unitaire</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-400">TVA</th>
                <th className="px-6 py-4 text-right text-[10px] font-black uppercase tracking-widest text-slate-400">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredProducts.map((product) => (
                <tr key={product.id} className="group hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                  <td className="px-6 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-slate-100 dark:bg-slate-800 rounded-lg flex items-center justify-center text-slate-400 shrink-0">
                        <Tag size={16} />
                      </div>
                      <div>
                        <p className="font-black text-slate-900 dark:text-white group-hover:text-sky-600 transition-colors">{product.name}</p>
                        <p className="text-[11px] text-slate-500 line-clamp-1">{product.description}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-3">
                    {product.category ? (
                      <span className="px-2 py-0.5 bg-sky-50 dark:bg-sky-500/10 text-[10px] font-black uppercase text-sky-600 rounded-md">
                        {product.category}
                      </span>
                    ) : '-'}
                  </td>
                    <td className="px-6 py-3 font-black text-slate-700 dark:text-slate-300 text-xs">
                      {formatCurrency(product.unit_price, profile?.currency || 'XOF')}
                      <span className="text-[10px] text-slate-400 ml-1 font-normal">/{product.unit}</span>
                    </td>

                  <td className="px-6 py-3 font-bold text-slate-500">
                    {product.tax_rate}%
                  </td>
                  <td className="px-6 py-3">
                    <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => { setEditingProduct(product); setNewProduct({ ...product }); setIsModalOpen(true); }}
                        className="p-1.5 hover:bg-sky-100 dark:hover:bg-sky-500/20 text-sky-600 rounded-lg transition-colors"
                      >
                        <Edit3 size={16} />
                      </button>
                      <button 
                        onClick={() => setProductToDelete(product)}
                        className="p-1.5 hover:bg-rose-100 dark:hover:bg-rose-500/20 text-rose-600 rounded-lg transition-colors"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Product Modal */}
      <Modal 
        isOpen={isModalOpen} 
        onClose={() => { setIsModalOpen(false); setEditingProduct(null); resetForm(); }}
        title={editingProduct ? "Modifier le produit" : "Nouveau produit / service"}
      >
        <form onSubmit={handleSaveProduct} className="space-y-4">
          <div className="grid grid-cols-2 gap-x-4 gap-y-3">
            <div className="col-span-2">
              <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1 ml-1">Nom du produit/service *</label>
              <input
                type="text"
                required
                className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-sky-500 outline-none transition-all text-sm font-bold"
                value={newProduct.name}
                onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                placeholder="Ex: Coaching Premium, Licence..."
              />
            </div>
            
            <div className="col-span-1">
              <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1 ml-1">Catégorie</label>
              <input
                list="category-list"
                type="text"
                className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-sky-500 outline-none transition-all text-sm font-bold"
                value={newProduct.category}
                onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                placeholder="Saisir ou choisir..."
              />
              <datalist id="category-list">
                {uniqueCategories.map(cat => (
                  <option key={cat} value={cat} />
                ))}
              </datalist>
            </div>
            <div className="col-span-1">
              <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1 ml-1">Unité</label>
              <input
                type="text"
                className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-sky-500 outline-none transition-all text-sm font-bold"
                value={newProduct.unit}
                onChange={(e) => setNewProduct({ ...newProduct, unit: e.target.value })}
                placeholder="Ex: unité, heure..."
              />
            </div>

            <div className="col-span-1">
              <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1 ml-1">Prix (HT) *</label>
              <div className="relative">
                <input
                  type="number"
                  step="0.01"
                  required
                  className="w-full pl-4 pr-10 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-sky-500 outline-none transition-all text-sm font-bold"
                  value={newProduct.unit_price}
                  onChange={(e) => setNewProduct({ ...newProduct, unit_price: parseFloat(e.target.value) })}
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-black text-slate-400">
                  {profile?.currency || 'XOF'}
                </span>
              </div>
            </div>
            <div className="col-span-1">
              <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1 ml-1">TVA (%)</label>
              <input
                type="number"
                className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-sky-500 outline-none transition-all text-sm font-bold"
                value={newProduct.tax_rate}
                onChange={(e) => setNewProduct({ ...newProduct, tax_rate: parseFloat(e.target.value) })}
              />
            </div>

            <div className="col-span-2">
              <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1 ml-1">Description (Optionnel)</label>
              <textarea
                className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-sky-500 outline-none transition-all h-16 resize-none text-xs font-medium"
                value={newProduct.description}
                onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                placeholder="Apparaîtra sur la facture..."
              />
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={() => { setIsModalOpen(false); setEditingProduct(null); resetForm(); }}
              className="flex-1 px-6 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-xl font-bold transition-all text-[10px] uppercase tracking-widest"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-[2] px-8 py-2.5 bg-sky-600 hover:bg-sky-700 text-slate-950 rounded-xl font-black transition-all shadow-lg shadow-sky-600/20 flex items-center justify-center gap-2 text-[10px] uppercase tracking-widest"
            >
              {isSubmitting ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                editingProduct ? 'Mettre à jour' : 'Ajouter au catalogue'
              )}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal 
        isOpen={!!productToDelete} 
        onClose={() => setProductToDelete(null)}
        title="Supprimer du catalogue"
      >
        <div className="text-center p-4">
          <div className="w-16 h-16 bg-rose-50 dark:bg-rose-500/10 rounded-full flex items-center justify-center mx-auto mb-4 text-rose-600">
            <Trash2 size={30} />
          </div>
          <h3 className="text-xl font-black text-slate-900 dark:text-white mb-2">Êtes-vous sûr ?</h3>
          <p className="text-slate-500 dark:text-slate-400 mb-8">
            Vous êtes sur le point de supprimer <span className="font-black text-slate-900 dark:text-white">"{productToDelete?.name}"</span>. 
            Cette action est irréversible.
          </p>
          <div className="flex gap-3">
            <button
              onClick={() => setProductToDelete(null)}
              className="flex-1 px-6 py-3 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-xl font-bold transition-all"
            >
              Garder
            </button>
            <button
              onClick={handleDeleteProduct}
              className="flex-1 px-6 py-3 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-black transition-all shadow-lg shadow-rose-600/20"
            >
              Supprimer
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
