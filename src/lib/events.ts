import { createClient } from './supabase'

export async function logActivity({
  userId,
  companyId,
  action,
  entityType,
  entityId,
  details,
  metadata = {}
}: {
  userId: string
  companyId: string
  action: string
  entityType: string
  entityId?: string
  details: string
  metadata?: any
}) {
  const supabase = createClient()
  
  const { error } = await supabase
    .from('activity_logs')
    .insert([{
      user_id: userId,
      company_id: companyId,
      action,
      entity_type: entityType,
      entity_id: entityId,
      details,
      metadata
    }])

  if (error) {
    console.error('Error logging activity:', error)
  }
}

export async function notifyUser({
  userId,
  title,
  message,
  type = 'info',
  metadata = {}
}: {
  userId: string
  title: string
  message: string
  type?: 'info' | 'success' | 'warning' | 'error' | 'ai' | 'invitation'
  metadata?: any
}) {
  const supabase = createClient()
  
  const { error } = await supabase
    .from('notifications')
    .insert([{
      user_id: userId,
      title,
      message,
      type,
      metadata,
      read: false
    }])

  if (error) {
    console.error('Error sending notification:', error)
  }
}
