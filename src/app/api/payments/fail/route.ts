import { NextRequest, NextResponse } from 'next/server'
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { Database } from '@/types/database'

export async function POST(request: NextRequest) {
  try {
    const supabase = createRouteHandlerClient<Database>({ cookies })

    const body = await request.json()
    const { orderId, errorCode, errorMessage } = body

    // 필수 파라미터 확인
    if (!orderId) {
      return NextResponse.json(
        { error: 'Missing orderId' },
        { status: 400 }
      )
    }

    // 기존 결제 정보 확인
    const { data: existingPayment, error: paymentError } = await supabase
      .from('payments')
      .select('*')
      .eq('order_id', orderId)
      .single()

    if (paymentError || !existingPayment) {
      return NextResponse.json(
        { error: 'Payment record not found' },
        { status: 404 }
      )
    }

    // 결제 실패 정보 업데이트
    const { data: updatedPayment, error: updateError } = await supabase
      .from('payments')
      .update({
        status: 'ABORTED',
        failure_code: errorCode || 'UNKNOWN_ERROR',
        failure_message: errorMessage || 'Payment failed',
        updated_at: new Date().toISOString()
      })
      .eq('order_id', orderId)
      .select()
      .single()

    if (updateError) {
      console.error('Payment update error:', updateError)
      return NextResponse.json(
        { error: 'Failed to update payment record' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      data: updatedPayment,
      message: 'Payment failure recorded successfully'
    })

  } catch (error) {
    console.error('Payment fail API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}