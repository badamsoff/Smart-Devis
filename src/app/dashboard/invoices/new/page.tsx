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
    const quoteId = searchParams.get('quoteId')
    const depositPercent = searchParams.get('deposit') // 30 for 30%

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
        } else if (quoteId) {
          const { data: quoteData } = await supabase
            .from('invoices')
            .select('*, invoice_items(*)')
            .eq('id', quoteId)
            .single()
          
          if (quoteData) {
            let items = quoteData.invoice_items || []
            let notes = quoteData.notes || ''
            let number = `FAC-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`

            if (depositPercent) {
              const percent = parseInt(depositPercent)
              const totalAmount = quoteData.total_amount || 0
              const depositAmount = (totalAmount * percent) / 100
              
              items = [{
                id: Math.random().toString(),
                description: `Acompte de ${percent}% sur le devis #${quoteData.number}`,
                quantity: 1,
                unit_price: depositAmount,
                amount: depositAmount
              }]
              notes = `Facture d'acompte (${percent}%) correspondant au devis #${quoteData.number}.\n\n` + (quoteData.notes || '')
              number = `AC-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`
            }

            // Transform quote into a new invoice template
            setInitialData({
              ...quoteData,
              id: undefined, // New record
              type: 'invoice',
              number: number,
              status: 'draft',
              issue_date: new Date().toISOString().split('T')[0],
              due_date: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
              quote_id: quoteId,
              amount_paid: 0,
              last_payment_at: null,
              invoice_items: items,
              notes: notes
            })
          }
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
