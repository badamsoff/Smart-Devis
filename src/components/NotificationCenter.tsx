'use client'

import React, { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { Bell, BellRing, CheckCircle2, Info, AlertTriangle, XCircle, Trash2, Check, ExternalLink, Loader2, Sparkles } from 'lucide-react'
import { createClient } from '@/lib/supabase'
import { cn } from '@/lib/utils'
import { motion, AnimatePresence } from 'framer-motion'

export function NotificationCenter({ userId }: { userId: string }) {
  const [isOpen, setIsOpen] = useState(false)
  const [notifications, setNotifications] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const supabase = createClient()

  const formatDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr)
      const now = new Date()
      const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000)
      
      if (diffInSeconds < 60) return "À l'instant"
      if (diffInSeconds < 3600) return `Il y a ${Math.floor(diffInSeconds / 60)} min`
      if (diffInSeconds < 86400) return `Il y a ${Math.floor(diffInSeconds / 3600)} h`
      return date.toLocaleDateString('fr-FR')
    } catch (e) {
      return dateStr
    }
  }

  useEffect(() => {
    if (!userId) return

    const fetchNotifications = async () => {
      const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(10)
      
      if (!error) setNotifications(data || [])
      setLoading(false)
    }

    fetchNotifications()

    // Subscribe to new notifications
    const channel = supabase
      .channel('public:notifications')
      .on('postgres_changes', { 
        event: 'INSERT', 
        schema: 'public', 
        table: 'notifications',
        filter: `user_id=eq.${userId}` 
      }, (payload) => {
        setNotifications(prev => [payload.new, ...prev].slice(0, 10))
      })
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [userId])

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const markAsRead = async (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n))
    await supabase.from('notifications').update({ read: true }).eq('id', id)
  }

  const markAllAsRead = async () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })))
    await supabase.from('notifications').update({ read: true }).eq('user_id', userId).eq('read', false)
  }

    const deleteNotification = async (id: string) => {
      setNotifications(prev => prev.filter(n => n.id !== id))
      await supabase.from('notifications').delete().eq('id', id)
    }

    const handleInvitation = async (notificationId: string, teamMemberId: string, accept: boolean) => {
      try {
        if (accept) {
          // 1. Fetch team member data to get the profile_id (company)
          const { data: memberData } = await supabase
            .from('team_members')
            .select('profile_id')
            .eq('id', teamMemberId)
            .single()

          // 2. Update team member status
          const { error } = await supabase
            .from('team_members')
            .update({ status: 'active', user_id: userId })
            .eq('id', teamMemberId)
          
          if (error) {
            console.error('Update team_member error:', error)
            throw error
          }

          // 3. Set active company ID in local storage
          if (memberData?.profile_id) {
            localStorage.setItem('activeCompanyId', memberData.profile_id)
          }
          
          await supabase.from('notifications').update({ 
            title: 'Invitation Acceptée',
            message: 'Vous avez rejoint l\'équipe avec succès.',
            type: 'success',
            read: true,
            metadata: null 
          }).eq('id', notificationId)
          
          // Force profile refresh to update team context
          window.location.reload()
        } else {
          const { error } = await supabase
            .from('team_members')
            .update({ status: 'rejected' })
            .eq('id', teamMemberId)
          
          if (error) throw error
          
          await supabase.from('notifications').update({ 
            title: 'Invitation Refusée',
            message: 'L\'invitation a été déclinée.',
            type: 'error',
            read: true,
            metadata: null 
          }).eq('id', notificationId)
        }
        
        // Refresh local notifications
        const { data } = await supabase
          .from('notifications')
          .select('*')
          .eq('user_id', userId)
          .order('created_at', { ascending: false })
          .limit(10)
        
        if (data) setNotifications(data)
      } catch (err) {
        console.error('Error handling invitation:', err)
      }
    }

    const unreadCount = notifications.filter(n => !n.read).length


  return (
    <div className="relative" ref={dropdownRef}>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "p-2.5 rounded-xl transition-all relative group",
          isOpen ? "bg-sky-50 dark:bg-sky-500/10 text-sky-600 dark:text-sky-400" : "text-slate-400 hover:text-sky-600 dark:hover:text-sky-400 hover:bg-slate-50 dark:hover:bg-sky-500/10"
        )}
      >
        {unreadCount > 0 ? (
          <BellRing size={20} className="animate-pulse" />
        ) : (
          <Bell size={20} />
        )}
        
        {unreadCount > 0 && (
          <span className="absolute top-2 right-2 w-4 h-4 bg-red-500 border-2 border-white dark:border-slate-950 rounded-full flex items-center justify-center text-[8px] font-black text-white">
            {unreadCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="absolute top-full right-0 mt-4 w-96 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[2rem] shadow-2xl z-[100] overflow-hidden"
          >
            <div className="p-6 border-b border-slate-50 dark:border-slate-800 flex items-center justify-between">
              <h3 className="font-black text-sm uppercase tracking-widest">Centre de contrôle</h3>
              {unreadCount > 0 && (
                <button 
                  onClick={markAllAsRead}
                  className="text-[10px] font-black text-sky-600 hover:underline uppercase tracking-widest"
                >
                  Tout lire
                </button>
              )}
            </div>

            <div className="max-h-[400px] overflow-y-auto custom-scrollbar">
              {loading ? (
                <div className="py-12 flex flex-col items-center justify-center gap-4">
                  <Loader2 className="animate-spin text-slate-300" size={32} />
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Analyse du réseau...</p>
                </div>
              ) : notifications.length > 0 ? (
                <div className="divide-y divide-slate-50 dark:divide-slate-800">
                  {notifications.map((n) => (
                    <div 
                      key={n.id} 
                      className={cn(
                        "p-5 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-all group relative",
                        !n.read && "bg-sky-50/30 dark:bg-sky-500/5"
                      )}
                    >
                      <div className="flex gap-4">
                        <div className={cn(
                          "w-10 h-10 rounded-xl flex items-center justify-center shrink-0",
                          n.type === 'success' ? "bg-emerald-50 dark:bg-emerald-950/30 text-emerald-500" :
                          n.type === 'warning' ? "bg-amber-50 dark:bg-amber-950/30 text-amber-500" :
                          n.type === 'error' ? "bg-red-50 dark:bg-red-950/30 text-red-500" :
                          n.type === 'ai' ? "bg-indigo-50 dark:bg-indigo-950/30 text-indigo-500" :
                          "bg-sky-50 dark:bg-sky-950/30 text-sky-500"
                        )}>
                          {n.type === 'success' ? <CheckCircle2 size={18} /> :
                           n.type === 'warning' ? <AlertTriangle size={18} /> :
                           n.type === 'error' ? <XCircle size={18} /> :
                           n.type === 'ai' ? <Sparkles size={18} /> :
                           <Info size={18} />}
                        </div>
                            <div className="flex-1 space-y-1">
                              <p className="font-black text-xs leading-tight">{n.title}</p>
                              <p className="text-[11px] text-slate-500 font-medium leading-relaxed">{n.message}</p>
                              
                              {n.type === 'invitation' && n.metadata?.team_member_id && (
                                <div className="flex items-center gap-2 pt-2">
                                  <button 
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleInvitation(n.id, n.metadata.team_member_id, true);
                                    }}
                                    className="px-3 py-1.5 bg-sky-600 text-slate-950 text-[9px] font-black uppercase tracking-widest rounded-lg hover:bg-sky-500 transition-all flex items-center gap-1.5"
                                  >
                                    <Check size={12} /> Accepter
                                  </button>
                                  <button 
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleInvitation(n.id, n.metadata.team_member_id, false);
                                    }}
                                    className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 text-slate-500 text-[9px] font-black uppercase tracking-widest rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 transition-all"
                                  >
                                    Refuser
                                  </button>
                                </div>
                              )}

                              <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">
                                {formatDate(n.created_at)}
                              </p>
                            </div>

                        <div className="flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          {!n.read && (
                            <button 
                              onClick={() => markAsRead(n.id)}
                              className="p-1.5 hover:bg-white dark:hover:bg-slate-700 rounded-lg text-slate-400 hover:text-sky-600 transition-all shadow-sm border border-transparent hover:border-slate-100"
                              title="Marquer comme lu"
                            >
                              <Check size={14} />
                            </button>
                          )}
                          <button 
                            onClick={() => deleteNotification(n.id)}
                            className="p-1.5 hover:bg-white dark:hover:bg-slate-700 rounded-lg text-slate-400 hover:text-red-500 transition-all shadow-sm border border-transparent hover:border-slate-100"
                            title="Supprimer"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-20 text-center space-y-4">
                  <div className="w-16 h-16 bg-slate-50 dark:bg-slate-800 rounded-2xl flex items-center justify-center mx-auto text-slate-200 shadow-inner">
                    <Bell size={32} />
                  </div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Silence radio. Tout est en ordre.</p>
                </div>
              )}
            </div>

            <div className="p-4 bg-slate-50/50 dark:bg-slate-800/30 border-t border-slate-50 dark:border-slate-800 text-center">
              <Link 
                href="/dashboard/notifications" 
                className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 hover:text-sky-600 transition-colors flex items-center justify-center gap-2"
                onClick={() => setIsOpen(false)}
              >
                Journal Complet <ExternalLink size={10} />
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
