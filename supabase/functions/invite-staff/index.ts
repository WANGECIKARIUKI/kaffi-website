import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

const jsonResponse = (
  body: Record<string, unknown>,
  status = 200,
  additionalHeaders: Record<string, string> = {},
) => {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders,
      'Content-Type': 'application/json',
      ...additionalHeaders,
    },
  })
}

// Request validation limits.
const MAX_BODY_SIZE = 10_000
const MAX_EMAIL_LENGTH = 254
const MAX_NAME_LENGTH = 100

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405)
  }

  try {
    const url = Deno.env.get('SUPABASE_URL')
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY')
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
    const siteUrl = Deno.env.get('SITE_URL')?.replace(/\/+$/, '')

    if (!url || !anonKey || !serviceKey || !siteUrl) {
      console.error('Required Supabase environment configuration is missing.')

      return jsonResponse(
        { error: 'Service temporarily unavailable.' },
        503,
      )
    }

    const authHeader = req.headers.get('Authorization') || ''

    // Authenticate the caller.
    const callerClient = createClient(url, anonKey, {
      global: {
        headers: {
          Authorization: authHeader,
        },
      },
    })

    const { data: caller, error: authError } =
      await callerClient.auth.getUser()

    if (authError || !caller.user) {
      return jsonResponse({ error: 'Not authenticated' }, 401)
    }

    // Privileged client is only used server-side.
    const adminClient = createClient(url, serviceKey)

    // Verify the caller is an active admin.
    const { data: callerProfile, error: profileError } = await adminClient
      .from('staff_profiles')
      .select('role,is_active')
      .eq('id', caller.user.id)
      .maybeSingle()

    if (
      profileError ||
      !callerProfile ||
      callerProfile.role !== 'admin' ||
      callerProfile.is_active !== true
    ) {
      if (profileError) {
        console.error('Admin profile verification failed:', profileError)
      }

      return jsonResponse({ error: 'Admin access required' }, 403)
    }

    // Reject oversized request bodies before parsing.
    const contentLength = Number(req.headers.get('Content-Length') || 0)

    if (contentLength > MAX_BODY_SIZE) {
      return jsonResponse({ error: 'Request body too large.' }, 413)
    }

    const rawBody = await req.text()

    if (new TextEncoder().encode(rawBody).length > MAX_BODY_SIZE) {
      return jsonResponse({ error: 'Request body too large.' }, 413)
    }

    const body = JSON.parse(rawBody)

    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return jsonResponse({ error: 'Invalid request body.' }, 400)
    }

    const { email, full_name, role = 'staff' } = body

    if (
      typeof email !== 'string' ||
      typeof full_name !== 'string' ||
      typeof role !== 'string'
    ) {
      return jsonResponse({ error: 'Invalid invitation details.' }, 400)
    }

    const normalizedEmail = email.trim().toLowerCase()
    const name = full_name.trim()

    // Validate invitation data before consuming the rate limit.
    if (
      !normalizedEmail ||
      normalizedEmail.length > MAX_EMAIL_LENGTH ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail) ||
      !name ||
      name.length > MAX_NAME_LENGTH ||
      !['staff', 'admin'].includes(role)
    ) {
      return jsonResponse(
        {
          error: 'Valid email, full name and role are required.',
        },
        400,
      )
    }

    // =========================================================
    // RATE LIMIT: ONE INVITATION PER ADMIN PER HOUR
    // =========================================================

    const { data: allowed, error: rateLimitError } =
      await adminClient.rpc('check_invitation_rate_limit', {
        p_admin_id: caller.user.id,
      })

    // Fail closed if the rate-limit check itself fails.
    if (rateLimitError) {
      console.error('Invitation rate-limit check failed:', rateLimitError)

      return jsonResponse(
        {
          error: 'Unable to process invitation. Please try again later.',
        },
        503,
      )
    }

    // Reject attempts exceeding the hourly limit.
    if (allowed !== true) {
      return jsonResponse(
        {
          error: 'You can send only one staff invitation per hour.',
          retry_after_seconds: 3600,
        },
        429,
        {
          'Retry-After': '3600',
        },
      )
    }

    // =========================================================
    // SEND INVITATION
    // =========================================================

    const { data: invitation, error: inviteError } =
      await adminClient.auth.admin.inviteUserByEmail(
        normalizedEmail,
        {
          data: {
            full_name: name,
          },
          redirectTo: `${siteUrl}/admin/set-password`,
        },
      )

    if (inviteError) {
      console.error('Staff invitation failed:', inviteError)

      return jsonResponse(
        {
          error: 'Unable to send invitation. Please try again later.',
        },
        400,
      )
    }

    const invitedUser = invitation.user

    if (!invitedUser) {
      console.error('Invitation response did not contain a user.')

      return jsonResponse(
        {
          error: 'Invitation processing could not be completed.',
        },
        500,
      )
    }

    // =========================================================
    // CREATE OR UPDATE STAFF PROFILE
    // =========================================================

    const { error: insertError } = await adminClient
      .from('staff_profiles')
      .upsert(
        {
          id: invitedUser.id,
          full_name: name,
          role,
          is_active: true,
        },
        {
          onConflict: 'id',
        },
      )

    if (insertError) {
      console.error('Invitation sent but profile creation failed:', {
        invitedUserId: invitedUser.id,
        error: insertError,
      })

      return jsonResponse(
        {
          error: 'Invitation sent, but staff profile setup failed. Please contact support.',
        },
        500,
      )
    }

    // Invitation completed successfully.
    return jsonResponse(
      {
        success: true,
        email: normalizedEmail,
      },
      200,
    )
  } catch (err) {
    console.error('Invite staff error:', err)

    return jsonResponse(
      {
        error: 'An unexpected error occurred. Please try again later.',
      },
      500,
    )
  }
})
