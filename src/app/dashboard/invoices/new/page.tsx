'use client'

import { useEffect, useState, Suspense } from 'react'
import { createClient } from '@/lib/supabase'
import { InvoiceEditor } from '@/components/InvoiceEditor'
import { useSearchParams } from 'next/navigation'
import { useProfile } from '@/components/ProfileProvider'

function NewInvoiceContent() {
  const { activeCompanyId } = useProfile()
  const [clients, setClients] = useState<any[]>([])
  const [initialData, setInitialData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const supabase = createClient()
  const searchParams = useSearchParams()
  const initialPrompt = searchParams.get('prompt') || ''
  const type = (searchParams.get('type') as 'invoice' | 'quote') || 'invoice'
  const editId = searchParams.get('id')

  useEffect(() => {
    const fetchData = async () => {
      if (!activeCompanyId) return
      
      const { data: clientsData } = await supabase
        .from('clients')
        .select('*')
        .eq('user_id', activeCompanyId)
        .order('name')
      
      if (clientsData) setClients(clientsData)

      if (editId) {
        const { data: invoiceData } = await supabase
          .from('invoices')
          .select('*, invoice_items(*)')
          .eq('id', editId)
          .single()
        
        if (invoiceData) setInitialData(invoiceData)
      }
      
      setLoading(false)
    }

    fetchData()
  }, [editId, activeCompanyId])

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 gap-4">
        <div className="w-12 h-12 border-4 border-slate-200 dark:border-slate-800 border-t-sky-600 rounded-full animate-spin"></div>
        <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">Préparation de l'éditeur...</p>
      </div>
    )
  }

  return <InvoiceEditor clients={clients} initialPrompt={initialPrompt} type={type} initialData={initialData} />
}

export default function NewInvoicePage() {
  return (
    <Suspense fallback={<div>Chargement...</div>}>
      <NewInvoiceContent />
    </Suspense>
  )
}
