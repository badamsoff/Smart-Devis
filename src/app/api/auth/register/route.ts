import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json()

    if (!email || !password) {
      return NextResponse.json({ error: 'Missing email or password' }, { status: 400 })
    }

    // Create a service role client to manage users without restrictions
    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      {
        auth: {
          autoConfirm: true,
          persistSession: false
        }
      }
    )

    // Create user with admin.createUser to mark as confirmed immediately
    const { data: { user }, error: signUpError } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: {
        // Optionnel: peut servir à identifier le mode de création
        signup_mode: 'auto_confirm'
      }
    })

    if (signUpError) {
      console.error('Signup Admin Error:', signUpError)
      return NextResponse.json({ error: signUpError.message }, { status: 500 })
    }

    return NextResponse.json({ 
      success: true, 
      message: 'Compte créé avec succès et activé immédiatement.' 
    })
  } catch (error: any) {
    console.error('Signup API Error:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
