'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase'
import { logActivity } from '@/lib/activity'
import { Plus, Search, Mail, Phone, UserPlus, Edit3, Trash2, Loader2, CheckCircle2, Users, ArrowRight, AlertTriangle, Building, Smartphone, LayoutGrid, List } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'

import { Modal } from '@/components/ui/Modal'
import { useToast } from '@/components/ui/Toast'
import { useProfile } from '@/components/ProfileProvider'
import { cn } from '@/lib/utils'

export default function ClientsPage() {
  const { activeCompanyId } = useProfile()
  const [clients, setClients] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [editingClient, setEditingClient] = useState<any>(null)
  const [newClient, setNewClient] = useState({ name: '', email: '', phone: '', address: '', notes: '', company_name: '', website: '' })
  const [isDeleting, setIsDeleting] = useState<string | null>(null)
  const [clientToDelete, setClientToDelete] = useState<any>(null)
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list')
  
  const supabase = createClient()
  const router = useRouter()
  const { toast } = useToast()

  useEffect(() => {
    if (activeCompanyId) {
      fetchClients()
    }
  }, [activeCompanyId])

  const fetchClients = async () => {
    if (!activeCompanyId) return
    setLoading(true)
    const { data, error } = await supabase
      .from('clients')
      .select('*')
      .eq('user_id', activeCompanyId)
      .order('name')
    
    if (!error) setClients(data || [])
    setLoading(false)
  }

  const handleAddClient = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!activeCompanyId) return
    setIsSubmitting(true)

    if (editingClient) {
      const { error } = await supabase
        .from('clients')
        .update(newClient)
        .eq('id', editingClient.id)

        if (!error) {
          toast('Client mis à jour avec succès')
          
          const { data: { user } } = await supabase.auth.getUser()
          if (user) {
            await logActivity({
              profile_id: activeCompanyId,
              user_id: user.id,
              action: 'Modification Client',
              entity_type: 'client',
              entity_id: editingClient.id,
              details: `Mise à jour de ${newClient.name}`
            })
          }

          setIsModalOpen(false)
          setEditingClient(null)
          setNewClient({ name: '', email: '', phone: '', address: '', notes: '', company_name: '', website: '' })
          fetchClients()
        } else {
          toast('Erreur lors de la mise à jour du client', 'error')
        }
      } else {
        const { data, error } = await supabase
          .from('clients')
          .insert([{ ...newClient, user_id: activeCompanyId }])
          .select()
          .single()

        if (!error && data) {
          toast('Client créé avec succès')
          
          const { data: { user } } = await supabase.auth.getUser()
          if (user) {
            await logActivity({
              profile_id: activeCompanyId,
              user_id: user.id,
              action: 'Création Client',
              entity_type: 'client',
              entity_id: data.id,
              details: `Nouveau client : ${newClient.name}`
            })
          }

          setIsModalOpen(false)
          setNewClient({ name: '', email: '', phone: '', address: '', notes: '', company_name: '', website: '' })
          fetchClients()
        } else {
          toast('Erreur lors de la création du client', 'error')
        }
      }
    setIsSubmitting(false)
  }

  const handleDeleteClient = async () => {
    if (!clientToDelete) return

    setIsDeleting(clientToDelete.id)
    const { error } = await supabase
      .from('clients')
      .delete()
      .eq('id', clientToDelete.id)

    if (!error) {
      toast('Client supprimé avec succès')
      
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        await logActivity({
          profile_id: activeCompanyId,
          user_id: user.id,
          action: 'Suppression Client',
          entity_type: 'client',
          entity_id: clientToDelete.id,
          details: `Suppression de ${clientToDelete.name}`
        })
      }

      setClients(clients.filter(c => c.id !== clientToDelete.id))
      setClientToDelete(null)
    } else {
      toast('Erreur lors de la suppression. Le client est peut-être lié à des factures.', 'error')
    }
    setIsDeleting(null)
  }

  const handleEditClick = (e: React.MouseEvent, client: any) => {
    e.stopPropagation()
    setEditingClient(client)
    setNewClient({
      name: client.name,
      email: client.email || '',
      phone: client.phone || '',
      address: client.address || '',
      notes: client.notes || '',
      company_name: client.company_name || '',
      website: client.website || ''
    })
    setIsModalOpen(true)
  }

  const filteredClients = clients.filter(client => 
    client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    client.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    client.company_name?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="space-y-12 pb-24">
      <header className="flex flex-col md:flex-row md:justify-between md:items-end gap-8">
        <div>
          <h1 className="text-4xl font-black tracking-tight mb-2">CRM Clients</h1>
          <p className="text-slate-500 font-medium italic">Gérez vos relations commerciales et l'historique de facturation.</p>
        </div>
        <button 
          onClick={() => {
            setEditingClient(null)
            setNewClient({ name: '', email: '', phone: '', address: '', notes: '', company_name: '', website: '' })
            setIsModalOpen(true)
          }}
          className="px-8 py-4 bg-sky-600 text-slate-950 font-black text-[10px] uppercase tracking-widest rounded-2xl hover:bg-sky-500 transition-all shadow-xl shadow-sky-600/20 active:scale-95 flex items-center gap-3"
        >
          <UserPlus size={18} />
          Nouveau client
        </button>
      </header>

      {/* Search Bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-4 rounded-[2.5rem] shadow-sm flex flex-col lg:flex-row gap-4 items-center">
        <div className="flex-1 relative group w-full">
          <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-sky-600 transition-colors" size={20} />
          <input 
            type="text" 
            placeholder="Rechercher par nom, email ou entreprise..."
            className="w-full pl-16 pr-8 py-4 bg-slate-50 dark:bg-slate-800 border-none rounded-[2rem] focus:ring-2 focus:ring-sky-600/20 font-medium text-sm transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700/50">
          <button 
            onClick={() => setViewMode('grid')}
            className={cn(
              "p-3 rounded-xl transition-all",
              viewMode === 'grid' 
                ? "bg-white dark:bg-slate-900 text-sky-600 shadow-sm border border-sky-100 dark:border-sky-900/20" 
                : "text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
            )}
            title="Vue Grille"
          >
            <LayoutGrid size={18} />
          </button>
          <button 
            onClick={() => setViewMode('list')}
            className={cn(
              "p-3 rounded-xl transition-all",
              viewMode === 'list' 
                ? "bg-white dark:bg-slate-900 text-sky-600 shadow-sm border border-sky-100 dark:border-sky-900/20" 
                : "text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
            )}
            title="Vue Liste"
          >
            <List size={18} />
          </button>
        </div>

        <div className="px-6 py-4 bg-sky-50 dark:bg-sky-950/20 rounded-[2rem] border border-sky-100 dark:border-sky-900/30 flex items-center gap-4 shrink-0">
           <div className="w-10 h-10 bg-white dark:bg-slate-900 rounded-xl flex items-center justify-center text-sky-600 shadow-sm border border-sky-100 dark:border-sky-900/20 font-black text-xs">
              {filteredClients.length}
           </div>
           <p className="text-[10px] font-black uppercase tracking-widest text-sky-600">Clients Actifs</p>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-48 gap-6">
          <div className="w-16 h-16 border-4 border-slate-200 dark:border-slate-800 border-t-sky-600 rounded-full animate-spin"></div>
          <p className="text-slate-500 font-black uppercase tracking-widest text-xs">Extraction des bases CRM...</p>
        </div>
      ) : filteredClients.length > 0 ? (
          viewMode === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredClients.map((client) => (
                <motion.div 
                  layout
                  key={client.id} 
                  onClick={() => router.push(`/dashboard/clients/${client.id}`)}
                  className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-[2rem] hover:border-sky-600 transition-all group relative cursor-pointer shadow-sm hover:shadow-2xl hover:shadow-sky-600/5"
                >
                    <div className="flex justify-between items-start mb-5">
                      <div className="w-11 h-11 bg-slate-50 dark:bg-slate-800 rounded-xl flex items-center justify-center text-slate-400 group-hover:bg-slate-900 dark:group-hover:bg-white group-hover:text-white dark:group-hover:text-slate-900 transition-all font-black text-lg shadow-inner group-hover:shadow-lg group-hover:-rotate-2">
                        {client.company_name ? client.company_name[0] : client.name[0]}
                      </div>
                      <div className="flex gap-2">
                        <button 
                          onClick={(e) => handleEditClick(e, client)}
                          className="p-2 bg-slate-50 dark:bg-slate-800 text-slate-400 hover:text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-950/30 rounded-lg transition-all active:scale-90 shadow-sm"
                          title="Modifier"
                        >
                          <Edit3 size={14} />
                        </button>
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            setClientToDelete(client);
                          }}
                          disabled={isDeleting === client.id}
                          className="p-2 bg-slate-50 dark:bg-slate-800 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg transition-all active:scale-90 disabled:opacity-50 shadow-sm"
                          title="Supprimer"
                        >
                          {isDeleting === client.id ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
                        </button>
                      </div>
                  </div>
                  
                  <div className="space-y-0.5 mb-5">
                     <h3 className="text-lg font-black tracking-tight truncate group-hover:text-sky-600 transition-colors">{client.name}</h3>
                     {client.company_name ? (
                        <p className="text-[8px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
                           <Building size={9} /> {client.company_name}
                        </p>
                     ) : (
                        <p className="text-[8px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-2 italic">
                           Client Individuel
                        </p>
                     )}
                  </div>
                  
                  <div className="space-y-2 mb-6">
                    <div className="flex items-center gap-2 p-2.5 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-transparent group-hover:border-slate-100 dark:group-hover:border-slate-700 transition-all">
                      <Mail size={12} className="text-slate-400 shrink-0" />
                      <span className="truncate text-[11px] font-bold text-slate-600 dark:text-slate-400 group-hover:text-slate-900 dark:group-hover:text-white transition-colors">{client.email || 'Non renseigné'}</span>
                    </div>
                    <div className="flex items-center gap-2 p-2.5 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-transparent group-hover:border-slate-100 dark:group-hover:border-slate-700 transition-all">
                      <Smartphone size={12} className="text-slate-400 shrink-0" />
                      <span className="text-[11px] font-bold text-slate-600 dark:text-slate-400 group-hover:text-slate-900 dark:group-hover:text-white transition-colors">{client.phone || 'Non renseigné'}</span>
                    </div>
                  </div>
    
                  <div className="pt-4 border-t border-slate-50 dark:border-slate-800 flex items-center justify-between">
                    <div className="flex items-center gap-2 px-1.5 py-0.5 bg-sky-50 dark:bg-sky-950/20 rounded-md text-[7px] font-black uppercase tracking-widest text-sky-600">
                       CRM <CheckCircle2 size={9} />
                    </div>
                    <div className="flex items-center gap-2 text-slate-900 dark:text-white font-black text-[9px] uppercase tracking-tight group-hover:translate-x-1 transition-transform">
                      Détails <ArrowRight size={10} />
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {filteredClients.map((client) => (
                <motion.div 
                  layout
                  key={client.id}
                  onClick={() => router.push(`/dashboard/clients/${client.id}`)}
                  className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-4 rounded-3xl hover:border-sky-600 transition-all group cursor-pointer shadow-sm flex flex-col md:flex-row md:items-center gap-4"
                >
                  <div className="w-11 h-11 bg-slate-50 dark:bg-slate-800 rounded-xl flex items-center justify-center text-slate-400 group-hover:bg-slate-900 dark:group-hover:bg-white group-hover:text-white dark:group-hover:text-slate-900 transition-all font-black text-lg shadow-inner shrink-0">
                    {client.company_name ? client.company_name[0] : client.name[0]}
                  </div>
  
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-col md:flex-row md:items-center gap-1 md:gap-3 mb-0.5">
                      <h3 className="text-base font-black tracking-tight truncate group-hover:text-sky-600 transition-colors">{client.name}</h3>
                      {client.company_name && (
                        <span className="px-1.5 py-0.5 bg-slate-100 dark:bg-slate-800 rounded text-[8px] font-black uppercase tracking-widest text-slate-500">
                          {client.company_name}
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-bold text-slate-400">
                      <div className="flex items-center gap-1.5">
                        <Mail size={10} className="text-sky-600" />
                        {client.email || 'Email non renseigné'}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Smartphone size={10} className="text-sky-600" />
                        {client.phone || 'Téléphone non renseigné'}
                      </div>
                    </div>
                  </div>
  
                  <div className="flex items-center gap-3 shrink-0 border-t md:border-t-0 pt-3 md:pt-0 border-slate-50 dark:border-slate-800">
                    <div className="hidden lg:flex items-center gap-1.5 px-2 py-0.5 bg-sky-50 dark:bg-sky-950/20 rounded-md text-[8px] font-black uppercase tracking-widest text-sky-600">
                       Profil CRM <CheckCircle2 size={8} />
                    </div>
                    
                    <div className="flex gap-1.5">
                      <button 
                        onClick={(e) => handleEditClick(e, client)}
                        className="p-2 bg-slate-50 dark:bg-slate-800 text-slate-400 hover:text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-950/30 rounded-lg transition-all active:scale-90 shadow-sm"
                        title="Modifier"
                      >
                        <Edit3 size={14} />
                      </button>
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          setClientToDelete(client);
                        }}
                        disabled={isDeleting === client.id}
                        className="p-2 bg-slate-50 dark:bg-slate-800 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg transition-all active:scale-90 disabled:opacity-50 shadow-sm"
                        title="Supprimer"
                      >
                        {isDeleting === client.id ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
                      </button>
                      <div className="w-9 h-9 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-lg flex items-center justify-center group-hover:bg-sky-600 group-hover:text-white transition-all shadow-lg shadow-slate-900/10">
                        <ArrowRight size={16} />
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )
      ) : (
        <div className="flex flex-col items-center justify-center py-32 bg-slate-50 dark:bg-slate-800/50 rounded-[3rem] border-2 border-dashed border-slate-100 dark:border-slate-800 gap-6">
          <div className="w-20 h-20 bg-white dark:bg-slate-900 rounded-3xl flex items-center justify-center text-slate-200 dark:text-slate-800 shadow-sm border border-slate-100 dark:border-slate-800">
            <Users size={40} />
          </div>
          <div className="text-center space-y-2">
            <h3 className="text-xl font-black tracking-tight">Aucun client trouvé</h3>
            <p className="text-slate-500 text-sm font-medium italic">Commencez par ajouter votre premier client pour débuter la facturation.</p>
          </div>
          <button 
            onClick={() => {
              setEditingClient(null)
              setNewClient({ name: '', email: '', phone: '', address: '', notes: '', company_name: '', website: '' })
              setIsModalOpen(true)
            }}
            className="px-8 py-4 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-black text-[10px] uppercase tracking-widest rounded-2xl hover:opacity-90 transition-all flex items-center gap-3"
          >
            <UserPlus size={18} />
            Ajouter un client
          </button>
        </div>
      )}

            <Modal
              isOpen={isModalOpen}
              onClose={() => setIsModalOpen(false)}
              title={editingClient ? "Modifier" : "Nouveau Client"}
              description="Informations de contact essentielles."
              size="sm"
            >
              <form onSubmit={handleAddClient} className="space-y-1.5">
                <div className="grid grid-cols-2 gap-1.5">
                  <div className="relative group">
                    <UserPlus size={12} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-sky-600 transition-colors" />
                    <input 
                      type="text" 
                      required
                      className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-800 border-none rounded-xl focus:ring-2 focus:ring-sky-600/20 font-bold text-[10px]"
                      placeholder="Nom complet"
                      value={newClient.name}
                      onChange={(e) => setNewClient({ ...newClient, name: e.target.value })}
                    />
                  </div>
                  <div className="relative group">
                    <Building size={12} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-sky-600 transition-colors" />
                    <input 
                      type="text" 
                      className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-800 border-none rounded-xl focus:ring-2 focus:ring-sky-600/20 font-bold text-[10px]"
                      placeholder="Entreprise"
                      value={newClient.company_name}
                      onChange={(e) => setNewClient({ ...newClient, company_name: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-1.5">
                  <div className="relative group">
                    <Mail size={12} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-sky-600 transition-colors" />
                    <input 
                      type="email" 
                      className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-800 border-none rounded-xl focus:ring-2 focus:ring-sky-600/20 font-bold text-[10px]"
                      placeholder="Email"
                      value={newClient.email}
                      onChange={(e) => setNewClient({ ...newClient, email: e.target.value })}
                    />
                  </div>
                  <div className="relative group">
                    <Smartphone size={12} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-sky-600 transition-colors" />
                    <input 
                      type="tel" 
                      className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-800 border-none rounded-xl focus:ring-2 focus:ring-sky-600/20 font-bold text-[10px]"
                      placeholder="Téléphone"
                      value={newClient.phone}
                      onChange={(e) => setNewClient({ ...newClient, phone: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-1.5">
                  <div className="relative group">
                    <Globe size={12} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-sky-600 transition-colors" />
                    <input 
                      type="text" 
                      className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-800 border-none rounded-xl focus:ring-2 focus:ring-sky-600/20 font-bold text-[10px]"
                      placeholder="Site Web"
                      value={newClient.website}
                      onChange={(e) => setNewClient({ ...newClient, website: e.target.value })}
                    />
                  </div>
                  <div className="relative group">
                    <MapPin size={12} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-sky-600 transition-colors" />
                    <input 
                      type="text" 
                      className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-800 border-none rounded-xl focus:ring-2 focus:ring-sky-600/20 font-bold text-[10px]"
                      placeholder="Adresse / Ville"
                      value={newClient.address}
                      onChange={(e) => setNewClient({ ...newClient, address: e.target.value })}
                    />
                  </div>
                </div>

                <textarea 
                  rows={2}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border-none rounded-xl focus:ring-2 focus:ring-sky-600/20 font-bold text-[10px] resize-none"
                  placeholder="Notes privées (Optionnel)"
                  value={newClient.notes}
                  onChange={(e) => setNewClient({ ...newClient, notes: e.target.value })}
                />

                <div className="flex gap-1.5 pt-1">
                  <button 
                    type="submit"
                    disabled={isSubmitting}
                    className="flex-1 py-2.5 bg-sky-600 text-slate-950 font-black rounded-xl hover:bg-sky-500 transition-all shadow-xl shadow-sky-600/20 text-[9px] uppercase tracking-widest flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {isSubmitting ? <Loader2 className="animate-spin" size={12} /> : (editingClient ? <CheckCircle2 size={12} /> : <Plus size={12} />)}
                    {editingClient ? 'Mettre à jour' : 'Enregistrer Client'}
                  </button>
                </div>
              </form>
            </Modal>



      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!clientToDelete}
        onClose={() => setClientToDelete(null)}
        title="Supprimer le client ?"
        description="Cette action est irréversible. Toutes les données associées à ce client seront perdues."
      >
        <div className="space-y-6">
          <div className="p-4 bg-red-50 dark:bg-red-950/20 rounded-2xl border border-red-100 dark:border-red-900/30 flex items-center gap-4">
            <div className="w-12 h-12 bg-white dark:bg-slate-900 rounded-xl flex items-center justify-center text-red-500 shadow-sm border border-red-100 dark:border-red-900/20">
              <AlertTriangle size={24} />
            </div>
            <div>
              <p className="text-sm font-black text-red-900 dark:text-red-400">Attention</p>
              <p className="text-[11px] font-bold text-red-600/80">Si ce client a des factures, la suppression peut échouer.</p>
            </div>
          </div>

          <div className="flex gap-3">
            <button 
              onClick={() => setClientToDelete(null)}
              className="flex-1 px-6 py-4 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-black rounded-2xl hover:bg-slate-200 transition-all text-[10px] uppercase tracking-widest"
            >
              Annuler
            </button>
            <button 
              onClick={handleDeleteClient}
              disabled={!!isDeleting}
              className="flex-1 px-6 py-4 bg-red-600 text-white font-black rounded-2xl hover:bg-red-500 transition-all shadow-xl shadow-red-600/20 text-[10px] uppercase tracking-widest flex items-center justify-center gap-3"
            >
              {isDeleting ? <Loader2 className="animate-spin" size={18} /> : <Trash2 size={18} />}
              Supprimer définitivement
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
