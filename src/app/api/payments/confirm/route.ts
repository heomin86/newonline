import { NextRequest, NextResponse } from 'next/server'
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { Database } from '@/types/database'
import { confirmPayment } from '@/lib/payments'

export async function POST(request: NextRequest) {
  try {
    const supabase = createRouteHandlerClient<Database>({ cookies })

    const body = await request.json()
    const { paymentKey, orderId, amount } = body

    // 필수 파라미터 확인
    if (!paymentKey || !orderId || !amount) {
      return NextResponse.json(
        { error: 'Missing required parameters' },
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

    // 금액 검증
    if (existingPayment.amount !== amount) {
      return NextResponse.json(
        { error: 'Amount mismatch' },
        { status: 400 }
      )
    }

    try {
      // Toss Payments에 결제 승인 요청
      const tossResponse = await confirmPayment(paymentKey, orderId, amount)

      // 결제 정보 업데이트
      const { data: updatedPayment, error: updateError } = await supabase
        .from('payments')
        .update({
          payment_key: paymentKey,
          status: tossResponse.status,
          payment_method: tossResponse.method,
          card_company: tossResponse.card?.company || null,
          card_number: tossResponse.card?.number || null,
          receipt_url: tossResponse.receipt?.url || null,
          approved_at: tossResponse.approvedAt,
          toss_transaction_key: tossResponse.transactionKey || null,
          updated_at: new Date().toISOString()
        })
        .eq('order_id', orderId)
        .select()
        .single()

      if (updateError) {
        console.error('Payment update error:', updateError)
        throw new Error('Failed to update payment record')
      }

      // 결제 완료시 강의 등록 처리
      if (tossResponse.status === 'DONE') {
        // 이미 등록된 강의인지 다시 확인
        const { data: existingEnrollment } = await supabase
          .from('enrollments')
          .select('*')
          .eq('student_id', existingPayment.student_id)
          .eq('lecture_id', existingPayment.lecture_id)
          .maybeSingle()

        if (!existingEnrollment) {
          // 강의 등록
          const { error: enrollmentError } = await supabase
            .from('enrollments')
            .insert({
              student_id: existingPayment.student_id,
              lecture_id: existingPayment.lecture_id,
              enrolled_at: new Date().toISOString(),
            })

          if (enrollmentError) {
            console.error('Enrollment error:', enrollmentError)
            // 결제는 완료되었지만 등록에 실패한 경우
            // 별도의 로직으로 처리하거나 관리자에게 알림
          }
        }
      }

      return NextResponse.json({
        success: true,
        data: {
          payment: updatedPayment,
          toss: tossResponse
        },
        message: 'Payment confirmed successfully'
      })

    } catch (tossError: any) {
      // Toss Payments 에러 처리
      console.error('Toss Payments error:', tossError)

      // 결제 실패 정보 업데이트
      await supabase
        .from('payments')
        .update({
          status: 'ABORTED',
          failure_code: tossError.code || 'UNKNOWN_ERROR',
          failure_message: tossError.message || 'Payment confirmation failed',
          updated_at: new Date().toISOString()
        })
        .eq('order_id', orderId)

      return NextResponse.json(
        {
          error: 'Payment confirmation failed',
          details: tossError.message || 'Unknown error occurred'
        },
        { status: 400 }
      )
    }

  } catch (error) {
    console.error('Payment confirm API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}