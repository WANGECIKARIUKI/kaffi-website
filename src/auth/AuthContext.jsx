/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true

    const loadProfile = async (currentSession) => {
      if (!currentSession?.user) {
        if (mounted) {
          setSession(null)
          setProfile(null)
          setLoading(false)
        }
        return
      }

      if (mounted) {
        setSession(currentSession)
        setLoading(true)
      }

      const { data, error } = await supabase
        .from('staff_profiles')
        .select('id, full_name, role, is_active')
        .eq('id', currentSession.user.id)
        .maybeSingle()

      if (!mounted) return

      if (error || !data || !data.is_active || !['admin', 'staff'].includes(data.role)) {
        setProfile(null)
        setLoading(false)
        return
      }

      setProfile(data)
      setLoading(false)
    }

    supabase.auth.getSession().then(({ data }) => loadProfile(data.session))

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, currentSession) => {
      loadProfile(currentSession)
    })

    return () => {
      mounted = false
      authListener.subscription.unsubscribe()
    }
  }, [])

  const signIn = async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) return { error }

    const { data: staffProfile, error: profileError } = await supabase
      .from('staff_profiles')
      .select('id, full_name, role, is_active')
      .eq('id', data.user.id)
      .maybeSingle()

    if (profileError || !staffProfile || !staffProfile.is_active || !['admin', 'staff'].includes(staffProfile.role)) {
      await supabase.auth.signOut()
      return { error: new Error('This account is not authorised to access the KAFFI staff area.') }
    }

    setSession(data.session)
    setProfile(staffProfile)
    setLoading(false)
    return { data }
  }

  const signOut = async () => {
    const { error } = await supabase.auth.signOut()
    if (!error) {
      setSession(null)
      setProfile(null)
    }
    return { error }
  }

  return (
    <AuthContext.Provider value={{ session, profile, loading, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within an AuthProvider')
  return context
}
