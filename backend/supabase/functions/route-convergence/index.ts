// Supabase Edge Function: Route Convergence Detection
// Finds users whose routes will cross paths

import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

declare const Deno: any

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface RouteStop {
  location: string
  lat: number
  lng: number
  arrival_date: string
  departure_date?: string
}

interface RouteProfile {
  user_id: string
  display_name: string | null
  route_plan: RouteStop[] | null
  avatar_url: string | null
}

function doRoutesConverge(
  route1: RouteStop[],
  route2: RouteStop[],
  maxDistanceMiles: number = 50
): { converges: boolean; matches: Array<Record<string, unknown>> } {
  const matches: Array<Record<string, unknown>> = []

  for (const stop1 of route1) {
    for (const stop2 of route2) {
      // Check if dates overlap
      const date1 = new Date(stop1.arrival_date)
      const date2 = new Date(stop2.arrival_date)
      
      const daysDiff = Math.abs(date1.getTime() - date2.getTime()) / (1000 * 60 * 60 * 24)
      
      if (daysDiff <= 7) { // Within same week
        // Calculate distance (simplified - use Haversine formula)
        const distance = calculateDistance(
          stop1.lat, stop1.lng,
          stop2.lat, stop2.lng
        )

        if (distance <= maxDistanceMiles) {
          matches.push({
            location1: stop1.location,
            location2: stop2.location,
            date1: stop1.arrival_date,
            date2: stop2.arrival_date,
            distanceMiles: distance,
          })
        }
      }
    }
  }

  return {
    converges: matches.length > 0,
    matches,
  }
}

function calculateDistance(
  lat1: number, lng1: number,
  lat2: number, lng2: number
): number {
  const R = 3958.8 // Earth radius in miles
  const dLat = (lat2 - lat1) * Math.PI / 180
  const dLng = (lng2 - lng1) * Math.PI / 180
  
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2)
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}

serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      {
        global: {
          headers: { Authorization: req.headers.get('Authorization')! },
        },
      }
    )

    const {
      data: { user },
    } = await supabaseClient.auth.getUser()

    if (!user) {
      throw new Error('Not authenticated')
    }

    // Get current user's route
    const { data: currentProfile, error: currentError } = await supabaseClient
      .from('profiles')
      .select('route_plan')
      .eq('user_id', user.id)
      .single()

    if (currentError) throw currentError

    if (!currentProfile?.route_plan || currentProfile.route_plan.length === 0) {
      throw new Error('No route plan found')
    }

    // Get all other users with route plans
    const { data: otherProfiles, error: othersError } = await supabaseClient
      .from('profiles')
      .select('user_id, display_name, route_plan, avatar_url')
      .neq('user_id', user.id)
      .not('route_plan', 'is', null)

    if (othersError) throw othersError

    // Find convergences
    const convergences: Array<Record<string, unknown>> = []
    const safeProfiles = (otherProfiles ?? []) as RouteProfile[]
    for (const profile of safeProfiles) {
      if (profile.route_plan && profile.route_plan.length > 0) {
        const result = doRoutesConverge(
          currentProfile.route_plan,
          profile.route_plan
        )

        if (result.converges) {
          convergences.push({
            userId: profile.user_id,
            displayName: profile.display_name,
            avatarUrl: profile.avatar_url,
            matches: result.matches,
          })
        }
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        convergences,
        total: convergences.length,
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
