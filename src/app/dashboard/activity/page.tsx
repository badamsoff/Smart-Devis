'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase'
import { Clock, User, FileText, Briefcase, ChevronRight, Search, Filter, ArrowLeft, Trash2, Zap, Smartphone, Globe, Shield } from 'lucide-react'
import Link from 'next/link'
import { useProfile } from '@/components/ProfileProvider'
import { cn } from '@/lib/utils'
import { motion } from 'framer-motion'

export default function ActivityPage() {
  const { activeCompanyId, role } = useProfile()
  const [logs, setLogs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const supabase = createClient()

  useEffect(() => {
    if (activeCompanyId && role === 'admin') {
      fetchLogs()
    } else if (activeCompanyId && role !== 'admin') {
      setLoading(false)
    }
  }, [activeCompanyId, role])

    const fetchLogs = async () => {
      setLoading(true)
      const { data, error } = await supabase
        .from('activity_logs')
        .select('*, profiles(full_name, email)')
        .eq('profile_id', activeCompanyId)
        .order('created_at', { ascending: false })
        .limit(100)
      
      if (!error) setLogs(data || [])
      else console.error('Error fetching logs:', error)
      setLoading(false)
    }

    if (role !== 'admin' && !loading) {
      return (
        <div className="py-24 flex flex-col items-center justify-center gap-6">
          <Shield size={64} className="text-red-500 opacity-20" />
          <h2 className="text-2xl font-black uppercase tracking-tight">Accès Restreint</h2>
          <p className="text-slate-500 font-medium italic">Seuls les administrateurs peuvent consulter le journal d'audit.</p>
          <Link href="/dashboard" className="px-8 py-4 bg-slate-900 text-white font-black rounded-2xl text-[10px] uppercase tracking-widest">Retour au Dashboard</Link>
        </div>
      )
    }

    const filteredLogs = logs.filter(log => {
      const detailsStr = typeof log.details === 'object' ? JSON.stringify(log.details) : String(log.details || '')
      return (
        log.action?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        detailsStr.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.profiles?.full_name?.toLowerCase().includes(searchTerm.toLowerCase())
      )
    })


  const getIcon = (type: string) => {
    switch (type) {
      case 'invoice': return <FileText size={16} />
      case 'quote': return <FileText size={16} className="text-amber-500" />
      case 'client': return <User size={16} />
      case 'product': return <Briefcase size={16} />
      default: return <Clock size={16} />
    }
  }

  return (
    <div className="max-w-6xl mx-auto space-y-12 pb-24">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-8">
        <div className="space-y-4">
          <Link href="/dashboard/settings" className="inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-sky-600 transition-colors">
            <ArrowLeft size={14} /> Retour aux paramètres
          </Link>
          <h1 className="text-4xl font-black tracking-tight">Journal d'Audit</h1>
          <p className="text-slate-500 font-medium italic">Traçabilité complète des opérations effectuées par votre équipe.</p>
        </div>
      </header>

      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-4 rounded-[2.5rem] shadow-sm flex flex-col lg:flex-row gap-4 items-center">
        <div className="flex-1 relative group w-full">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-sky-600 transition-colors" size={18} />
          <input 
            type="text" 
            placeholder="Rechercher une action, un utilisateur ou un détail..."
            className="w-full pl-14 pr-6 py-3.5 bg-slate-50 dark:bg-slate-800 border-none rounded-2xl focus:ring-2 focus:ring-sky-600/20 font-medium text-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div className="py-24 flex flex-col items-center justify-center gap-6">
          <div className="w-16 h-16 border-4 border-slate-200 border-t-sky-600 rounded-full animate-spin" />
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Lecture des archives sécurisées...</p>
        </div>
      ) : filteredLogs.length > 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-[3rem] shadow-sm overflow-hidden">
          <div className="divide-y divide-slate-50 dark:divide-slate-800">
            {filteredLogs.map((log) => (
              <div key={log.id} className="p-6 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-all group">
                <div className="flex items-start gap-6">
                  <div className={cn(
                    "w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-sm transition-transform group-hover:scale-110",
                    log.action.includes('Suppression') ? "bg-red-50 text-red-500" : 
                    log.action.includes('Création') ? "bg-emerald-50 text-emerald-500" : 
                    "bg-sky-50 text-sky-600"
                  )}>
                    {getIcon(log.entity_type)}
                  </div>
                  
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center justify-between">
                      <p className="font-black text-sm uppercase tracking-tight">{log.action}</p>
                      <span className="text-[10px] font-bold text-slate-400">{new Date(log.created_at).toLocaleString('fr-FR')}</span>
                    </div>
                      <p className="text-sm text-slate-600 dark:text-slate-400 font-medium">
                        {typeof log.details === 'string' ? log.details : 
                         log.details?.number ? `Document #${log.details.number}` :
                         log.details?.name ? `Client: ${log.details.name}` :
                         JSON.stringify(log.details)}
                      </p>

                    <div className="flex items-center gap-3 pt-2">
                      <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-slate-400">
                        <User size={12} />
                        {log.profiles?.full_name || 'Système'}
                      </div>
                      <div className="w-1 h-1 rounded-full bg-slate-200" />
                      <div className="text-[10px] font-bold text-slate-400 italic">
                        {log.profiles?.email}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="py-32 text-center space-y-6 border-2 border-dashed border-slate-100 dark:border-slate-800 rounded-[3rem]">
          <Clock size={64} className="mx-auto text-slate-100" />
          <p className="text-slate-400 font-bold italic">Aucune activité enregistrée pour le moment.</p>
        </div>
      )}
    </div>
  )
}
