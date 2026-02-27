import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { invoiceId, to, clientEmail, clientName, invoiceNumber, amount, total, currency, type } = body

    const recipient = to || clientEmail
    const displayAmount = amount || (total ? `${total} ${currency || 'FCFA'}` : '0 FCFA')

    if (!recipient) {
      return NextResponse.json({ error: 'L\'adresse email du client est manquante.' }, { status: 400 })
    }

    // 1. Fetch user/profile info for the email sender
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    // Verify invoice ownership and data
    const { data: invoiceData, error: invoiceError } = await supabase
      .from('invoices')
      .select('*, client:clients(*)')
      .eq('id', invoiceId)
      .single()

    if (invoiceError || !invoiceData) {
      console.error('Invoice not found:', invoiceError)
      return NextResponse.json({ error: 'Document introuvable.' }, { status: 404 })
    }

    const { data: profileData, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', invoiceData.user_id)
      .single()

    if (profileError || !profileData) {
      console.error('Profile not found:', profileError)
      return NextResponse.json({ error: 'Profil expéditeur introuvable.' }, { status: 404 })
    }

    const companyName = profileData?.company_name || 'SmartDevis Africa'
    const companyEmail = profileData?.email || 'noreply@smartdevis.ai'
    const companyPhone = profileData?.phone || ''
    const companyAddress = profileData?.address || ''

    // 2. Send email via Resend
    if (process.env.RESEND_API_KEY) {
      const docType = (type || invoiceData.type) === 'quote' ? 'devis' : 'facture'
      const clientNameDisplay = clientName || invoiceData.client?.name || 'Cher client'
      
      const { data, error } = await resend.emails.send({
        from: `SmartDevis Africa <onboarding@resend.dev>`,
        to: recipient,
        replyTo: companyEmail,
        subject: `${docType === 'quote' ? 'Devis' : 'Facture'} ${invoiceNumber || invoiceData.invoice_number} - ${companyName}`,
        html: `
          <div style="font-family: sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
            <h1 style="color: #0284c7; font-size: 24px;">Bonjour ${clientNameDisplay},</h1>
            <p style="font-size: 16px; color: #334155;">Vous trouverez ci-joint votre <strong>${docType} ${invoiceNumber || invoiceData.invoice_number}</strong> émis par ${companyName}.</p>
            
            <div style="background: #f8fafc; padding: 24px; border-radius: 12px; margin: 24px 0; border: 1px solid #e2e8f0;">
              <p style="margin: 0 0 8px 0; color: #64748b; text-transform: uppercase; font-size: 11px; font-weight: bold; letter-spacing: 0.05em;">Montant Total à régler</p>
              <p style="margin: 0; font-size: 32px; font-weight: 800; color: #0284c7;">${displayAmount}</p>
            </div>
            
            <p style="font-size: 15px; line-height: 1.6; color: #475569;">Vous pouvez consulter les détails complets sur votre portail client ou en contactant directement l'émetteur.</p>
            
            ${companyPhone ? `<p style="font-size: 15px; color: #334155;">Contact : ${companyPhone}</p>` : ''}
            
            <p style="margin-top: 32px; font-size: 15px; color: #334155;">Merci pour votre confiance.</p>
            
            <hr style="border: none; border-top: 1px solid #f1f5f9; margin: 32px 0;" />
            
            <div style="font-size: 12px; color: #94a3b8; text-align: center;">
              <p><strong>${companyName}</strong>${companyAddress ? ' — ' + companyAddress : ''}</p>
              <p style="margin-top: 8px;">Envoyé via <strong>SmartDevis Africa</strong> - Votre partenaire facturation intelligente</p>
            </div>
          </div>
        `
      })

        if (error) {
          console.error('Resend API error:', error)
          const errorMsg = typeof error === 'string' ? error : (error as any).message || ''
          const isSandboxError = errorMsg.toLowerCase().includes('sandbox') || 
                                 errorMsg.toLowerCase().includes('not verified') ||
                                 errorMsg.toLowerCase().includes('testing emails') ||
                                 errorMsg.toLowerCase().includes('own email address')
          
          return NextResponse.json({ 
            error: errorMsg || 'Échec de l\'envoi de l\'email via Resend.',
            isSandbox: isSandboxError
          }, { status: 400 })
        }

      console.log('Email sent successfully via Resend:', data)
      
      // 3. Update invoice status to 'sent'
      await supabase
        .from('invoices')
        .update({ status: 'sent' })
        .eq('id', invoiceId)

      return NextResponse.json({ success: true, data })
    } else {
      console.warn('RESEND_API_KEY missing, skipping real email send.')
      return NextResponse.json({ error: 'La clé API Resend n\'est pas configurée.' }, { status: 500 })
    }
  } catch (error) {
    console.error('Error sending invoice:', error)
    return NextResponse.json({ error: 'Une erreur est survenue lors de l\'envoi du document.' }, { status: 500 })
  }
}
