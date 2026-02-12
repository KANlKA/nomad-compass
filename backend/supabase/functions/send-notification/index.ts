// Supabase Edge Function: Send Notifications
// Handles push notifications via FCM/APNs

import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

declare const Deno: any

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { userId, title, body, data } = await req.json()

    // TODO: Integrate with Expo Push Notifications
    // For now, just log
    console.log('Sending notification:', { userId, title, body, data })

    // In production:
    // 1. Get user's push token from database
    // 2. Send via Expo Push Notification service
    // 3. Handle delivery status

    return new Response(
      JSON.stringify({
        success: true,
        message: 'Notification sent',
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