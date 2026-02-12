// Supabase Edge Function: Match Algorithm
// Calculates compatibility scores between users

import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"

declare const Deno: any

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface Profile {
  user_id: string
  interests: string[] | null
  skills: string[] | null
  travel_style: string[] | null
  van_type: string
  current_location: unknown
}

function calculateCompatibilityScore(
  user1: Profile,
  user2: Profile
): number {
  let score = 0
  const user1Interests = user1.interests ?? []
  const user2Interests = user2.interests ?? []
  const user1TravelStyle = user1.travel_style ?? []
  const user2TravelStyle = user2.travel_style ?? []
  const user1Skills = user1.skills ?? []
  const user2Skills = user2.skills ?? []

  // Interest overlap (max 30 points)
  const commonInterests = user1Interests.filter(i => 
    user2Interests.includes(i)
  ).length
  score += Math.min(commonInterests * 10, 30)

  // Travel style compatibility (max 25 points)
  const commonTravelStyles = user1TravelStyle.filter(s =>
    user2TravelStyle.includes(s)
  ).length
  score += Math.min(commonTravelStyles * 12.5, 25)

  // Skills complementarity (max 20 points)
  const skillOverlap = user1Skills.filter(s =>
    user2Skills.includes(s)
  ).length
  score += Math.min(skillOverlap * 10, 20)

  // Van type similarity (max 15 points)
  if (user1.van_type === user2.van_type) {
    score += 15
  }

  // Location proximity bonus (max 10 points)
  // This would require PostGIS distance calculation
  // For now, just add placeholder
  score += 10

  return Math.min(score, 100)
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

    const body = await req.json()
    const targetUserId =
      typeof body?.targetUserId === 'string' ? body.targetUserId : ''

    if (!targetUserId) {
      throw new Error('targetUserId is required')
    }

    // Get both user profiles
    const { data: profiles, error: profileError } = await supabaseClient
      .from('profiles')
      .select('*')
      .in('user_id', [user.id, targetUserId])

    if (profileError) throw profileError

    if (!profiles || profiles.length !== 2) {
      throw new Error('Could not find both user profiles')
    }

    const [profile1, profile2] = profiles
    const currentUserProfile = profile1.user_id === user.id ? profile1 : profile2
    const targetProfile = profile1.user_id === targetUserId ? profile1 : profile2

    // Calculate compatibility
    const compatibilityScore = calculateCompatibilityScore(
      currentUserProfile,
      targetProfile
    )

    return new Response(
      JSON.stringify({
        success: true,
        compatibilityScore,
        breakdown: {
          interests: (currentUserProfile.interests ?? []).filter((i: string) =>
            (targetProfile.interests ?? []).includes(i)
          ),
          travelStyles: (currentUserProfile.travel_style ?? []).filter((s: string) =>
            (targetProfile.travel_style ?? []).includes(s)
          ),
        },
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
