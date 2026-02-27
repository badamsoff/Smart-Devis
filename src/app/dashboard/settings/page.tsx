'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase'
import { Save, Upload, Building2, User, Mail, Phone, MapPin, BadgePercent, Globe, CreditCard, Loader2, Plus, X, Users, Shield, Briefcase, ChevronRight, UserPlus, MailCheck, AlertCircle, Info, Trash2, Zap, Sparkles } from 'lucide-react'
import Link from 'next/link'
import { useProfile } from '@/components/ProfileProvider'
import { useToast } from '@/components/ui/Toast'
import { Modal } from '@/components/ui/Modal'
import { cn } from '@/lib/utils'

export default function SettingsPage() {
  const { profile: initialProfile, activeCompanyId, role, refreshProfile } = useProfile()
  const { toast } = useToast()
  const [activeTab, setActiveTab] = useState('profile')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false)
  const [isInviting, setIsInviting] = useState(false)
  const [profile, setProfile] = useState<any>({
    company_name: '',
    full_name: '',
    email: '',
    phone: '',
    address: '',
    tax_id: '',
    website: '',
    payment_info: '',
    logo_url: '',
    currency: 'XOF',
    default_vat: 18
  })
  const [teamMembers, setTeamMembers] = useState<any[]>([])
  const [newMemberEmail, setNewMemberEmail] = useState('')
  const [newMemberRole, setNewMemberRole] = useState('member')

  const supabase = createClient()

  const isAdmin = role === 'admin'

  useEffect(() => {
    if (initialProfile) {
      setProfile(initialProfile)
      fetchTeamMembers()
      setLoading(false)
    }
  }, [initialProfile, activeCompanyId])

  const fetchTeamMembers = async () => {
    if (!activeCompanyId) return
    const { data, error } = await supabase
      .from('team_members')
      .select('*')
      .eq('profile_id', activeCompanyId)
      .order('created_at', { ascending: false })
    
    if (!error) setTeamMembers(data || [])
  }

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newMemberEmail || !activeCompanyId) return
    
    if (!isAdmin) {
      toast('Seuls les administrateurs peuvent ajouter des membres', 'error')
      return
    }
    
    setIsInviting(true)
    
    try {
      const targetEmail = newMemberEmail.toLowerCase().trim()

      // PRO INHERITANCE: Si l'inviteur est PRO, on vérifie si l'invité a déjà un compte
      if (initialProfile?.subscription_status === 'pro') {
        const { data: targetProfile } = await supabase
          .from('profiles')
          .select('id, subscription_status')
          .eq('email', targetEmail)
          .maybeSingle()
        
        if (targetProfile && targetProfile.subscription_status !== 'pro') {
          await supabase
            .from('profiles')
            .update({ subscription_status: 'pro' })
            .eq('id', targetProfile.id)
        }
      }

      // Create team member entry
      const { data, error } = await supabase
        .from('team_members')
        .insert({
          profile_id: activeCompanyId,
          email: targetEmail,
          role: newMemberRole,
          status: 'invited'
        })
        .select()
        .single()

      if (error) throw error

      setTeamMembers([data, ...teamMembers])
      setNewMemberEmail('')
      setIsInviteModalOpen(false)
      toast('Invitation envoyée !')
    } catch (err: any) {
      toast(err.message, 'error')
    } finally {
      setIsInviting(false)
    }
  }

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!initialProfile) return

    setSaving(true)
    const { error } = await supabase
      .from('profiles')
      .update(profile)
      .eq('id', initialProfile.id)

    if (!error) {
      toast('Profil mis à jour')
      refreshProfile()
    } else {
      toast('Erreur lors de la mise à jour', 'error')
    }
    setSaving(false)
  }

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !initialProfile) return

    setUploading(true)
    const fileExt = file.name.split('.').pop()
    const fileName = `${initialProfile.id}-${Math.random()}.${fileExt}`
    const filePath = `logos/${fileName}`

    const { error: uploadError } = await supabase.storage
      .from('company-assets')
      .upload(filePath, file)

    if (uploadError) {
      toast('Erreur lors de l\'upload', 'error')
      setUploading(false)
      return
    }

    const { data: { publicUrl } } = supabase.storage
      .from('company-assets')
      .getPublicUrl(filePath)

    const { error: updateError } = await supabase
      .from('profiles')
      .update({ logo_url: publicUrl })
      .eq('id', initialProfile.id)

    if (!updateError) {
      setProfile({ ...profile, logo_url: publicUrl })
      toast('Logo mis à jour')
      refreshProfile()
    }
    setUploading(false)
  }

  const handleDeleteMember = async (id: string) => {
    if (!isAdmin) {
      toast('Seuls les administrateurs peuvent supprimer des membres', 'error')
      return
    }
    
    if (!confirm('Supprimer ce membre de l\'équipe ?')) return
    
    const { error } = await supabase
      .from('team_members')
      .delete()
      .eq('id', id)

    if (!error) {
      setTeamMembers(teamMembers.filter(m => m.id !== id))
      toast('Membre supprimé')
    } else {
      toast('Erreur lors de la suppression', 'error')
    }
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 gap-4">
        <Loader2 className="w-12 h-12 text-sky-600 animate-spin" />
        <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">Chargement des paramètres...</p>
      </div>
    )
  }

  return (
    <div className="max-w-5xl mx-auto space-y-12">
      <header>
        <h1 className="text-4xl font-bold tracking-tight mb-2">Paramètres</h1>
        <p className="text-slate-500 font-medium">Gérez votre profil, votre entreprise et votre équipe.</p>
      </header>

      {/* Tabs */}
      <div className="flex gap-2 p-1.5 bg-slate-100 dark:bg-slate-900 rounded-2xl w-fit">
        <button
          onClick={() => setActiveTab('profile')}
          className={cn(
            "px-6 py-3 rounded-xl text-xs font-bold uppercase tracking-widest transition-all",
            activeTab === 'profile' ? "bg-white dark:bg-slate-800 text-sky-600 shadow-sm" : "text-slate-500 hover:text-slate-700"
          )}
        >
          Entreprise & Profil
        </button>
        <button
          onClick={() => setActiveTab('team')}
          className={cn(
            "px-6 py-3 rounded-xl text-xs font-bold uppercase tracking-widest transition-all",
            activeTab === 'team' ? "bg-white dark:bg-slate-800 text-sky-600 shadow-sm" : "text-slate-500 hover:text-slate-700"
          )}
        >
          Équipe
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {activeTab === 'profile' ? (
          <>
            {/* Main Form */}
            <div className="lg:col-span-2 space-y-8">
              <form onSubmit={handleUpdateProfile} className="space-y-8">
                <section className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 shadow-sm space-y-8">
                  <div className="flex items-center gap-3 border-b border-slate-50 dark:border-slate-800 pb-6">
                    <div className="w-10 h-10 bg-sky-50 dark:bg-sky-500/10 rounded-xl flex items-center justify-center text-sky-600">
                      <Building2 size={20} />
                    </div>
                    <h3 className="font-bold text-lg">Informations Entreprise</h3>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 ml-1">Nom de l'entreprise</label>
                      <input 
                        type="text" 
                        className="w-full px-5 py-4 bg-slate-50 dark:bg-slate-800 border border-transparent focus:bg-white focus:border-sky-600 rounded-2xl transition-all outline-none font-bold text-sm"
                        value={profile.company_name || ''}
                        onChange={(e) => setProfile({ ...profile, company_name: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 ml-1">IFU / Tax ID</label>
                      <input 
                        type="text" 
                        className="w-full px-5 py-4 bg-slate-50 dark:bg-slate-800 border border-transparent focus:bg-white focus:border-sky-600 rounded-2xl transition-all outline-none font-bold text-sm"
                        value={profile.tax_id || ''}
                        onChange={(e) => setProfile({ ...profile, tax_id: e.target.value })}
                        placeholder="Ex: 1234567890"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 ml-1">Téléphone</label>
                      <input 
                        type="text" 
                        className="w-full px-5 py-4 bg-slate-50 dark:bg-slate-800 border border-transparent focus:bg-white focus:border-sky-600 rounded-2xl transition-all outline-none font-bold text-sm"
                        value={profile.phone || ''}
                        onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 ml-1">Site Web</label>
                      <input 
                        type="text" 
                        className="w-full px-5 py-4 bg-slate-50 dark:bg-slate-800 border border-transparent focus:bg-white focus:border-sky-600 rounded-2xl transition-all outline-none font-bold text-sm"
                        value={profile.website || ''}
                        onChange={(e) => setProfile({ ...profile, website: e.target.value })}
                        placeholder="https://..."
                      />
                    </div>
                    <div className="md:col-span-2 space-y-2">
                      <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 ml-1">Adresse Siège Social</label>
                      <textarea 
                        rows={3}
                        className="w-full px-5 py-4 bg-slate-50 dark:bg-slate-800 border border-transparent focus:bg-white focus:border-sky-600 rounded-2xl transition-all outline-none font-bold text-sm resize-none"
                        value={profile.address || ''}
                        onChange={(e) => setProfile({ ...profile, address: e.target.value })}
                      />
                    </div>
                  </div>
                </section>

                <section className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 shadow-sm space-y-8">
                  <div className="flex items-center gap-3 border-b border-slate-50 dark:border-slate-800 pb-6">
                    <div className="w-10 h-10 bg-indigo-50 dark:bg-indigo-500/10 rounded-xl flex items-center justify-center text-indigo-600">
                      <CreditCard size={20} />
                    </div>
                    <h3 className="font-bold text-lg">Préférences de Facturation</h3>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 ml-1">Devise par défaut</label>
                      <select 
                        className="w-full px-5 py-4 bg-slate-50 dark:bg-slate-800 border border-transparent focus:bg-white focus:border-sky-600 rounded-2xl transition-all outline-none font-bold text-sm"
                        value={profile.currency || 'XOF'}
                        onChange={(e) => setProfile({ ...profile, currency: e.target.value })}
                      >
                        <option value="XOF">FCFA (XOF)</option>
                        <option value="EUR">Euro (€)</option>
                        <option value="USD">Dollar ($)</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 ml-1">TVA par défaut (%)</label>
                      <input 
                        type="number" 
                        className="w-full px-5 py-4 bg-slate-50 dark:bg-slate-800 border border-transparent focus:bg-white focus:border-sky-600 rounded-2xl transition-all outline-none font-bold text-sm"
                        value={profile.default_vat}
                        onChange={(e) => setProfile({ ...profile, default_vat: Number(e.target.value) })}
                      />
                    </div>
                    <div className="md:col-span-2 space-y-2">
                      <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 ml-1">Informations de paiement (RIB, etc.)</label>
                      <textarea 
                        rows={3}
                        className="w-full px-5 py-4 bg-slate-50 dark:bg-slate-800 border border-transparent focus:bg-white focus:border-sky-600 rounded-2xl transition-all outline-none font-bold text-sm resize-none"
                        value={profile.payment_info || ''}
                        onChange={(e) => setProfile({ ...profile, payment_info: e.target.value })}
                        placeholder="Ex: IBAN: FR76 1234... BIC: ABCDEF..."
                      />
                    </div>
                  </div>
                </section>

                <div className="flex justify-end">
                  <button 
                    type="submit"
                    disabled={saving}
                    className="px-10 py-5 bg-sky-600 text-slate-950 font-bold rounded-2xl hover:bg-sky-500 transition-all shadow-xl shadow-sky-600/20 active:scale-95 disabled:opacity-50 flex items-center gap-3"
                  >
                    {saving ? <Loader2 size={20} className="animate-spin" /> : <Save size={20} />}
                    {saving ? 'Enregistrement...' : 'Enregistrer les modifications'}
                  </button>
                </div>
              </form>
            </div>

            {/* Sidebar */}
            <div className="space-y-8">
              <section className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 shadow-sm text-center">
                <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 block mb-6">Logo Entreprise</label>
                <div className="relative group inline-block">
                  <div className="w-32 h-32 bg-slate-50 dark:bg-slate-800 rounded-[2.5rem] flex items-center justify-center overflow-hidden border-2 border-dashed border-slate-200 dark:border-slate-700 group-hover:border-sky-600 transition-all">
                    {profile.logo_url ? (
                      <img src={profile.logo_url} alt="Logo" className="w-full h-full object-contain" />
                    ) : (
                      <Building2 size={32} className="text-slate-300 group-hover:text-sky-600 transition-all" />
                    )}
                  </div>
                  <label className="absolute -bottom-2 -right-2 w-10 h-10 bg-sky-600 text-slate-950 rounded-xl flex items-center justify-center cursor-pointer shadow-lg hover:bg-sky-500 transition-all">
                    <input type="file" className="hidden" onChange={handleLogoUpload} accept="image/*" />
                    {uploading ? <Loader2 size={18} className="animate-spin" /> : <Upload size={18} />}
                  </label>
                </div>
                <p className="mt-6 text-[10px] text-slate-400 font-medium">PNG, JPG ou SVG. Max 2MB.</p>
              </section>

              <section className="bg-slate-950 dark:bg-white dark:text-slate-900 p-8 rounded-[2.5rem] text-white shadow-2xl space-y-6 relative overflow-hidden group">
                <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/2 w-48 h-48 bg-sky-500/20 blur-[60px] rounded-full group-hover:bg-sky-500/30 transition-all" />
                <div className="relative z-10 space-y-4">
                  <div className="w-12 h-12 bg-white/10 dark:bg-slate-100 rounded-2xl flex items-center justify-center">
                    <Sparkles size={24} className="text-sky-400" />
                  </div>
                  <h4 className="font-bold text-xl tracking-tight leading-tight">Besoin de plus de puissance ?</h4>
                  <p className="text-xs text-slate-400 dark:text-slate-500 font-medium leading-relaxed">
                    Débloquez l'IA illimitée, le multi-utilisateurs et la signature électronique avec SmartDevis Pro.
                  </p>
                  <Link href="/dashboard/billing" className="block w-full py-4 bg-sky-600 text-slate-950 font-bold rounded-xl hover:bg-sky-500 transition-all text-center text-xs uppercase tracking-widest shadow-lg shadow-sky-600/20">
                    Découvrir SmartDevis Pro
                  </Link>
                </div>
              </section>
            </div>
          </>
        ) : (
          <div className="lg:col-span-3">
            {/* Team Management Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
              <div className="lg:col-span-2 space-y-6">
                <div className="flex justify-between items-center mb-4">
                    <div>
                      <h3 className="font-bold text-xl tracking-tight">Membres de l'équipe</h3>
                      <p className="text-sm text-slate-500 font-medium">Gérez les accès et les rôles de vos collaborateurs.</p>
                    </div>
                    {isAdmin && (
                      <button 
                        onClick={() => setIsInviteModalOpen(true)}
                        className="px-6 py-3 bg-slate-950 dark:bg-white text-white dark:text-slate-900 font-bold rounded-xl hover:opacity-90 transition-all flex items-center gap-2 text-xs uppercase tracking-widest"
                      >
                        <UserPlus size={16} />
                        Inviter un membre
                      </button>
                    )}
                  </div>


                <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
                  <div className="divide-y divide-slate-50 dark:divide-slate-800">
                    {/* Active User (Owner) */}
                    <div className="p-6 flex items-center justify-between group hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-all">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-sky-600 rounded-2xl flex items-center justify-center text-slate-950 font-bold shadow-lg shadow-sky-600/20">
                          {initialProfile?.email?.[0].toUpperCase()}
                        </div>
                        <div>
                          <p className="font-bold text-sm flex items-center gap-2">
                            {initialProfile?.full_name || 'Propriétaire'}
                            <span className="px-2 py-0.5 bg-sky-100 dark:bg-sky-500/20 text-sky-600 text-[8px] font-bold uppercase tracking-widest rounded-md">Propriétaire</span>
                          </p>
                          <p className="text-xs text-slate-500 font-medium">{initialProfile?.email}</p>
                        </div>
                      </div>
                    </div>

                    {/* Team Members List */}
                    {teamMembers.length === 0 ? (
                      <div className="p-12 text-center space-y-4">
                        <div className="w-16 h-16 bg-slate-50 dark:bg-slate-800 rounded-3xl flex items-center justify-center mx-auto text-slate-300">
                          <Users size={32} />
                        </div>
                        <p className="text-slate-500 font-bold text-sm">Aucun collaborateur invité pour le moment.</p>
                      </div>
                    ) : (
                      teamMembers.map((member) => (
                        <div key={member.id} className="p-6 flex items-center justify-between group hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-all">
                          <div className="flex items-center gap-4">
                            <div className={cn(
                              "w-12 h-12 rounded-2xl flex items-center justify-center text-white font-bold shadow-lg",
                              member.status === 'active' ? "bg-indigo-600 shadow-indigo-600/20" : "bg-slate-400 shadow-slate-400/20"
                            )}>
                              {member.email[0].toUpperCase()}
                            </div>
                            <div>
                              <p className="font-bold text-sm flex items-center gap-2">
                                {member.email.split('@')[0]}
                                <span className={cn(
                                  "px-2 py-0.5 text-[8px] font-bold uppercase tracking-widest rounded-md",
                                  member.role === 'admin' ? "bg-amber-100 dark:bg-amber-500/20 text-amber-600" : "bg-slate-100 dark:bg-slate-800 text-slate-500"
                                )}>
                                  {member.role === 'admin' ? 'Admin' : 'Membre'}
                                </span>
                                {member.status === 'invited' && (
                                  <span className="px-2 py-0.5 bg-sky-50 dark:bg-sky-500/10 text-sky-600 text-[8px] font-bold uppercase tracking-widest rounded-md border border-sky-100 dark:border-sky-500/20">Invité</span>
                                )}
                              </p>
                              <p className="text-xs text-slate-500 font-medium">{member.email}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                              {isAdmin && member.status === 'invited' && (
                                <div className="mr-4 flex items-center gap-1.5 text-sky-600">
                                  <MailCheck size={14} />
                                  <span className="text-[10px] font-bold uppercase tracking-widest">En attente</span>
                                </div>
                              )}
                              {isAdmin && (
                                <button 
                                  onClick={() => handleDeleteMember(member.id)}
                                  className="w-10 h-10 flex items-center justify-center text-slate-300 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-xl transition-all"
                                >
                                  <Trash2 size={18} />
                                </button>
                              )}

                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <div className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
                  <div className="flex items-center gap-3 border-b border-slate-50 dark:border-slate-800 pb-4">
                    <Shield className="text-sky-600" size={20} />
                    <h4 className="font-bold text-lg">Niveaux d'accès</h4>
                  </div>
                  
                  <div className="space-y-6">
                    <div className="flex gap-4">
                      <div className="w-10 h-10 bg-slate-50 dark:bg-slate-800 rounded-xl flex items-center justify-center text-slate-400 shrink-0">
                        <Shield size={20} />
                      </div>
                      <div className="space-y-1">
                        <h4 className="font-bold text-sm">Administrateur</h4>
                        <p className="text-[11px] text-slate-500 leading-relaxed font-medium">Accès complet. Peut gérer l'équipe, modifier les paramètres de l'entreprise et voir toutes les factures.</p>
                      </div>
                    </div>

                    <div className="flex gap-4">
                      <div className="w-10 h-10 bg-slate-50 dark:bg-slate-800 rounded-xl flex items-center justify-center text-slate-400 shrink-0">
                        <User size={20} />
                      </div>
                      <div className="space-y-1">
                        <h4 className="font-bold text-sm">Collaborateur</h4>
                        <p className="text-[11px] text-slate-500 leading-relaxed font-medium">Peut créer et modifier des devis et factures, mais n'a pas accès aux paramètres critiques.</p>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-slate-50 dark:border-slate-800">
                      <div className="flex items-center gap-2 text-sky-600">
                        <Info size={14} />
                        <p className="text-[10px] font-bold uppercase tracking-widest">Sécurité Pro</p>
                      </div>
                      <p className="text-[10px] text-slate-400 mt-2 leading-relaxed">Vos données sont protégées. Chaque action est tracée pour assurer une collaboration sereine.</p>
                    </div>
                  </div>

                  <div className="bg-gradient-to-br from-sky-600 to-indigo-700 p-6 rounded-[2.5rem] text-white space-y-4 shadow-xl shadow-sky-600/10">
                    <Zap size={24} className="fill-white" />
                    <h4 className="font-bold text-sm tracking-tight leading-tight">Besoin de rôles personnalisés ?</h4>
                    <p className="text-[11px] text-sky-100 leading-relaxed opacity-80">Contactez notre support pour des configurations d'équipe avancées sur mesure.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Invite Member Modal */}
      <Modal
        isOpen={isInviteModalOpen}
        onClose={() => setIsInviteModalOpen(false)}
        title="Inviter un membre"
        description="Envoyez une invitation par email pour rejoindre votre entreprise."
        size="md"
      >
        <form onSubmit={handleAddMember} className="space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 ml-1">Adresse Email</label>
            <div className="relative">
              <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
              <input 
                type="email" 
                required
                placeholder="exemple@email.com"
                className="w-full pl-12 pr-4 py-4 bg-slate-50 dark:bg-slate-800 border border-transparent focus:bg-white focus:border-sky-600 rounded-2xl transition-all outline-none font-bold text-sm"
                value={newMemberEmail}
                onChange={(e) => setNewMemberEmail(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 ml-1">Rôle assigné</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setNewMemberRole('member')}
                className={cn(
                  "p-4 rounded-2xl border-2 transition-all text-left space-y-1",
                  newMemberRole === 'member' 
                    ? "border-sky-600 bg-sky-50 dark:bg-sky-500/10" 
                    : "border-slate-100 dark:border-slate-800 hover:border-slate-200"
                )}
              >
                <p className={cn("text-xs font-bold uppercase tracking-widest", newMemberRole === 'member' ? "text-sky-600" : "text-slate-400")}>Collaborateur</p>
                <p className="text-[10px] text-slate-500 font-medium">Droits d'édition basiques</p>
              </button>
              <button
                type="button"
                onClick={() => setNewMemberRole('admin')}
                className={cn(
                  "p-4 rounded-2xl border-2 transition-all text-left space-y-1",
                  newMemberRole === 'admin' 
                    ? "border-sky-600 bg-sky-50 dark:bg-sky-500/10" 
                    : "border-slate-100 dark:border-slate-800 hover:border-slate-200"
                )}
              >
                <p className={cn("text-xs font-bold uppercase tracking-widest", newMemberRole === 'admin' ? "text-sky-600" : "text-slate-400")}>Administrateur</p>
                <p className="text-[10px] text-slate-500 font-medium">Contrôle total</p>
              </button>
            </div>
          </div>

          <div className="bg-amber-50 dark:bg-amber-500/10 p-4 rounded-2xl flex gap-3 border border-amber-100 dark:border-amber-500/20">
            <AlertCircle className="text-amber-500 shrink-0" size={18} />
            <p className="text-[10px] text-amber-700 dark:text-amber-400 font-medium leading-relaxed">
              Le destinataire recevra un lien unique par email pour valider son compte et rejoindre votre espace de travail.
            </p>
          </div>

          <div className="flex gap-3 pt-2">
            <button 
              type="button"
              onClick={() => setIsInviteModalOpen(false)}
              className="flex-1 py-4 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold rounded-2xl hover:bg-slate-200 transition-all text-sm"
            >
              Annuler
            </button>
            <button 
              type="submit"
              disabled={isInviting || !newMemberEmail}
              className="flex-[2] py-4 bg-slate-950 dark:bg-white text-white dark:text-slate-900 font-bold rounded-2xl hover:opacity-90 transition-all shadow-xl disabled:opacity-50 flex items-center justify-center gap-2 text-sm"
            >
              {isInviting ? <Loader2 size={18} className="animate-spin" /> : <MailCheck size={18} />}
              {isInviting ? 'Envoi...' : 'Envoyer l\'invitation'}
            </button>
          </div>
        </form>
      </Modal>

    </div>
  )
}
