import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('Supabase environment variables not found. Please connect to Supabase to enable form submissions.')
}

export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co', 
  supabaseAnonKey || 'placeholder-key'
)

export type ConsultationRequest = {
  id?: string
  name: string
  email: string
  service: string
  message?: string
  created_at?: string
}

export type QuickQuote = {
  id?: string
  name: string
  email: string
  phone: string
  service: string
  property_size: string
  frequency: string
  estimated_price: number
  created_at?: string
}