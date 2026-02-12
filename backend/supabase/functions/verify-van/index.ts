// Supabase Edge Function: Verify Van
// Deno runtime

import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

declare const Deno: any

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req: Request) => {
  // Handle CORS
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // Create Supabase client
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      {
        global: {
          headers: { Authorization: req.headers.get('Authorization')! },
        },
      }
    )

    // Get user from JWT
    const {
      data: { user },
    } = await supabaseClient.auth.getUser()

    if (!user) {
      throw new Error('Not authenticated')
    }

    // Parse request body
    const body = await req.json()
    const userId = typeof body?.userId === 'string' ? body.userId : ''
    const photoUrl = typeof body?.photoUrl === 'string' ? body.photoUrl : ''
    const documentUrl = typeof body?.documentUrl === 'string' ? body.documentUrl : null

    // TODO: In production, integrate with AI image verification service
    // For now, manual verification or simple checks

    // Basic validation
    if (!userId) {
      throw new Error('userId is required')
    }
    if (!photoUrl) {
      throw new Error('Van photo is required')
    }
    if (userId !== user.id) {
      throw new Error('Cannot submit verification for another user')
    }

    // Update user verification status to pending
    const { data, error } = await supabaseClient
      .from('users')
      .update({
        van_verification_photo: photoUrl,
        van_verification_document: documentUrl,
        van_verification_status: 'pending',
        updated_at: new Date().toISOString(),
      })
      .eq('id', userId)
      .select()

    if (error) throw error

    // TODO: Send notification to admin for manual review
    // TODO: Or integrate with AI verification service (e.g., Claude Vision API)

    return new Response(
      JSON.stringify({
        success: true,
        message: 'Van verification submitted for review',
        data: data?.[0] ?? null,
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    )
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    return new Response(
      JSON.stringify({ error: message }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      }
    )
  }
})
