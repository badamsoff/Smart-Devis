import { NextResponse } from 'next/server'
import { Resend } from 'resend'
import { createClient } from '@supabase/supabase-js'

const resend = new Resend(process.env.RESEND_API_KEY)

// Initialize Supabase with Service Role Key to bypass RLS
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function POST(req: Request) {
  try {
    const { email, companyName, role, inviterName, activeCompanyId } = await req.json()

    if (!email || !activeCompanyId) {
      return NextResponse.json({ error: 'Email ou ID entreprise manquant' }, { status: 400 })
    }

    const targetEmail = email.toLowerCase().trim()

    // 1. Create or Update team member entry (Admin context)
    // Check if invitation already exists for this email in this company
    const { data: existingMember } = await supabaseAdmin
      .from('team_members')
      .select('id')
      .eq('profile_id', activeCompanyId)
      .eq('email', targetEmail)
      .maybeSingle()

    if (existingMember) {
      // Re-inviting? Update status
      await supabaseAdmin
        .from('team_members')
        .update({ status: 'invited', role })
        .eq('id', existingMember.id)
    }

    // 2. Look up target user ID
    let targetUserId = null
    const { data: targetProfile } = await supabaseAdmin
      .from('profiles')
      .select('id')
      .eq('email', targetEmail)
      .maybeSingle()

    if (targetProfile) {
      targetUserId = targetProfile.id
    }

    // 3. Insert or Get team member ID
    let teamMemberId = existingMember?.id
    let teamMemberData = null
    
    if (!teamMemberId) {
      const { data: newMember, error: insertError } = await supabaseAdmin
        .from('team_members')
        .insert({
          profile_id: activeCompanyId,
          user_id: targetUserId,
          email: targetEmail,
          role: role,
          status: 'invited'
        })
        .select()
        .single()
      
      if (insertError) throw insertError
      teamMemberId = newMember.id
      teamMemberData = newMember
    } else {
        // Link user_id if we have it
        const { data: updatedMember } = await supabaseAdmin
          .from('team_members')
          .update({ user_id: targetUserId, status: 'invited', role })
          .eq('id', teamMemberId)
          .select()
          .single()
        teamMemberData = updatedMember
    }

    // 4. Create internal notification if user exists
    if (targetUserId) {
      const { error: notifError } = await supabaseAdmin
        .from('notifications')
        .insert({
          user_id: targetUserId,
          title: 'Invitation Stratégique',
          message: `${inviterName || companyName} vous invite à rejoindre son équipe en tant qu'${role === 'admin' ? 'Administrateur' : 'Expert'}.`,
          type: 'invitation',
          metadata: {
            team_member_id: teamMemberId,
            company_name: companyName,
            role: role
          }
        })
      
      if (notifError) console.error('Error creating internal notification:', notifError)
    }

    // 5. Send Email via Resend
    let emailSentResult = null
    try {
      emailSentResult = await resend.emails.send({
        from: 'SmartDevis Africa <onboarding@resend.dev>',
        to: targetEmail,
        subject: `Invitation Stratégique - ${companyName}`,
        html: `
          <div style="font-family: sans-serif; max-width: 600px; margin: auto; padding: 40px; border: 1px solid #f1f5f9; border-radius: 24px; background: #ffffff;">
            <div style="text-align: center; margin-bottom: 32px;">
              <h1 style="color: #0f172a; font-size: 28px; font-weight: 900; letter-spacing: -0.02em; margin: 0;">SmartDevis Africa</h1>
              <p style="color: #64748b; font-size: 14px; text-transform: uppercase; tracking: 0.1em; font-weight: 700; margin-top: 8px;">Infrastructure Commerciale Intelligente</p>
            </div>
            
            <div style="background: #f8fafc; padding: 32px; border-radius: 20px; border: 1px solid #e2e8f0; margin-bottom: 32px;">
              <p style="font-size: 18px; color: #1e293b; line-height: 1.6; margin: 0;">
                <strong>${inviterName || companyName}</strong> vous invite à rejoindre son équipe stratégique en tant qu'<strong>${role === 'admin' ? 'Administrateur' : 'Expert'}</strong>.
              </p>
            </div>
            
            <p style="font-size: 16px; color: #475569; line-height: 1.7; margin-bottom: 32px;">
              En rejoignant cette équipe, vous aurez accès aux outils de génération de documents par IA, au CRM collaboratif et au suivi en temps réel des flux de trésorerie de l'entreprise.
            </p>
            
            <div style="text-align: center; margin-bottom: 32px;">
              <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard" style="display: inline-block; background: #0284c7; color: #ffffff; padding: 18px 36px; border-radius: 16px; text-decoration: none; font-weight: 800; font-size: 14px; text-transform: uppercase; letter-spacing: 0.05em; shadow: 0 10px 15px -3px rgba(2, 132, 199, 0.3);">
                Rejoindre l'Équipe
              </a>
            </div>
            
            <p style="font-size: 13px; color: #94a3b8; line-height: 1.6; text-align: center; margin: 0;">
              Si vous n'avez pas encore de compte, vous devrez en créer un avec cette adresse email pour accepter l'invitation.
            </p>
            
            <hr style="border: none; border-top: 1px solid #f1f5f9; margin: 40px 0;" />
            
            <div style="text-align: center;">
              <p style="font-size: 12px; color: #cbd5e1; font-weight: 600; text-transform: uppercase; letter-spacing: 0.1em; margin: 0;">Propulsé par SmartDevis Africa</p>
            </div>
          </div>
        `
      })
    } catch (e) {
      console.error('Email send failed:', e)
    }

    return NextResponse.json({ success: true, teamMemberId, teamMemberData, emailSentResult })
  } catch (error: any) {
    console.error('Invitation API error:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
