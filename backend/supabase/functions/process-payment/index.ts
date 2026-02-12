// Supabase Edge Function: Process Payment
// Handles builder marketplace escrow payments

import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

declare const Deno: any

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

type PaymentAction = 'create_escrow' | 'release_payment' | 'refund'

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
    const bookingId = typeof body?.bookingId === 'string' ? body.bookingId : ''
    const action = body?.action as PaymentAction | undefined
    // action: "create_escrow", "release_payment", "refund"

    if (!bookingId) {
      throw new Error('bookingId is required')
    }
    if (!action) {
      throw new Error('action is required')
    }

    // Get booking details
    const { data: booking, error: bookingError } = await supabaseClient
      .from('bookings')
      .select('*')
      .eq('id', bookingId)
      .single()

    if (bookingError) throw bookingError
    if (!booking) throw new Error('Booking not found')

    // Calculate fees
    const totalAmount = Number(booking.agreed_price ?? 0)
    if (!Number.isFinite(totalAmount) || totalAmount <= 0) {
      throw new Error('Invalid booking price')
    }
    
    // Check if builder is premium (10% fee) or standard (15% fee)
    const { data: builderUser, error: builderError } = await supabaseClient
      .from('users')
      .select('subscription_tier')
      .eq('id', booking.builder_id)
      .single()
    if (builderError) throw builderError

    const feePercentage = builderUser?.subscription_tier === 'builder_pro' ? 0.10 : 0.15
    const platformFee = totalAmount * feePercentage
    const builderPayout = totalAmount - platformFee

    if (action === 'create_escrow') {
      // TODO: Integrate with Stripe or payment processor
      // For now, simulate escrow creation

      const { error: transactionError } = await supabaseClient
        .from('marketplace_transactions')
        .insert({
          booking_id: bookingId,
          buyer_id: booking.requester_id,
          seller_id: booking.builder_id,
          total_amount: totalAmount,
          platform_fee: platformFee,
          seller_payout: builderPayout,
          status: 'held_in_escrow',
          held_in_escrow: true,
        })

      if (transactionError) throw transactionError

      // Update booking
      await supabaseClient
        .from('bookings')
        .update({
          payment_status: 'held_in_escrow',
          platform_fee: platformFee,
          builder_payout: builderPayout,
        })
        .eq('id', bookingId)

      return new Response(
        JSON.stringify({
          success: true,
          message: 'Payment held in escrow',
          platformFee,
          builderPayout,
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200,
        }
      )
    }

    if (action === 'release_payment') {
      // Verify booking is completed
      if (booking.status !== 'completed') {
        throw new Error('Booking must be completed before releasing payment')
      }

      // TODO: Process actual payment to builder
      // Update transaction status
      await supabaseClient
        .from('marketplace_transactions')
        .update({
          status: 'released',
          held_in_escrow: false,
          escrow_released_at: new Date().toISOString(),
        })
        .eq('booking_id', bookingId)

      await supabaseClient
        .from('bookings')
        .update({ payment_status: 'released' })
        .eq('id', bookingId)

      return new Response(
        JSON.stringify({
          success: true,
          message: 'Payment released to builder',
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200,
        }
      )
    }

    if (action === 'refund') {
      return new Response(
        JSON.stringify({
          success: false,
          message: 'Refund flow not implemented yet',
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 501,
        }
      )
    }

    throw new Error('Invalid action')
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
