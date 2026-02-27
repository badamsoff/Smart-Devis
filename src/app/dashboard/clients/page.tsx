'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase'
import { Plus, Search, Mail, Phone, MapPin, UserPlus, Eye, Edit3, Trash2, Loader2, CheckCircle2, Users, X, FileText, ArrowRight, AlertTriangle, Building, StickyNote } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'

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
  const [viewingClient, setViewingClient] = useState<any>(null)
  const [newClient, setNewClient] = useState({ name: '', email: '', phone: '', address: '', notes: '' })
  const [isDeleting, setIsDeleting] = useState<string | null>(null)
  const [clientToDelete, setClientToDelete] = useState<any>(null)
  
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
        setIsModalOpen(false)
        setEditingClient(null)
        setNewClient({ name: '', email: '', phone: '', address: '', notes: '' })
        fetchClients()
      } else {
        toast('Erreur lors de la mise à jour du client', 'error')
      }
    } else {
      const { error } = await supabase
        .from('clients')
        .insert([{ ...newClient, user_id: activeCompanyId }])

      if (!error) {
        toast('Client créé avec succès')
        setIsModalOpen(false)
        setNewClient({ name: '', email: '', phone: '', address: '', notes: '' })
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
      setClients(clients.filter(c => c.id !== clientToDelete.id))
      setClientToDelete(null)
    } else {
      toast('Erreur lors de la suppression. Le client est peut-être lié à des factures.', 'error')
    }
    setIsDeleting(null)
  }

  const handleEditClick = (client: any) => {
    setEditingClient(client)
    setNewClient({
      name: client.name,
      email: client.email || '',
      phone: client.phone || '',
      address: client.address || '',
      notes: client.notes || ''
    })
    setIsModalOpen(true)
  }

  const filteredClients = clients.filter(client => 
    client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    client.email?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="space-y-12">
      <header className="flex flex-col md:flex-row md:justify-between md:items-end gap-6">
        <div>
          <h1 className="text-4xl font-bold tracking-tight mb-2">Vos Clients</h1>
          <p className="text-slate-500 font-medium">Gérez vos relations commerciales et l'historique de facturation.</p>
        </div>
        <button 
          onClick={() => {
            setEditingClient(null)
            setNewClient({ name: '', email: '', phone: '', address: '', notes: '' })
            setIsModalOpen(true)
          }}
          className="inline-flex items-center gap-2 px-6 py-3 bg-sky-600 text-slate-950 font-bold rounded-xl hover:bg-sky-500 transition-all shadow-xl shadow-sky-600/20 active:scale-95 text-sm"
        >
          <UserPlus size={18} />
          Nouveau client
        </button>
      </header>

      {/* Search Bar */}
      <div className="relative group">
        <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-sky-600 transition-colors" size={18} />
        <input 
          type="text" 
          placeholder="Rechercher un client par nom ou email..."
          className="w-full pl-14 pr-6 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-600/20 focus:border-sky-600 transition-all font-medium text-sm"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-32 gap-4">
          <div className="w-12 h-12 border-4 border-slate-200 dark:border-slate-800 border-t-sky-600 rounded-full animate-spin"></div>
          <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">Chargement des clients...</p>
        </div>
      ) : filteredClients.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredClients.map((client) => (
            <motion.div 
              layout
              key={client.id} 
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 rounded-[3rem] hover:border-sky-600 transition-all group relative"
            >
                <div className="flex justify-between items-start mb-6">
                  <div className="w-14 h-14 bg-slate-50 dark:bg-slate-950 rounded-2xl flex items-center justify-center text-sky-600 group-hover:bg-sky-600 group-hover:text-slate-950 transition-all font-bold text-xl">
                    {client.name[0]}
                  </div>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => setViewingClient(client)}
                      className="p-2.5 bg-slate-50 dark:bg-slate-800 text-slate-400 hover:text-sky-600 hover:bg-sky-50 dark:hover:bg-sky-950/30 rounded-xl transition-all active:scale-90"
                      title="Voir les détails"
                    >
                      <Eye size={18} />
                    </button>
                    <button 
                      onClick={() => handleEditClick(client)}
                      className="p-2.5 bg-slate-50 dark:bg-slate-800 text-slate-400 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/30 rounded-xl transition-all active:scale-90"
                      title="Modifier"
                    >
                      <Edit3 size={18} />
                    </button>
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        setClientToDelete(client);
                      }}
                      disabled={isDeleting === client.id}
                      className="p-2.5 bg-slate-50 dark:bg-slate-800 text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-xl transition-all active:scale-90 disabled:opacity-50"
                      title="Supprimer"
                    >
                      {isDeleting === client.id ? <Loader2 size={18} className="animate-spin" /> : <Trash2 size={18} />}
                    </button>
                  </div>
              </div>
              
              <h3 className="text-2xl font-bold mb-6 truncate">{client.name}</h3>
              
              <div className="space-y-3 mb-8">
                <div className="flex items-center gap-3 text-slate-500 text-sm font-medium">
                  <Mail size={16} className="text-slate-400" />
                  <span className="truncate">{client.email || 'Pas d\'email'}</span>
                </div>
                <div className="flex items-center gap-3 text-slate-500 text-sm font-medium">
                  <Phone size={16} className="text-slate-400" />
                  <span>{client.phone || 'Pas de téléphone'}</span>
                </div>
                <div className="flex items-center gap-3 text-slate-500 text-sm font-medium">
                  <MapPin size={16} className="text-slate-400" />
                  <span className="truncate">{client.address || 'Pas d\'adresse'}</span>
                </div>
              </div>

              <div className="pt-6 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Statut: {client.status || 'Actif'}</span>
                <button 
                  onClick={() => router.push(`/dashboard/invoices?clientId=${client.id}`)}
                  className="text-sky-600 font-bold text-sm hover:underline flex items-center gap-1"
                >
                  Facturation <ArrowRight size={14} />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="text-center py-32 bg-slate-50 dark:bg-slate-900/50 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-[3rem]">
          <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-3xl flex items-center justify-center mx-auto mb-8 text-slate-400">
            <Users size={40} />
          </div>
          <h3 className="text-2xl font-bold mb-4">Aucun client trouvé</h3>
          <p className="text-slate-500 font-medium max-w-sm mx-auto mb-10">Commencez par ajouter votre premier client pour pouvoir lui envoyer des factures.</p>
          <button 
            onClick={() => {
              setEditingClient(null)
              setNewClient({ name: '', email: '', phone: '', address: '', notes: '' })
              setIsModalOpen(true)
            }}
            className="inline-flex items-center gap-3 px-10 py-5 bg-sky-600 text-slate-950 font-bold rounded-2xl hover:bg-sky-500 transition-all shadow-xl shadow-sky-600/20"
          >
            <Plus size={20} />
            Ajouter un client
          </button>
        </div>
      )}

      {/* Modal Add/Edit Client */}
      <Modal 
        isOpen={isModalOpen} 
        onClose={() => !isSubmitting && setIsModalOpen(false)}
        title={editingClient ? 'Modifier le Client' : 'Nouveau Client'}
        description={editingClient ? 'Mettez à jour les informations du client.' : 'Remplissez les informations pour créer la fiche client.'}
        size="md"
      >
          <form onSubmit={handleAddClient} className="space-y-3">
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 ml-1">Nom complet ou Entreprise</label>
              <div className="relative group">
                <Building className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-sky-600 transition-colors" size={16} />
                <input 
                  required
                  placeholder="Ex: Entreprise Sarl ou Jean Dupont"
                  type="text" 
                  className="w-full pl-11 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-sky-600 rounded-xl transition-all outline-none font-bold text-xs"
                  value={newClient.name}
                  onChange={(e) => setNewClient({...newClient, name: e.target.value})}
                />
              </div>
            </div>
  
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 ml-1">Email</label>
                <div className="relative group">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-sky-600 transition-colors" size={16} />
                  <input 
                    type="email" 
                    placeholder="email@exemple.com"
                    className="w-full pl-11 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-sky-600 rounded-xl transition-all outline-none font-bold text-xs"
                    value={newClient.email}
                    onChange={(e) => setNewClient({...newClient, email: e.target.value})}
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 ml-1">Téléphone</label>
                <div className="relative group">
                  <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-sky-600 transition-colors" size={16} />
                  <input 
                    type="text" 
                    placeholder="+33 6 00..."
                    className="w-full pl-11 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-sky-600 rounded-xl transition-all outline-none font-bold text-xs"
                    value={newClient.phone}
                    onChange={(e) => setNewClient({...newClient, phone: e.target.value})}
                  />
                </div>
              </div>
            </div>
  
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 ml-1">Adresse de facturation</label>
              <div className="relative group">
                <MapPin className="absolute left-4 top-3 text-slate-400 group-focus-within:text-sky-600 transition-colors" size={16} />
                <textarea 
                  rows={2}
                  placeholder="N° de rue, Code postal, Ville, Pays"
                  className="w-full pl-11 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-sky-600 rounded-xl transition-all outline-none resize-none font-bold text-xs"
                  value={newClient.address}
                  onChange={(e) => setNewClient({...newClient, address: e.target.value})}
                />
              </div>
            </div>
  
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 ml-1">Notes privées (optionnel)</label>
              <div className="relative group">
                <StickyNote className="absolute left-4 top-3 text-slate-400 group-focus-within:text-sky-600 transition-colors" size={16} />
                <textarea 
                  rows={2}
                  placeholder="Détails importants..."
                  className="w-full pl-11 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-sky-600 rounded-xl transition-all outline-none resize-none font-bold text-xs"
                  value={newClient.notes}
                  onChange={(e) => setNewClient({...newClient, notes: e.target.value})}
                />
              </div>
            </div>
  
            <div className="flex gap-2 pt-2">
              <button 
                type="button"
                disabled={isSubmitting}
                onClick={() => setIsModalOpen(false)}
                className="flex-1 px-4 py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold rounded-xl hover:bg-slate-200 transition-all uppercase tracking-widest text-[9px] disabled:opacity-50"
              >
                Annuler
              </button>
              <button 
                type="submit"
                disabled={isSubmitting}
                className="flex-1 px-4 py-2.5 bg-sky-600 text-slate-950 font-bold rounded-xl hover:bg-sky-500 transition-all shadow-lg shadow-sky-600/20 uppercase tracking-widest text-[9px] flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isSubmitting ? <Loader2 size={14} className="animate-spin" /> : editingClient ? 'Enregistrer' : 'Créer'}
              </button>
            </div>
          </form>
      </Modal>

      {/* Modal View Client */}
      <Modal 
        isOpen={!!viewingClient} 
        onClose={() => setViewingClient(null)}
        title={viewingClient?.name}
        description="Fiche client détaillée"
      >
        {viewingClient && (
          <div className="space-y-10">
            <div className="grid grid-cols-1 gap-8">
               <div className="p-8 bg-slate-50 dark:bg-slate-800/50 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-inner">
                  <div className="space-y-8">
                    <div className="space-y-2">
                      <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 ml-1">Email professionnel</p>
                      <p className="font-bold flex items-center gap-4 text-lg">
                        <div className="w-12 h-12 bg-white dark:bg-slate-800 rounded-2xl flex items-center justify-center text-sky-600 shadow-sm">
                          <Mail size={20} />
                        </div>
                        {viewingClient.email || 'Non renseigné'}
                      </p>
                    </div>
                    <div className="space-y-2">
                      <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 ml-1">Téléphone de contact</p>
                      <p className="font-bold flex items-center gap-4 text-lg">
                        <div className="w-12 h-12 bg-white dark:bg-slate-800 rounded-2xl flex items-center justify-center text-sky-600 shadow-sm">
                          <Phone size={20} />
                        </div>
                        {viewingClient.phone || 'Non renseigné'}
                      </p>
                    </div>
                    <div className="space-y-2">
                      <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 ml-1">Adresse de facturation</p>
                      <p className="font-bold flex items-center gap-4 text-lg leading-relaxed">
                        <div className="w-12 h-12 shrink-0 bg-white dark:bg-slate-800 rounded-2xl flex items-center justify-center text-sky-600 shadow-sm">
                          <MapPin size={20} />
                        </div>
                        {viewingClient.address || 'Non renseignée'}
                      </p>
                    </div>
                    {viewingClient.notes && (
                      <div className="space-y-2">
                        <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 ml-1">Notes privées</p>
                        <div className="p-5 bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 italic text-slate-500 font-medium">
                          {viewingClient.notes}
                        </div>
                      </div>
                    )}
                  </div>
               </div>
            </div>

            <div className="pt-2">
              <button 
                onClick={() => {
                  setViewingClient(null)
                  router.push(`/dashboard/invoices?clientId=${viewingClient.id}`)
                }}
                className="w-full py-6 bg-slate-900 dark:bg-white text-white dark:text-slate-950 font-bold rounded-[2rem] hover:opacity-90 transition-all flex items-center justify-center gap-4 text-lg shadow-2xl"
              >
                <FileText size={22} />
                Historique de facturation
                <ArrowRight size={22} />
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Confirmation Modal Delete */}
      <Modal
        isOpen={!!clientToDelete}
        onClose={() => setClientToDelete(null)}
        title="Supprimer le client ?"
        description="Cette action est irréversible."
        size="md"
      >
        <div className="space-y-8">
          <div className="flex flex-col items-center gap-4 text-center">
            <div className="w-20 h-20 bg-red-50 dark:bg-red-950/30 text-red-600 rounded-3xl flex items-center justify-center shadow-inner">
              <AlertTriangle size={40} />
            </div>
            <p className="text-slate-600 dark:text-slate-400 font-medium leading-relaxed">
              Êtes-vous sûr de vouloir supprimer <span className="font-bold text-slate-900 dark:text-white">"{clientToDelete?.name}"</span> ? 
              Toutes les données associées seront conservées pour vos archives comptables mais le client ne sera plus accessible.
            </p>
          </div>
          <div className="flex gap-4">
            <button 
              onClick={() => setClientToDelete(null)}
              className="flex-1 px-8 py-5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold rounded-2xl hover:bg-slate-200 transition-all uppercase tracking-widest text-xs"
            >
              Annuler
            </button>
            <button 
              onClick={handleDeleteClient}
              disabled={isDeleting === clientToDelete?.id}
              className="flex-1 px-8 py-5 bg-red-600 text-white font-bold rounded-2xl hover:bg-red-500 transition-all shadow-lg shadow-red-600/20 uppercase tracking-widest text-xs flex items-center justify-center gap-2"
            >
              {isDeleting ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />}
              Supprimer
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
