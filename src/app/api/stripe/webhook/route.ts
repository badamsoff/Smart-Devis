import { NextRequest, NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe'
import { createClient } from '@supabase/supabase-js'
import Stripe from 'stripe'

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function POST(req: NextRequest) {
  const body = await req.text()
  const signature = req.headers.get('stripe-signature')

  if (!signature) {
    return NextResponse.json({ error: 'Missing stripe-signature header' }, { status: 400 })
  }

  let event: Stripe.Event

  try {
    event = await stripe.webhooks.constructEventAsync(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    )
  } catch (err: any) {
    console.error('Webhook signature verification failed:', err.message)
    return NextResponse.json({ error: `Webhook Error: ${err.message}` }, { status: 400 })
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session
        const userId = session.metadata?.supabase_user_id
        const customerId = session.customer as string
        const subscriptionId = session.subscription as string

        if (!userId) {
          console.error('No supabase_user_id in checkout session metadata')
          break
        }

        const { error } = await supabaseAdmin
          .from('profiles')
          .update({
            subscription_status: 'pro',
            stripe_customer_id: customerId,
            stripe_subscription_id: subscriptionId,
          })
          .eq('id', userId)

        if (error) {
          console.error('Error updating profile on checkout.session.completed:', error)
        }
        break
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription
        const subscriptionId = subscription.id

        const { error } = await supabaseAdmin
          .from('profiles')
          .update({ subscription_status: 'free' })
          .eq('stripe_subscription_id', subscriptionId)

        if (error) {
          console.error('Error updating profile on customer.subscription.deleted:', error)
        }
        break
      }

      case 'customer.subscription.updated': {
        const subscription = event.data.object as Stripe.Subscription
        const subscriptionId = subscription.id
        const status = subscription.status

        const activeStatuses = ['active', 'trialing']
        const freeStatuses = ['canceled', 'unpaid', 'past_due', 'incomplete_expired', 'paused']

        let newStatus: 'pro' | 'free' | null = null

        if (activeStatuses.includes(status)) {
          newStatus = 'pro'
        } else if (freeStatuses.includes(status)) {
          newStatus = 'free'
        }

        if (newStatus) {
          const { error } = await supabaseAdmin
            .from('profiles')
            .update({ subscription_status: newStatus })
            .eq('stripe_subscription_id', subscriptionId)

          if (error) {
            console.error('Error updating profile on customer.subscription.updated:', error)
          }
        }
        break
      }

      default:
        break
    }
  } catch (err: any) {
    console.error('Webhook handler error:', err)
    return NextResponse.json({ error: 'Webhook handler error' }, { status: 500 })
  }

  return NextResponse.json({ received: true })
}
