'use client'

import { useEffect, useState, Suspense } from 'react'
import { createClient } from '@/lib/supabase'
import { 
  User, 
  Building2, 
  Building, 
  CreditCard, 
  Shield, 
  Zap, 
  Save, 
  Loader2, 
  Upload, 
  Smartphone, 
  Globe, 
  MapPin, 
  BadgePercent, 
  CreditCard as BillingIcon,
  Crown,
  CheckCircle2,
  X,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Lock,
  Download,
  ChevronRight,
  Mail,
  Phone,
  UserPlus,
  Users,
  Trash2,
  Info,
  MailCheck,
  Check,
  Briefcase
} from 'lucide-react'
import { useProfile } from '@/components/ProfileProvider'
import { useToast } from '@/components/ui/Toast'
import { cn } from '@/lib/utils'
import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'
import { Modal } from '@/components/ui/Modal'

const PRO_PRICE_ID = 'price_1T5IcaBmzwVDZyYxBaHS89Pz'

export default function SettingsPage() {
  const { profile, ownProfile, activeCompanyId, role, memberships } = useProfile()
  const [activeTab, setActiveTab] = useState('personal')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [submittingUpgrade, setSubmittingUpgrade] = useState(false)
  const [portalLoading, setPortalLoading] = useState(false)
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false)
  const [teamMembers, setTeamMembers] = useState<any[]>([])
  const [newMemberEmail, setNewMemberEmail] = useState('')
  const [newMemberRole, setNewMemberRole] = useState<'admin' | 'member'>('member')
  const [isInviting, setIsInviting] = useState(false)

  const [personalInfo, setPersonalInfo] = useState({
    full_name: '',
    email: '',
    phone: '',
    avatar_url: ''
  })

  const [companyInfo, setProfile] = useState<any>({
    company_name: '',
    tax_id: '',
    phone: '',
    website: '',
    address: '',
    currency: 'XOF',
    default_vat: 18,
    payment_info: '',
    logo_url: ''
  })

  const [security, setSecurity] = useState({
    password: '',
    confirmPassword: ''
  })

  const { toast } = useToast()
  const supabase = createClient()
  const isAdmin = role === 'admin'
  const isSuperAdmin = role === 'admin' && activeCompanyId === ownProfile?.id
  const isPro = profile?.subscription_status === 'pro' || profile?.subscription_status === 'active'

  useEffect(() => {
    if (profile) {
      setPersonalInfo({
        full_name: profile.full_name || '',
        email: profile.email || '',
        phone: profile.phone || '',
        avatar_url: profile.avatar_url || ''
      })
      setProfile(profile)
      setLoading(false)
    }
    if (activeCompanyId) {
      fetchTeamMembers()
    }
  }, [profile, activeCompanyId])

  const fetchTeamMembers = async () => {
    const { data, error } = await supabase
      .from('team_members')
      .select('*')
      .eq('profile_id', activeCompanyId)
    
    if (!error) setTeamMembers(data || [])
  }

  const handleUpdatePersonal = async (e?: React.FormEvent) => {
    if (e) e.preventDefault()
    setSaving(true)
    const { error } = await supabase
      .from('profiles')
      .update({
        full_name: personalInfo.full_name,
        phone: personalInfo.phone
      })
      .eq('id', ownProfile?.id)

    if (!error) toast('Profil personnel mis à jour')
    else toast('Erreur lors de la mise à jour', 'error')
    setSaving(false)
  }

  const handleUpdateProfile = async (e?: React.FormEvent) => {
    if (e) e.preventDefault()
    if (!isAdmin) return
    setSaving(true)
    const { error } = await supabase
      .from('profiles')
      .update(companyInfo)
      .eq('id', activeCompanyId)

    if (!error) toast('Informations entreprise mises à jour')
    else toast('Erreur lors de la mise à jour', 'error')
    setSaving(false)
  }

  const handleUpdateSecurity = async (e: React.FormEvent) => {
    e.preventDefault()
    if (security.password !== security.confirmPassword) {
      return toast('Les mots de passe ne correspondent pas', 'error')
    }
    setSaving(true)
    const { error } = await supabase.auth.updateUser({
      password: security.password
    })

    if (!error) {
      toast('Mot de passe mis à jour')
      setSecurity({ password: '', confirmPassword: '' })
    } else {
      toast(error.message, 'error')
    }
    setSaving(false)
  }

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !activeCompanyId) return

    setUploading(true)
    const fileExt = file.name.split('.').pop()
    const filePath = `${activeCompanyId}/logo.${fileExt}`

    const { error: uploadError } = await supabase.storage
      .from('logos')
      .upload(filePath, file, { upsert: true })

    if (!uploadError) {
      const { data: { publicUrl } } = supabase.storage
        .from('logos')
        .getPublicUrl(filePath)

      await supabase
        .from('profiles')
        .update({ logo_url: publicUrl })
        .eq('id', activeCompanyId)

      setProfile({ ...companyInfo, logo_url: publicUrl })
      toast('Logo mis à jour')
    } else {
      toast('Erreur lors de l\'upload', 'error')
    }
    setUploading(false)
  }

  const handleUpgrade = async () => {
    setSubmittingUpgrade(true)
    try {
      const response = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ priceId: PRO_PRICE_ID }),
      })
      const data = await response.json()
      if (data.url) window.location.href = data.url
      else throw new Error(data.error)
    } catch (err: any) {
      toast(err.message, 'error')
    }
    setSubmittingUpgrade(false)
  }

  const handlePortal = async () => {
    setPortalLoading(true)
    try {
      const response = await fetch('/api/stripe/portal', { method: 'POST' })
      const data = await response.json()
      if (data.url) window.location.href = data.url
      else throw new Error(data.error)
    } catch (err: any) {
      toast(err.message, 'error')
    }
    setPortalLoading(false)
  }

  const handleExportAllData = async () => {
    if (!activeCompanyId || !isAdmin) return
    setSaving(true)
    try {
      const tables = ['invoices', 'clients', 'products', 'expenses', 'activity_logs']
      const exportData: any = {}

      for (const table of tables) {
        const { data } = await supabase
          .from(table)
          .select('*')
          .eq(table === 'activity_logs' ? 'profile_id' : 'user_id', activeCompanyId)
        exportData[table] = data || []
      }

      const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `backup-smartdevis-${new Date().toISOString().split('T')[0]}.json`
      a.click()
      toast('Backup généré avec succès')
    } catch (err) {
      toast('Erreur lors du backup', 'error')
    }
    setSaving(false)
  }

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!isPro) return toast('Upgrade Pro requis', 'error')
    setIsInviting(true)
    
    const { error } = await supabase
      .from('team_members')
      .insert([{
        profile_id: activeCompanyId,
        email: newMemberEmail,
        role: newMemberRole,
        status: 'invited'
      }])

    if (!error) {
      toast(`Invitation envoyée à ${newMemberEmail}`)
      setIsInviteModalOpen(false)
      setNewMemberEmail('')
      fetchTeamMembers()
    } else {
      toast('Erreur lors de l\'invitation', 'error')
    }
    setIsInviting(false)
  }

  const handleDeleteMember = async (id: string) => {
    if (!confirm('Supprimer ce membre ?')) return
    const { error } = await supabase
      .from('team_members')
      .delete()
      .eq('id', id)

    if (!error) {
      toast('Membre supprimé')
      fetchTeamMembers()
    }
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-48 gap-6">
        <div className="w-16 h-16 border-4 border-slate-200 dark:border-slate-800 border-t-sky-600 rounded-full animate-spin"></div>
        <p className="text-slate-500 font-black uppercase tracking-widest text-xs">Configuration de l'espace de travail...</p>
      </div>
    )
  }

  return (
    <div className="max-w-[1400px] mx-auto space-y-12 pb-24">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-8">
        <div>
          <h1 className="text-4xl font-black tracking-tight mb-2">Paramètres Experts</h1>
          <p className="text-slate-500 font-medium italic">Personnalisez votre expérience et gérez votre infrastructure commerciale.</p>
        </div>
        <div className="flex gap-4">
            {activeTab === 'personal' && (
              <button 
                onClick={handleUpdatePersonal}
                disabled={saving}
                className="px-10 py-5 bg-sky-600 text-slate-950 font-black rounded-2xl hover:bg-sky-500 transition-all shadow-xl shadow-sky-600/20 active:scale-95 disabled:opacity-50 flex items-center gap-3 text-[10px] uppercase tracking-widest"
              >
                {saving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
                Enregistrer Profil
              </button>
            )}
            {activeTab === 'profile' && (
              <button 
                onClick={handleUpdateProfile}
                disabled={saving}
                className="px-10 py-5 bg-sky-600 text-slate-950 font-black rounded-2xl hover:bg-sky-500 transition-all shadow-xl shadow-sky-600/20 active:scale-95 disabled:opacity-50 flex items-center gap-3 text-[10px] uppercase tracking-widest"
              >
                {saving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
                Enregistrer Entreprise
              </button>
            )}
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-12">
          {/* Navigation Sidebar */}
          <aside className="space-y-2">
              {[
                { id: 'personal', label: 'Profil Personnel', icon: User },
                { id: 'profile', label: 'Mon Entreprise', icon: Building2 },
                { id: 'billing', label: 'Abonnement', icon: CreditCard },
                { id: 'team', label: 'Équipe', icon: Users },
                { id: 'security', label: 'Sécurité', icon: Shield },
                { id: 'infrastructure', label: 'Infrastructure', icon: Zap, adminOnly: true },
              ].filter(tab => !tab.adminOnly || isAdmin).map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "w-full flex items-center gap-4 px-6 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all",
                  activeTab === tab.id 
                    ? "bg-slate-950 text-white shadow-xl shadow-slate-950/20 scale-[1.02]" 
                    : "text-slate-400 hover:text-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800"
                )}
              >
                <tab.icon size={18} className={cn(activeTab === tab.id ? "text-sky-500" : "text-slate-400")} />
                {tab.label}
              </button>
            ))}
          </aside>

          <main className="lg:col-span-3">
            {activeTab === 'personal' ? (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                <div className="lg:col-span-2">
                  <form onSubmit={handleUpdatePersonal} className="space-y-6">
                    <section className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm space-y-8">
                      <header className="flex items-center gap-4 border-b border-slate-50 dark:border-slate-800 pb-5">
                        <div className="w-10 h-10 bg-indigo-50 dark:bg-indigo-500/10 rounded-xl flex items-center justify-center text-indigo-600 shadow-inner">
                          <User size={20} />
                        </div>
                        <div>
                          <h3 className="font-black text-lg tracking-tight">Informations de l'Agent</h3>
                          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Identité & Contact</p>
                        </div>
                      </header>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                          <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Nom complet</label>
                          <div className="relative group">
                            <User size={16} className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-sky-600 transition-colors" />
                            <input 
                              type="text" 
                              className="w-full pl-12 pr-6 py-3.5 bg-slate-50 dark:bg-slate-800 border-none rounded-2xl focus:ring-2 focus:ring-sky-600/20 font-bold text-sm transition-all"
                              value={personalInfo.full_name}
                              onChange={(e) => setPersonalInfo({ ...personalInfo, full_name: e.target.value })}
                            />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Email Professionnel</label>
                          <div className="relative group opacity-60">
                            <Mail size={16} className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400" />
                            <input 
                              type="email" 
                              readOnly
                              className="w-full pl-12 pr-6 py-3.5 bg-slate-50 dark:bg-slate-800 border-none rounded-2xl font-bold text-sm cursor-default"
                              value={personalInfo.email}
                            />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Téléphone Direct</label>
                          <div className="relative group">
                            <Phone size={16} className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-sky-600 transition-colors" />
                            <input 
                              type="text" 
                              className="w-full pl-12 pr-6 py-3.5 bg-slate-50 dark:bg-slate-800 border-none rounded-2xl focus:ring-2 focus:ring-sky-600/20 font-bold text-sm transition-all"
                              value={personalInfo.phone}
                              onChange={(e) => setPersonalInfo({ ...personalInfo, phone: e.target.value })}
                            />
                          </div>
                        </div>
                      </div>
                    </section>
                  </form>
                </div>

                <div className="space-y-6">
                  <section className="bg-white dark:bg-slate-900 p-7 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm text-center group">
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-6">Identité Visuelle</p>
                    <div className="relative inline-block group/avatar">
                      <div className="absolute -inset-1 bg-gradient-to-br from-sky-600 to-indigo-600 rounded-full blur-xl opacity-0 group-hover/avatar:opacity-20 transition-all duration-700" />
                      <div className="relative w-32 h-32 bg-slate-50 dark:bg-slate-800 rounded-full flex items-center justify-center overflow-hidden border-2 border-dashed border-slate-200 dark:border-slate-700 group-hover:border-sky-600 transition-all shadow-inner">
                        {personalInfo.avatar_url ? (
                          <img src={personalInfo.avatar_url} alt="Avatar" className="w-full h-full object-cover transition-transform group-hover/avatar:scale-110" />
                        ) : (
                          <div className="text-3xl font-black text-slate-300">{personalInfo.full_name?.[0]?.toUpperCase()}</div>
                        )}
                      </div>
                    </div>
                    <div className="mt-8 space-y-2">
                      <h4 className="font-black text-sm tracking-tight">Photo de Profil</h4>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Synchronisé avec votre identité</p>
                    </div>
                  </section>
                </div>
              </div>
            ) : activeTab === 'billing' ? (
              <div className="lg:col-span-3 space-y-12">
                <AnimatePresence>
                  {isPro && (
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="flex flex-col md:flex-row items-center gap-6 p-8 bg-sky-600 dark:bg-sky-500 text-slate-950 rounded-[2.5rem] shadow-xl shadow-sky-600/20 relative overflow-hidden"
                    >
                      <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl pointer-events-none" />
                      
                      <div className="w-16 h-16 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center flex-shrink-0">
                        <Crown size={32} className="text-white" />
                      </div>
                      
                      <div className="text-center md:text-left flex-grow">
                        <h3 className="font-black text-2xl mb-1 uppercase tracking-tight">Abonnement Pro Actif</h3>
                        <p className="text-sky-950 font-medium italic">Vous bénéficiez de toutes les fonctionnalités premium sans limites.</p>
                      </div>

                      <button
                        onClick={handlePortal}
                        disabled={portalLoading}
                        className="px-8 py-4 bg-slate-950 text-white hover:bg-slate-900 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all flex items-center gap-2 flex-shrink-0 disabled:opacity-50"
                      >
                        {portalLoading ? <Loader2 size={18} className="animate-spin" /> : <CreditCard size={18} />}
                        Gérer mon abonnement
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* Starter Plan */}
                  <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-[3rem] p-10 flex flex-col h-full relative group shadow-sm">
                    <div className="mb-8">
                      <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-4 flex items-center gap-2">
                        <Zap size={14} />
                        Plan Starter
                      </p>
                      <div className="flex items-end gap-2">
                        <span className="text-5xl font-black text-slate-950 dark:text-white tracking-tighter">0 FCFA</span>
                        <span className="text-slate-400 font-bold text-xs pb-2 uppercase tracking-widest">/mois</span>
                      </div>
                      <p className="text-slate-500 text-sm font-medium mt-4 italic leading-relaxed">Idéal pour les indépendants qui débutent leur activité commerciale.</p>
                    </div>

                    <ul className="space-y-4 mb-10 flex-grow">
                      {[
                        { text: '5 documents par mois', included: true },
                        { text: 'Gestion des clients limitée', included: true },
                        { text: 'Modèles standards', included: true },
                        { text: 'Multi-utilisateurs', included: false },
                        { text: 'Analytiques avancées', included: false },
                        { text: 'Support prioritaire', included: false },
                      ].map((item, i) => (
                        <li key={i} className="flex items-center gap-4">
                          {item.included ? (
                            <CheckCircle2 size={18} className="text-emerald-500 shrink-0" />
                          ) : (
                            <X size={18} className="text-slate-300 dark:text-slate-700 shrink-0" />
                          )}
                          <span className={cn("text-xs font-bold tracking-tight", item.included ? "text-slate-700 dark:text-slate-300" : "text-slate-400")}>{item.text}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-auto">
                      <div className={cn(
                        "w-full py-4 rounded-2xl text-center font-black text-[10px] uppercase tracking-widest",
                        !isPro ? "bg-slate-50 dark:bg-slate-800 text-slate-400 border border-slate-100 dark:border-slate-700" : "bg-slate-100 dark:bg-slate-800 text-slate-500 opacity-50"
                      )}>
                        {!isPro ? 'Plan Actuel' : 'Plan Standard'}
                      </div>
                    </div>
                  </div>

                  {/* Pro Plan */}
                  <div className="bg-slate-950 text-white rounded-[3rem] p-10 flex flex-col h-full relative overflow-hidden shadow-2xl group border-2 border-sky-500/30">
                    <div className="absolute top-8 right-8">
                      <div className="bg-sky-600 text-slate-950 text-[10px] font-black px-4 py-1.5 rounded-full uppercase tracking-widest shadow-lg">
                        Recommandé
                      </div>
                    </div>

                    <div className="mb-8 relative z-10">
                      <p className="text-[10px] font-black uppercase tracking-widest text-sky-500 mb-4 flex items-center gap-2">
                        <Crown size={14} className="fill-sky-500" />
                        SmartDevis Pro
                      </p>
                      <div className="flex items-end gap-2">
                        <span className="text-5xl font-black text-white tracking-tighter">5 000 FCFA</span>
                        <span className="text-sky-500/50 font-bold text-xs pb-2 uppercase tracking-widest">/mois</span>
                      </div>
                      <p className="text-slate-400 text-sm font-medium mt-4 italic leading-relaxed">La puissance maximale pour automatiser votre croissance et votre équipe.</p>
                    </div>

                    <ul className="space-y-4 mb-10 flex-grow relative z-10">
                      {[
                        { text: 'Documents & Devis illimités' },
                        { text: 'Intelligence Artificielle Premium' },
                        { text: 'Multi-utilisateurs (Équipe)' },
                        { text: 'Analyses & Statistiques ROI' },
                        { text: 'Signature digitale sécurisée' },
                        { text: 'Support Expert 24/7' },
                      ].map((item, i) => (
                        <li key={i} className="flex items-center gap-4">
                          <Zap size={18} className="text-sky-500 fill-sky-500 shrink-0" />
                          <span className="text-xs font-bold tracking-tight text-slate-200">{item.text}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="relative z-10 mt-auto">
                      {isPro ? (
                        <div className="w-full py-4 rounded-2xl bg-sky-500/10 border border-sky-500/30 text-sky-400 font-black text-center text-[10px] uppercase tracking-widest flex items-center justify-center gap-2">
                          <ShieldCheck size={18} />
                          Abonnement Actif
                        </div>
                      ) : (
                        <button
                          onClick={handleUpgrade}
                          disabled={submittingUpgrade}
                          className="w-full py-5 rounded-2xl bg-sky-600 hover:bg-sky-500 text-slate-950 font-black transition-all hover:shadow-[0_0_30px_rgba(2,132,199,0.4)] active:scale-[0.98] disabled:opacity-70 flex items-center justify-center gap-3 text-[10px] uppercase tracking-widest"
                        >
                          {submittingUpgrade ? <Loader2 size={18} className="animate-spin" /> : <ArrowRight size={18} />}
                          Passer au Plan Pro
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-8">
                  <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 flex items-center gap-4 shadow-sm group hover:border-sky-600 transition-all">
                    <div className="w-12 h-12 bg-sky-50 dark:bg-sky-500/10 rounded-2xl flex items-center justify-center text-sky-600 shadow-inner group-hover:scale-110 transition-transform">
                      <Lock size={20} />
                    </div>
                    <div>
                      <p className="font-black text-sm uppercase tracking-tight">Stripe Secure</p>
                      <p className="text-[10px] text-slate-500 font-medium italic">Paiements chiffrés</p>
                    </div>
                  </div>
                  <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 flex items-center gap-4 shadow-sm group hover:border-emerald-500 transition-all">
                    <div className="w-12 h-12 bg-emerald-50 dark:bg-emerald-500/10 rounded-2xl flex items-center justify-center text-emerald-500 shadow-inner group-hover:scale-110 transition-transform">
                      <CheckCircle2 size={20} />
                    </div>
                    <div>
                      <p className="font-black text-sm uppercase tracking-tight">Sans Engagement</p>
                      <p className="text-[10px] text-slate-500 font-medium italic">Annulation en 1 clic</p>
                    </div>
                  </div>
                  <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 flex items-center gap-4 shadow-sm group hover:border-amber-500 transition-all">
                    <div className="w-12 h-12 bg-amber-50 dark:bg-amber-500/10 rounded-2xl flex items-center justify-center text-amber-500 shadow-inner group-hover:scale-110 transition-transform">
                      <Zap size={20} />
                    </div>
                    <div>
                      <p className="font-black text-sm uppercase tracking-tight">Support Prioritaire</p>
                      <p className="text-[10px] text-slate-500 font-medium italic">Réponse en {"<"} 2h</p>
                    </div>
                  </div>
                </div>
              </div>
            ) : activeTab === 'infrastructure' ? (
              <div className="lg:col-span-3 space-y-12">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                  <section className="bg-white dark:bg-slate-900 p-10 rounded-[3.5rem] border border-slate-100 dark:border-slate-800 shadow-sm space-y-8">
                    <header className="flex items-center gap-6 border-b border-slate-50 dark:border-slate-800 pb-8">
                      <div className="w-16 h-16 bg-sky-50 dark:bg-sky-500/10 rounded-[2rem] flex items-center justify-center text-sky-600 shadow-inner">
                        <Shield size={32} />
                      </div>
                      <div>
                        <h3 className="font-black text-2xl tracking-tight">Souveraineté des Données</h3>
                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">RGPD & Backup intégral</p>
                      </div>
                    </header>

                    <div className="space-y-6">
                      <p className="text-sm text-slate-500 font-medium italic leading-relaxed">
                        Chez SmartDevis, nous croyons que vos données vous appartiennent. Vous pouvez exporter l'intégralité de votre base de données commerciale en un clic pour vos archives ou pour une migration.
                      </p>

                      <div className="p-6 bg-slate-50 dark:bg-slate-800 rounded-3xl border border-slate-100 dark:border-slate-700/50 space-y-4">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-white dark:bg-slate-900 rounded-xl flex items-center justify-center text-sky-600 shadow-sm">
                            <Download size={20} />
                          </div>
                          <div className="flex-1">
                            <p className="font-black text-sm">Backup (.json)</p>
                            
                          </div>
                          {isAdmin ? (
                            <button 
                              onClick={handleExportAllData}
                              disabled={saving}
                              className="px-6 py-3 bg-sky-600 text-slate-950 font-black rounded-xl hover:bg-sky-500 transition-all text-[10px] uppercase tracking-widest flex items-center gap-2 shadow-lg shadow-sky-600/20 active:scale-95 disabled:opacity-50"
                            >
                              {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                              Exporter Tout
                            </button>
                          ) : (
                            <div className="px-4 py-2 bg-slate-100 dark:bg-slate-900 rounded-xl text-[8px] font-black uppercase text-slate-400">
                              Admin Requis
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </section>

                  <section className="bg-slate-950 text-white p-10 rounded-[3.5rem] shadow-2xl space-y-8 relative overflow-hidden group">
                    <div className="absolute -top-10 -right-10 opacity-10 group-hover:scale-110 transition-transform duration-1000">
                      <Briefcase size={300} />
                    </div>
                    
                    <header className="relative z-10 flex items-center gap-6 border-b border-white/10 pb-8">
                      <div className="w-16 h-16 bg-white/10 rounded-[2rem] flex items-center justify-center text-sky-400 shadow-xl backdrop-blur-md">
                        <Zap size={32} fill="currentColor" />
                      </div>
                      <div>
                        <h3 className="font-black text-2xl tracking-tight">Journal d'Audit</h3>
                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Historique des opérations</p>
                      </div>
                    </header>

                    <div className="relative z-10 space-y-6">
                      <p className="text-sm text-slate-400 font-medium italic leading-relaxed">
                        Chaque modification sur vos documents, clients ou produits est historisée. En cas de litige ou d'erreur d'équipe, vous pouvez retracer l'origine de chaque action.
                      </p>
                      
                      {isAdmin ? (
                        <Link 
                          href="/dashboard/activity"
                          className="flex items-center gap-4 p-6 bg-white/5 rounded-3xl border border-white/10 hover:bg-white/10 hover:border-sky-500/30 transition-all group/link"
                        >
                          <div className="w-10 h-10 bg-sky-600 rounded-xl flex items-center justify-center text-slate-950 shadow-lg group-hover/link:scale-110 transition-transform">
                            <ChevronRight size={20} />
                          </div>
                          <div className="flex-1">
                            <p className="font-black text-sm">Consulter le Journal</p>
                            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Traçabilité complète des agents</p>
                          </div>
                        </Link>
                      ) : (
                        <div className="p-6 bg-white/5 rounded-3xl border border-white/10 opacity-50 flex items-center gap-4">
                          <Lock size={20} className="text-slate-500" />
                          <p className="text-[10px] font-black uppercase tracking-widest">Accès réservé aux administrateurs</p>
                        </div>
                      )}
                    </div>
                  </section>
                </div>
              </div>
            ) : activeTab === 'security' ? (
              <div className="lg:col-span-3">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  <div className="lg:col-span-2">
                    <form onSubmit={handleUpdateSecurity} className="space-y-6">
                      <section className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm space-y-6">
                        <header className="flex items-center gap-4 border-b border-slate-50 dark:border-slate-800 pb-5">
                          <div className="w-10 h-10 bg-red-50 dark:bg-red-500/10 rounded-xl flex items-center justify-center text-red-600 shadow-inner">
                            <Shield size={20} />
                          </div>
                          <div>
                            <h3 className="font-black text-lg tracking-tight">Sécurité du Compte</h3>
                            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Authentification & Accès</p>
                          </div>
                        </header>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Nouveau Mot de Passe</label>
                            <div className="relative group">
                              <Shield size={16} className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-sky-600 transition-colors" />
                              <input 
                                type="password" 
                                className="w-full pl-12 pr-6 py-3.5 bg-slate-50 dark:bg-slate-800 border-none rounded-2xl focus:ring-2 focus:ring-sky-600/20 font-bold text-sm transition-all"
                                value={security.password}
                                onChange={(e) => setSecurity({ ...security, password: e.target.value })}
                                placeholder="••••••••"
                              />
                            </div>
                          </div>
                          <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Confirmer le Mot de Passe</label>
                            <div className="relative group">
                              <Shield size={16} className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-sky-600 transition-colors" />
                              <input 
                                type="password" 
                                className="w-full pl-12 pr-6 py-3.5 bg-slate-50 dark:bg-slate-800 border-none rounded-2xl focus:ring-2 focus:ring-sky-600/20 font-bold text-sm transition-all"
                                value={security.confirmPassword}
                                onChange={(e) => setSecurity({ ...security, confirmPassword: e.target.value })}
                                placeholder="••••••••"
                              />
                            </div>
                          </div>
                        </div>

                        <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-800">
                          <p className="text-[10px] text-slate-500 font-medium italic leading-relaxed">
                            Note: Pour modifier votre adresse email, veuillez contacter le support pour une vérification d'identité. Le changement de mot de passe est immédiat.
                          </p>
                        </div>

                        <button 
                          type="submit"
                          disabled={saving}
                          className="w-full py-4 bg-slate-950 text-white font-black rounded-2xl hover:opacity-90 transition-all text-[10px] uppercase tracking-widest flex items-center justify-center gap-2"
                        >
                          {saving ? <Loader2 size={18} className="animate-spin" /> : <Lock size={18} />}
                          Mettre à jour la sécurité
                        </button>
                      </section>
                    </form>
                  </div>
                  <div className="space-y-6">
                    <section className="bg-slate-950 text-white p-7 rounded-[2.5rem] shadow-2xl space-y-6 relative overflow-hidden group">
                      <div className="relative z-10 space-y-4">
                        <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center shadow-lg">
                          <Shield size={24} className="text-sky-400" />
                        </div>
                        <div className="space-y-2">
                          <h4 className="font-black text-xl tracking-tight leading-tight">Protection Avancée</h4>
                          <p className="text-[10px] text-slate-400 font-medium leading-relaxed opacity-80">
                            Utilisez un mot de passe robuste combinant lettres, chiffres et symboles pour une sécurité optimale.
                          </p>
                        </div>
                      </div>
                    </section>
                  </div>
                </div>
              </div>
            ) : activeTab === 'profile' ? (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                <div className={cn(isAdmin ? "lg:col-span-2" : "lg:col-span-3", "space-y-6")}>
                  <form onSubmit={handleUpdateProfile} className="space-y-6">
                    <section className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm space-y-8">
                      <header className="flex items-center gap-4 border-b border-slate-50 dark:border-slate-800 pb-5">
                        <div className="w-10 h-10 bg-sky-50 dark:bg-sky-500/10 rounded-xl flex items-center justify-center text-sky-600 shadow-inner">
                          <Building size={20} />
                        </div>
                        <div>
                          <h3 className="font-black text-lg tracking-tight">Identité Commerciale</h3>
                          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                            {isAdmin ? 'Documents & Facturation' : 'Informations Générales'}
                          </p>
                        </div>
                      </header>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className={cn("space-y-2", !isAdmin && "md:col-span-2")}>
                          <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Raison Sociale</label>
                          <div className="relative group">
                            <Building size={16} className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-sky-600 transition-colors" />
                            <input 
                              type="text" 
                              readOnly={!isAdmin}
                              className={cn(
                                "w-full pl-12 pr-6 py-3.5 bg-slate-50 dark:bg-slate-800 border-none rounded-2xl font-bold text-sm transition-all",
                                isAdmin ? "focus:ring-2 focus:ring-sky-600/20" : "cursor-default opacity-80"
                              )}
                              value={companyInfo.company_name || ''}
                              onChange={(e) => setProfile({ ...companyInfo, company_name: e.target.value })}
                            />
                          </div>
                        </div>

                        {isAdmin && (
                          <>
                            <div className="space-y-2">
                              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Numéro Fiscal (IFU / tax id)</label>
                              <div className="relative group">
                                <BadgePercent size={16} className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-sky-600 transition-colors" />
                                <input 
                                  type="text" 
                                  className="w-full pl-12 pr-6 py-3.5 bg-slate-50 dark:bg-slate-800 border-none rounded-2xl focus:ring-2 focus:ring-sky-600/20 font-bold text-sm transition-all"
                                  value={companyInfo.tax_id || ''}
                                  onChange={(e) => setProfile({ ...companyInfo, tax_id: e.target.value })}
                                  placeholder="Ex: 1234567890"
                                />
                              </div>
                            </div>
                            <div className="space-y-2">
                              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Téléphone Direct</label>
                              <div className="relative group">
                                <Smartphone size={16} className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-sky-600 transition-colors" />
                                <input 
                                  type="text" 
                                  className="w-full pl-12 pr-6 py-3.5 bg-slate-50 dark:bg-slate-800 border-none rounded-2xl focus:ring-2 focus:ring-sky-600/20 font-bold text-sm transition-all"
                                  value={companyInfo.phone || ''}
                                  onChange={(e) => setProfile({ ...companyInfo, phone: e.target.value })}
                                />
                              </div>
                            </div>
                            <div className="space-y-2">
                              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Site Web Vitrine</label>
                              <div className="relative group">
                                <Globe size={16} className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-sky-600 transition-colors" />
                                <input 
                                  type="text" 
                                  className="w-full pl-12 pr-6 py-3.5 bg-slate-50 dark:bg-slate-800 border-none rounded-2xl focus:ring-2 focus:ring-sky-600/20 font-bold text-sm transition-all"
                                  value={companyInfo.website || ''}
                                  onChange={(e) => setProfile({ ...companyInfo, website: e.target.value })}
                                  placeholder="https://..."
                                />
                              </div>
                            </div>
                            <div className="md:col-span-2 space-y-2">
                              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Adresse Officielle</label>
                              <div className="relative group">
                                <MapPin size={16} className="absolute left-5 top-5 text-slate-400 group-focus-within:text-sky-600 transition-colors" />
                                <textarea 
                                  rows={3}
                                  className="w-full pl-12 pr-6 py-3.5 bg-slate-50 dark:bg-slate-800 border-none rounded-2xl focus:ring-2 focus:ring-sky-600/20 font-bold text-sm transition-all resize-none"
                                  value={companyInfo.address || ''}
                                  onChange={(e) => setProfile({ ...companyInfo, address: e.target.value })}
                                />
                              </div>
                            </div>
                          </>
                        )}
                      </div>
                    </section>

                    {isAdmin && (
                      <section className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm space-y-8">
                        <header className="flex items-center gap-4 border-b border-slate-50 dark:border-slate-800 pb-5">
                          <div className="w-10 h-10 bg-indigo-50 dark:bg-indigo-500/10 rounded-xl flex items-center justify-center text-indigo-600 shadow-inner">
                            <CreditCard size={20} />
                          </div>
                          <div>
                            <h3 className="font-black text-lg tracking-tight">Trésorerie & Fiscalité</h3>
                            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Préférences Monétaires</p>
                          </div>
                        </header>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Devise Principale</label>
                            <select 
                              className="w-full px-6 py-3.5 bg-slate-50 dark:bg-slate-800 border-none rounded-2xl focus:ring-2 focus:ring-sky-600/20 font-bold text-sm appearance-none cursor-pointer"
                              value={companyInfo.currency || 'XOF'}
                              onChange={(e) => setProfile({ ...companyInfo, currency: e.target.value })}
                            >
                              <option value="XOF">FCFA (XOF)</option>
                              <option value="EUR">Euro (€)</option>
                              <option value="USD">Dollar ($)</option>
                            </select>
                          </div>
                          <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">TVA Appliquée (%)</label>
                            <input 
                              type="number" 
                              className="w-full px-6 py-3.5 bg-slate-50 dark:bg-slate-800 border-none rounded-2xl focus:ring-2 focus:ring-sky-600/20 font-bold text-sm transition-all"
                              value={companyInfo.default_vat}
                              onChange={(e) => setProfile({ ...companyInfo, default_vat: Number(e.target.value) })}
                            />
                          </div>
                          <div className="md:col-span-2 space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Détails Bancaires (RIB / SWIFT)</label>
                            <textarea 
                              rows={3}
                              className="w-full px-6 py-3.5 bg-slate-50 dark:bg-slate-800 border-none rounded-2xl focus:ring-2 focus:ring-sky-600/20 font-bold text-sm transition-all resize-none"
                              value={companyInfo.payment_info || ''}
                              onChange={(e) => setProfile({ ...companyInfo, payment_info: e.target.value })}
                              placeholder="Ex: IBAN: FR76 1234... BIC: ABCDEF..."
                            />
                          </div>
                        </div>
                      </section>
                    )}

                    {!isAdmin && (
                      <div className="p-8 bg-sky-50 dark:bg-sky-500/5 rounded-3xl border border-sky-100 dark:border-sky-500/10 flex items-start gap-4">
                        <Info className="text-sky-600 shrink-0 mt-0.5" size={20} />
                        <div className="space-y-1">
                          <p className="font-black text-sm text-sky-950 dark:text-sky-400">Collaboration en Équipe</p>
                          <p className="text-xs text-slate-500 font-medium italic">
                            Vous travaillez au sein de l'organisation <span className="font-black text-slate-700 dark:text-slate-300">"{profile.company_name}"</span>. 
                            Seuls les administrateurs peuvent modifier les paramètres structurels de l'entreprise.
                          </p>
                        </div>
                      </div>
                    )}
                  </form>
                </div>

                {isAdmin && (
                  <div className="space-y-6">
                    <section className="bg-white dark:bg-slate-900 p-7 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm text-center group">
                      <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-6">Brand Identity</p>
                      <div className="relative inline-block group/logo">
                        <div className="absolute -inset-1 bg-gradient-to-br from-sky-600 to-indigo-600 rounded-[2rem] blur-xl opacity-0 group-hover/logo:opacity-20 transition-all duration-700" />
                        <div className="relative w-32 h-32 bg-slate-50 dark:bg-slate-800 rounded-[2rem] flex items-center justify-center overflow-hidden border-2 border-dashed border-slate-200 dark:border-slate-700 group-hover:border-sky-600 transition-all shadow-inner">
                          {companyInfo.logo_url ? (
                            <img src={companyInfo.logo_url} alt="Logo" className="w-full h-full object-contain p-4 transition-transform group-hover/logo:scale-110" />
                          ) : (
                            <Building size={32} className="text-slate-300 group-hover/logo:text-sky-600 transition-all animate-pulse" />
                          )}
                        </div>
                        <label className="absolute -bottom-2 -right-2 w-10 h-10 bg-sky-600 text-slate-950 rounded-xl flex items-center justify-center cursor-pointer shadow-2xl hover:bg-sky-500 hover:scale-110 active:scale-95 transition-all ring-4 ring-white dark:ring-slate-900">
                          <input type="file" className="hidden" onChange={handleLogoUpload} accept="image/*" />
                          {uploading ? <Loader2 size={18} className="animate-spin" /> : <Upload size={18} />}
                        </label>
                      </div>
                      <div className="mt-8 space-y-2">
                        <h4 className="font-black text-sm tracking-tight">Logo Officiel</h4>
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">SVG, PNG, JPG (Max 2MB)</p>
                      </div>
                    </section>
          
                    {!isPro && (
                      <section className="bg-slate-950 dark:bg-white text-white dark:text-slate-950 p-7 rounded-[2.5rem] shadow-2xl space-y-6 relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:scale-125 transition-transform duration-700">
                          <Zap size={100} className="fill-current" />
                        </div>
                        <div className="relative z-10 space-y-5">
                          <div className="w-12 h-12 bg-white/10 dark:bg-slate-950/5 rounded-xl flex items-center justify-center shadow-lg">
                            <Sparkles size={24} className="text-sky-400" />
                          </div>
                          <div className="space-y-2">
                            <h4 className="font-black text-xl tracking-tight leading-tight">Accélérez votre Business</h4>
                            <p className="text-[10px] text-slate-400 dark:text-slate-500 font-medium leading-relaxed opacity-80">
                              Signature électronique, Relances IA automatiques et Multi-utilisateurs.
                            </p>
                          </div>
                          <button 
                            onClick={() => setActiveTab('billing')}
                            className="block w-full py-4 bg-sky-600 text-slate-950 font-black rounded-xl hover:bg-sky-500 transition-all text-center text-[9px] uppercase tracking-[0.2em] shadow-xl shadow-sky-600/30 active:scale-[0.98]"
                          >
                            Upgrade to SmartDevis Pro
                          </button>
                        </div>
                      </section>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <div className="lg:col-span-3">
                {/* Team Management Section */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                  <div className="lg:col-span-2 space-y-8">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                      <div>
                        <h3 className="font-black text-2xl tracking-tight">Experts Collaborateurs</h3>
                        <p className="text-sm text-slate-500 font-medium italic">Gérez les permissions et l'accès à votre écosystème.</p>
                      </div>
                      {isAdmin && (
                        <button 
                          onClick={() => {
                            if (!isPro) {
                              toast('Upgrade vers SmartDevis Pro requis pour inviter des membres', 'error')
                            } else {
                              setIsInviteModalOpen(true)
                            }
                          }}
                          className={cn(
                            "px-6 py-3 font-black rounded-2xl transition-all flex items-center gap-3 text-[10px] uppercase tracking-widest shadow-xl active:scale-95",
                            isPro ? "bg-slate-950 dark:bg-white text-white dark:text-slate-950 hover:opacity-90" : "bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed"
                          )}
                        >
                         
                          Ajouter un membre
                        </button>
                      )}
                    </div>

                    <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden">
                      <div className="divide-y divide-slate-50 dark:divide-slate-800">
                        {/* Active User (Owner) */}
                        <div className="p-5 flex items-center justify-between group hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-all">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-sky-600 rounded-2xl flex items-center justify-center text-slate-950 font-black shadow-lg shadow-sky-600/20 text-lg group-hover:-rotate-3 transition-transform shrink-0">
                              {ownProfile?.email?.[0].toUpperCase()}
                            </div>
                            <div>
                              <p className="font-black text-sm flex items-center gap-3">
                                {ownProfile?.full_name || 'Propriétaire'}
                                <span className="px-2 py-0.5 bg-sky-100 dark:bg-sky-500/20 text-sky-600 text-[8px] font-black uppercase tracking-widest rounded-lg border border-sky-200 dark:border-sky-500/20">Admin Suprême</span>
                              </p>
                              <p className="text-[10px] text-slate-400 font-medium mt-0.5">{ownProfile?.email}</p>
                            </div>
                          </div>
                        </div>

                        {/* Team Members List */}
                        {!isPro ? (
                          <div className="p-16 text-center space-y-8">
                            <div className="w-20 h-20 bg-sky-50 dark:bg-sky-500/10 rounded-[2rem] flex items-center justify-center mx-auto text-sky-600 shadow-inner relative">
                              <Users size={40} />
                              <div className="absolute -top-2 -right-2 w-8 h-8 bg-amber-500 text-slate-950 rounded-full flex items-center justify-center border-4 border-white dark:border-slate-900">
                                 <Sparkles size={16} />
                              </div>
                            </div>
                            <div className="max-w-md mx-auto space-y-4">
                              <h3 className="text-xl font-black tracking-tight">Travaillez en Équipe avec Pro</h3>
                              <p className="text-slate-500 font-medium italic text-sm leading-relaxed">
                                Passez à la version Pro pour inviter vos collaborateurs, déléguer des tâches et centraliser votre gestion commerciale.
                              </p>
                              <button onClick={() => setActiveTab('billing')} className="inline-flex items-center gap-2 px-8 py-4 bg-sky-600 text-slate-950 font-black rounded-2xl hover:bg-sky-500 transition-all text-[10px] uppercase tracking-widest shadow-xl shadow-sky-600/20 mt-4">
                                Découvrir SmartDevis Pro
                                <ChevronRight size={16} />
                              </button>
                            </div>
                          </div>
                        ) : teamMembers.length === 0 ? (
                          <div className="p-16 text-center space-y-4">
                            <div className="w-16 h-16 bg-slate-50 dark:bg-slate-800 rounded-2xl flex items-center justify-center mx-auto text-slate-200 shadow-inner">
                              <Users size={32} />
                            </div>
                            <p className="text-slate-500 font-bold italic text-sm">Seul au sommet ? Invitez vos experts pour conquérir plus vite.</p>
                          </div>
                        ) : (
                          teamMembers.map((member) => (
                            <div key={member.id} className="p-5 flex items-center justify-between group hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-all">
                              <div className="flex items-center gap-4">
                                <div className={cn(
                                  "w-12 h-12 rounded-2xl flex items-center justify-center text-white font-black text-lg shadow-lg transition-transform group-hover:scale-110 shrink-0",
                                  member.status === 'active' ? "bg-indigo-600 shadow-indigo-600/20" : "bg-slate-400 shadow-slate-400/20"
                                )}>
                                  {member.email[0].toUpperCase()}
                                </div>
                                <div>
                                  <p className="font-black text-sm flex items-center gap-3">
                                    {member.email.split('@')[0]}
                                    <span className={cn(
                                      "px-2 py-0.5 text-[8px] font-black uppercase tracking-widest rounded-lg border",
                                      member.role === 'admin' ? "bg-amber-100 dark:bg-amber-500/20 text-amber-600 border-amber-200 dark:border-amber-500/30" : "bg-slate-100 dark:bg-slate-800 text-slate-500 border-slate-200 dark:border-slate-700"
                                    )}>
                                      {member.role === 'admin' ? 'Admin' : 'Expert'}
                                    </span>
                                    {member.status === 'invited' && (
                                      <span className="px-2 py-0.5 bg-sky-50 dark:bg-sky-950/30 text-sky-600 text-[8px] font-black uppercase tracking-widest rounded-lg border border-sky-100 dark:border-sky-900/30 animate-pulse">En attente</span>
                                    )}
                                    {member.status === 'rejected' && (
                                      <span className="px-2 py-0.5 bg-red-50 dark:bg-red-950/30 text-red-600 text-[8px] font-black uppercase tracking-widest rounded-lg border border-red-100 dark:border-red-900/30">Refusé</span>
                                    )}
                                  </p>
                                  <p className="text-[10px] text-slate-400 font-medium mt-0.5">{member.email}</p>
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                {isAdmin && (
                                  <button 
                                    onClick={() => handleDeleteMember(member.id)}
                                    className="w-10 h-10 flex items-center justify-center text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-xl transition-all shadow-sm active:scale-90"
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

                
              </div>
            </div>
          )}
        </main>
      </div>

      <Modal
        isOpen={isInviteModalOpen}
        onClose={() => setIsInviteModalOpen(false)}
        title="Nouveau Collaborateur"
        description="Ajoutez un expert à votre équipe stratégique."
        size="md"
      >
        <form onSubmit={handleAddMember} className="space-y-6 pt-2">
          <div className="space-y-2">
            <div className="relative group">
              <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-sky-600 transition-colors" />
              <input 
                type="email" 
                required
                placeholder="Email de l'expert"
                className="w-full pl-11 pr-4 py-3.5 bg-slate-50 dark:bg-slate-800 border-none rounded-xl focus:ring-2 focus:ring-sky-600/20 font-bold text-sm outline-none"
                value={newMemberEmail}
                onChange={(e) => setNewMemberEmail(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setNewMemberRole('member')}
              className={cn(
                "p-4 rounded-xl border-2 transition-all text-left group relative overflow-hidden",
                newMemberRole === 'member' 
                  ? "border-sky-600 bg-sky-50 dark:bg-sky-950/20 shadow-lg shadow-sky-600/5" 
                  : "border-slate-50 dark:border-slate-800 hover:border-slate-100 bg-slate-50 dark:bg-slate-800/50"
              )}
            >
              <div className={cn("text-[9px] font-black uppercase tracking-widest transition-colors", newMemberRole === 'member' ? "text-sky-600" : "text-slate-400")}>Expert</div>
              <p className="text-[10px] text-slate-500 font-medium leading-tight">Accès standard</p>
              {newMemberRole === 'member' && <div className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-sky-600" />}
            </button>
            <button
              type="button"
              onClick={() => setNewMemberRole('admin')}
              className={cn(
                "p-4 rounded-xl border-2 transition-all text-left group relative overflow-hidden",
                newMemberRole === 'admin' 
                  ? "border-sky-600 bg-sky-50 dark:bg-sky-950/20 shadow-lg shadow-sky-600/5" 
                  : "border-slate-50 dark:border-slate-800 hover:border-slate-100 bg-slate-50 dark:bg-slate-800/50"
              )}
            >
              <div className={cn("text-[9px] font-black uppercase tracking-widest transition-colors", newMemberRole === 'admin' ? "text-sky-600" : "text-slate-400")}>Admin</div>
              <p className="text-[10px] text-slate-500 font-medium leading-tight">Contrôle total</p>
              {newMemberRole === 'admin' && <div className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-sky-600" />}
            </button>
          </div>

          <div className="flex gap-3 pt-2">
            <button 
              type="button"
              onClick={() => setIsInviteModalOpen(false)}
              className="flex-1 py-3.5 bg-slate-100 dark:bg-slate-800 text-slate-500 font-black rounded-xl hover:bg-slate-200 transition-all text-[9px] uppercase tracking-widest"
            >
              Annuler
            </button>
            <button 
              type="submit"
              disabled={isInviting || !newMemberEmail}
              className="flex-[2] py-3.5 bg-sky-600 text-slate-950 font-black rounded-xl hover:bg-sky-500 transition-all shadow-xl shadow-sky-600/20 disabled:opacity-50 flex items-center justify-center gap-2 text-[9px] uppercase tracking-widest"
            >
              {isInviting ? <Loader2 size={16} className="animate-spin" /> : <MailCheck size={16} />}
              Envoyer l'Invitation
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
