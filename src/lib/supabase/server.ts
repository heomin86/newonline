import { createServerComponentClient, createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { createClient } from '@supabase/supabase-js'
import { cookies } from 'next/headers'
import { Database } from '@/types/database'

// Server-side client for Server Components
export const createServerClient = () => {
  const cookieStore = cookies()
  return createServerComponentClient<Database>({ cookies: () => cookieStore })
}

// Server-side client for API routes
export const createRouteClient = () => {
  const cookieStore = cookies()
  return createRouteHandlerClient<Database>({ cookies: () => cookieStore })
}

// Admin client with service role (for server-side operations that bypass RLS)
export const createAdminClient = () => {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!supabaseUrl || !supabaseServiceKey) {
    throw new Error('Missing Supabase environment variables for admin client')
  }

  return createClient<Database>(supabaseUrl, supabaseServiceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  })
}

// Utility function to get user session on server
export const getUser = async () => {
  const supabase = createServerClient()
  try {
    const { data: { user }, error } = await supabase.auth.getUser()
    
    if (error) {
      console.error('Error getting user:', error)
      return null
    }
    
    return user
  } catch (error) {
    console.error('Error getting user:', error)
    return null
  }
}

// Utility function to get user profile
export const getUserProfile = async (userId?: string) => {
  const supabase = createServerClient()
  
  try {
    let targetUserId = userId
    
    if (!targetUserId) {
      const user = await getUser()
      if (!user) return null
      targetUserId = user.id
    }
    
    const { data: profile, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', targetUserId)
      .single()
    
    if (error) {
      console.error('Error getting user profile:', error)
      return null
    }
    
    return profile
  } catch (error) {
    console.error('Error getting user profile:', error)
    return null
  }
}

// Check if user has specific role
export const hasRole = async (role: Database['public']['Enums']['user_role'], userId?: string) => {
  const profile = await getUserProfile(userId)
  return profile?.role === role
}

// Check if user is instructor
export const isInstructor = async (userId?: string) => {
  return hasRole('instructor', userId)
}

// Check if user is admin
export const isAdmin = async (userId?: string) => {
  return hasRole('admin', userId)
}

export default createServerClient