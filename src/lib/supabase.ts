import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

// The app runs in local demo mode until both public Supabase values are configured.
export const supabase = url && key ? createClient(url, key) : null
export const dataMode = supabase ? 'supabase-configured' : 'local-demo'
