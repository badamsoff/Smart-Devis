'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase'
import { 
  Plus, 
  Search, 
  Filter, 
  Trash2, 
  Camera, 
  Upload, 
  FileText, 
  DollarSign, 
  Calendar,
  Zap,
  CheckCircle2,
  Activity,
  ArrowRight,
  ChevronRight,
  TrendingDown,
  Info,
  Scan,
  MoreVertical,
  XCircle
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useProfile } from '@/components/ProfileProvider'
import { cn, formatCurrency, getCurrencySymbol } from '@/lib/utils'

export default function ExpensesPage() {
  const { activeCompanyId, profile } = useProfile()
  const [expenses, setExpenses] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [scanning, setScanning] = useState(false)
  const [addingExpense, setAddingExpense] = useState(false)
  const [newExpense, setNewExpense] = useState<any>({
    merchant: '',
    amount: '',
    date: new Date().toISOString().split('T')[0],
    category: 'Other',
    description: '',
      status: 'paid'
    })
    const supabase = createClient()
    const currency = profile?.currency || 'XOF'
    const totalExpenses = expenses.reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0)


  useEffect(() => {
    if (activeCompanyId) {
      fetchExpenses()
    }
  }, [activeCompanyId])

  const fetchExpenses = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('expenses')
      .select('*')
      .eq('user_id', activeCompanyId)
      .order('date', { ascending: false })
    
    if (!error) setExpenses(data || [])
    setLoading(false)
  }

  const handleOcr = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setScanning(true)
    setAddingExpense(true)
    
    const reader = new FileReader()
    reader.readAsDataURL(file)
    reader.onload = async () => {
      const base64 = reader.result as string
      
      try {
        const response = await fetch('/api/ocr', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ image: base64 })
        })
        
        const ocrData = await response.json()
        if (ocrData && !ocrData.error) {
          setNewExpense({
            ...newExpense,
            merchant: ocrData.merchant || '',
            amount: ocrData.total_amount || '',
            date: ocrData.date || new Date().toISOString().split('T')[0],
            category: ocrData.category || 'Other',
            description: ocrData.description || ''
          })
        }
      } catch (err) {
        console.error("OCR failed", err)
      } finally {
        setScanning(false)
      }
    }
  }

  const saveExpense = async () => {
    if (!newExpense.amount || !newExpense.merchant) return

    const { error } = await supabase
      .from('expenses')
      .insert([{
        ...newExpense,
        user_id: activeCompanyId,
        amount: parseFloat(newExpense.amount)
      }])

    if (!error) {
      setAddingExpense(false)
      fetchExpenses()
    }
  }

  const deleteExpense = async (id: string) => {
    const { error } = await supabase
      .from('expenses')
      .delete()
      .eq('id', id)

    if (!error) {
      setExpenses(expenses.filter(e => e.id !== id))
    }
  }

  if (loading) {

    return (
      <div className="flex flex-col items-center justify-center py-64 gap-6">
        <div className="w-16 h-16 border-4 border-slate-200 border-t-sky-600 rounded-full animate-spin"></div>
        <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">Chargement de vos dépenses...</p>
      </div>
    )
  }

  return (
    <div className="space-y-12 pb-24">
       <header className="flex flex-col md:flex-row md:items-end justify-between gap-8">
          <div>
             <h1 className="text-4xl font-black tracking-tight mb-2">Dépenses & Achats</h1>
             <p className="text-slate-500 font-medium italic">Suivez vos sorties d'argent et scannez vos reçus par IA.</p>
          </div>
          <div className="flex items-center gap-4">
             <div className="relative group">
               <input 
                 type="file" 
                 accept="image/*" 
                 onChange={handleOcr}
                 className="hidden" 
                 id="ocr-upload" 
               />
               <label 
                 htmlFor="ocr-upload"
                 className="px-6 py-4 bg-slate-950 text-white font-black rounded-2xl hover:bg-slate-800 transition-all shadow-xl shadow-slate-950/20 flex items-center gap-3 text-sm cursor-pointer group"
               >
                 <Scan size={20} className="group-hover:rotate-90 transition-transform" />
                 Scanner par IA
               </label>
             </div>
                 <button 
                   onClick={() => setAddingExpense(true)}
                   className="px-6 py-4 bg-sky-600 text-slate-950 font-black rounded-2xl hover:bg-sky-500 transition-all shadow-xl shadow-sky-600/20 flex items-center gap-3 text-sm"
                 >
                   <Plus size={20} />
                   Saisie Manuelle
                 </button>

          </div>
       </header>

       {/* Quick Stats */}
       <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm flex items-center gap-6 group hover:border-red-500/50 transition-all">
             <div className="w-14 h-14 bg-red-50 dark:bg-red-950/20 rounded-2xl flex items-center justify-center text-red-500 group-hover:scale-110 transition-transform">
                <TrendingDown size={28} />
             </div>
               <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Dépenses Totales</p>
                  <h4 className="text-3xl font-black tracking-tight">{formatCurrency(totalExpenses, currency)}</h4>
               </div>
            </div>


          <div className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm flex items-center gap-6 group hover:border-sky-600/50 transition-all">
             <div className="w-14 h-14 bg-sky-50 dark:bg-sky-950/20 rounded-2xl flex items-center justify-center text-sky-600 group-hover:scale-110 transition-transform">
                <Camera size={28} />
             </div>
             <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Reçus par IA</p>
                <h4 className="text-3xl font-black tracking-tight">Actif</h4>
             </div>
          </div>

          <div className="bg-slate-900 text-white p-8 rounded-[2.5rem] shadow-2xl flex items-center justify-between group overflow-hidden relative">
             <div className="absolute -right-4 -bottom-4 opacity-10 group-hover:scale-110 transition-transform">
                <Zap size={120} />
             </div>
             <div className="relative z-10">
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Rentabilité</p>
                <h4 className="text-2xl font-black tracking-tight flex items-center gap-2">
                   Calculée via IA
                   <CheckCircle2 size={18} className="text-emerald-500" />
                </h4>
             </div>
          </div>
       </div>

       {/* Expenses Table */}
       <section className="bg-white dark:bg-slate-900 rounded-[3rem] border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
             <table className="w-full text-left">
                <thead>
                   <tr className="border-b border-slate-50 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
                      <th className="px-10 py-6 text-[10px] font-black uppercase tracking-widest text-slate-400">Marchand & Date</th>
                      <th className="px-10 py-6 text-[10px] font-black uppercase tracking-widest text-slate-400">Catégorie</th>
                      <th className="px-10 py-6 text-[10px] font-black uppercase tracking-widest text-slate-400">Description</th>
                      <th className="px-10 py-6 text-[10px] font-black uppercase tracking-widest text-slate-400 text-right">Montant</th>
                      <th className="px-10 py-6 text-[10px] font-black uppercase tracking-widest text-slate-400"></th>
                   </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                   {expenses.map((expense) => (
                      <tr key={expense.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors group">
                         <td className="px-10 py-8">
                            <div className="flex items-center gap-4">
                               <div className="w-10 h-10 bg-slate-100 dark:bg-slate-800 rounded-xl flex items-center justify-center text-slate-400 group-hover:bg-white dark:group-hover:bg-slate-700 transition-all shadow-sm">
                                  <FileText size={18} />
                               </div>
                               <div>
                                  <p className="font-bold text-sm leading-none mb-1">{expense.merchant}</p>
                                  <p className="text-xs text-slate-400 font-medium italic">{new Date(expense.date).toLocaleDateString('fr-FR')}</p>
                               </div>
                            </div>
                         </td>
                         <td className="px-10 py-8">
                            <span className="px-3 py-1 bg-slate-100 dark:bg-slate-800 rounded-full text-[10px] font-black uppercase tracking-widest text-slate-500 group-hover:bg-sky-50 dark:group-hover:bg-sky-950/30 group-hover:text-sky-600 transition-all">
                               {expense.category}
                            </span>
                         </td>
                           <td className="px-10 py-8">
                              <p className="text-sm text-slate-500 font-medium line-clamp-1 max-w-xs">{expense.description || '—'}</p>
                           </td>
                           <td className="px-10 py-8 text-right font-black text-slate-900 dark:text-white">
                              {formatCurrency(expense.amount, currency)}
                           </td>
                           <td className="px-10 py-8 text-right opacity-0 group-hover:opacity-100 transition-opacity">

                            <button 
                               onClick={() => deleteExpense(expense.id)}
                               className="p-3 bg-red-50 dark:bg-red-950/20 text-red-500 rounded-xl hover:bg-red-500 hover:text-white transition-all shadow-lg shadow-red-500/10"
                            >
                               <Trash2 size={16} />
                            </button>
                         </td>
                      </tr>
                   ))}
                </tbody>
             </table>
          </div>
       </section>

       {/* Add Expense Modal */}
       <AnimatePresence>
          {addingExpense && (
             <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => !scanning && setAddingExpense(false)}
                  className="absolute inset-0 bg-slate-950/40 backdrop-blur-sm"
                />
                <motion.div 
                  initial={{ scale: 0.9, opacity: 0, y: 20 }}
                  animate={{ scale: 1, opacity: 1, y: 0 }}
                  exit={{ scale: 0.9, opacity: 0, y: 20 }}
                  className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-[3rem] shadow-2xl overflow-hidden border border-slate-100 dark:border-slate-800"
                >
                  {scanning && (
                     <div className="absolute inset-0 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md z-10 flex flex-col items-center justify-center gap-6">
                        <div className="relative">
                           <div className="w-24 h-24 border-4 border-slate-100 border-t-sky-600 rounded-full animate-spin" />
                           <Scan size={32} className="absolute inset-0 m-auto text-sky-600 animate-pulse" />
                        </div>
                        <div className="text-center space-y-1">
                           <h3 className="text-xl font-black">Analyse par l'IA...</h3>
                           <p className="text-slate-500 text-sm font-medium italic">Gemini extrait les données de votre reçu.</p>
                        </div>
                     </div>
                  )}

                  <div className="p-10 space-y-8">
                     <header className="flex items-center justify-between">
                        <div>
                           <h2 className="text-2xl font-black tracking-tight">Nouvelle Dépense</h2>
                           <p className="text-slate-500 text-sm font-medium italic">Remplissez les informations de votre achat.</p>
                        </div>
                        <button onClick={() => setAddingExpense(false)} className="p-3 bg-slate-50 dark:bg-slate-800 rounded-2xl text-slate-400 hover:text-slate-950 dark:hover:text-white transition-all">
                           <XCircle size={20} />
                        </button>
                     </header>

                     <div className="space-y-6">
                        <div className="grid grid-cols-2 gap-6">
                           <div className="space-y-2">
                              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Marchand</label>
                              <input 
                                type="text" 
                                value={newExpense.merchant}
                                onChange={(e) => setNewExpense({ ...newExpense, merchant: e.target.value })}
                                className="w-full px-5 py-4 bg-slate-50 dark:bg-slate-800/50 border-none rounded-2xl focus:ring-2 focus:ring-sky-600/20 font-bold text-sm"
                                placeholder="Amazon, Starbucks..."
                              />
                           </div>
                           <div className="space-y-2">
                              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Montant</label>
                              <div className="relative">
                                    <input 
                                      type="number" 
                                      value={newExpense.amount}
                                      onChange={(e) => setNewExpense({ ...newExpense, amount: e.target.value })}
                                      className="w-full pl-5 pr-10 py-4 bg-slate-50 dark:bg-slate-800/50 border-none rounded-2xl focus:ring-2 focus:ring-sky-600/20 font-bold text-sm"
                                      placeholder="0.00"
                                   />
                                   <span className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs">{getCurrencySymbol(currency)}</span>
                                </div>

                           </div>
                        </div>

                        <div className="grid grid-cols-2 gap-6">
                           <div className="space-y-2">
                              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Date</label>
                              <input 
                                type="date" 
                                value={newExpense.date}
                                onChange={(e) => setNewExpense({ ...newExpense, date: e.target.value })}
                                className="w-full px-5 py-4 bg-slate-50 dark:bg-slate-800/50 border-none rounded-2xl focus:ring-2 focus:ring-sky-600/20 font-bold text-sm"
                              />
                           </div>
                           <div className="space-y-2">
                              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Catégorie</label>
                              <select 
                                value={newExpense.category}
                                onChange={(e) => setNewExpense({ ...newExpense, category: e.target.value })}
                                className="w-full px-5 py-4 bg-slate-50 dark:bg-slate-800/50 border-none rounded-2xl focus:ring-2 focus:ring-sky-600/20 font-bold text-sm appearance-none"
                              >
                                 <option value="Food">🍔 Restauration</option>
                                 <option value="Travel">✈️ Voyage</option>
                                 <option value="Office">🏢 Bureau</option>
                                 <option value="Software">💻 Logiciel / SaaS</option>
                                 <option value="Other">📦 Autre</option>
                              </select>
                           </div>
                        </div>

                        <div className="space-y-2">
                           <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Description (Optionnel)</label>
                           <textarea 
                             value={newExpense.description}
                             onChange={(e) => setNewExpense({ ...newExpense, description: e.target.value })}
                             rows={3}
                             className="w-full px-5 py-4 bg-slate-50 dark:bg-slate-800/50 border-none rounded-2xl focus:ring-2 focus:ring-sky-600/20 font-bold text-sm"
                             placeholder="Note interne..."
                           />
                        </div>
                     </div>

                     <div className="pt-4 flex gap-4">
                        <button 
                          onClick={() => setAddingExpense(false)}
                          className="flex-1 py-5 bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white font-black rounded-2xl hover:bg-slate-200 transition-all text-sm"
                        >
                           Annuler
                        </button>
                            <button 
                              onClick={saveExpense}
                              className="flex-[2] py-5 bg-sky-600 text-slate-950 font-black rounded-2xl hover:bg-sky-500 transition-all shadow-xl shadow-sky-600/20 text-sm"
                            >
                               Enregistrer la dépense
                            </button>

                     </div>
                  </div>
                </motion.div>
             </div>
          )}
       </AnimatePresence>
    </div>
  )
}
