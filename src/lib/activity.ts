import { createClient } from './supabase'

export async function logActivity({
  profile_id,
  user_id,
  action,
  entity_type,
  entity_id,
  details = {}
}: {
  profile_id: string
  user_id: string
  action: string
  entity_type: string
  entity_id?: string
  details?: any
}) {
  const supabase = createClient()
  
  const { error } = await supabase
    .from('activity_logs')
    .insert([{
      profile_id,
      user_id,
      action,
      entity_type,
      entity_id,
      details
    }])

  if (error) console.error('Error logging activity:', error)
}
