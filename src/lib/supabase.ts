import { createClientComponentClient } from '@supabase/auth-helpers-nextjs'

let supabase: ReturnType<typeof createClientComponentClient> | null = null

export const createClient = () => {
  if (!supabase) {
    supabase = createClientComponentClient()
  }
  return supabase
}
