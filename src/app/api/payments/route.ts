import { NextRequest, NextResponse } from 'next/server'
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { Database, PaymentInsert } from '@/types/database'
import { generateOrderId } from '@/lib/payments'

export async function POST(request: NextRequest) {
  try {
    const supabase = createRouteHandlerClient<Database>({ cookies })

    // 사용자 인증 확인
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser()

    if (userError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { orderId, lectureId, studentId, amount } = body

    // 필수 필드 검증
    if (!orderId || !lectureId || !studentId || !amount) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // 강의 존재 여부 확인
    const { data: lecture, error: lectureError } = await supabase
      .from('lectures')
      .select('*')
      .eq('id', lectureId)
      .single()

    if (lectureError || !lecture) {
      return NextResponse.json(
        { error: 'Lecture not found' },
        { status: 404 }
      )
    }

    // 이미 결제된 강의인지 확인
    const { data: existingPayment } = await supabase
      .from('payments')
      .select('*')
      .eq('student_id', studentId)
      .eq('lecture_id', lectureId)
      .eq('status', 'DONE')
      .maybeSingle()

    if (existingPayment) {
      return NextResponse.json(
        { error: 'Already paid for this lecture' },
        { status: 400 }
      )
    }

    // 이미 등록된 강의인지 확인
    const { data: existingEnrollment } = await supabase
      .from('enrollments')
      .select('*')
      .eq('student_id', studentId)
      .eq('lecture_id', lectureId)
      .maybeSingle()

    if (existingEnrollment) {
      return NextResponse.json(
        { error: 'Already enrolled in this lecture' },
        { status: 400 }
      )
    }

    // 결제 정보 생성
    const paymentData: PaymentInsert = {
      order_id: orderId,
      student_id: studentId,
      lecture_id: lectureId,
      amount: amount,
      status: 'PENDING',
      requested_at: new Date().toISOString(),
    }

    const { data: payment, error: paymentError } = await supabase
      .from('payments')
      .insert(paymentData)
      .select()
      .single()

    if (paymentError) {
      console.error('Payment creation error:', paymentError)
      return NextResponse.json(
        { error: 'Failed to create payment record' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      data: payment,
      message: 'Payment record created successfully'
    })

  } catch (error) {
    console.error('Payment API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const supabase = createRouteHandlerClient<Database>({ cookies })

    // 사용자 인증 확인
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser()

    if (userError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const { searchParams } = new URL(request.url)
    const orderId = searchParams.get('orderId')
    const paymentKey = searchParams.get('paymentKey')

    if (!orderId && !paymentKey) {
      // 사용자의 모든 결제 내역 조회
      const { data: payments, error } = await supabase
        .from('payments')
        .select(`
          *,
          lecture:lectures(
            title,
            description,
            instructor:profiles!lectures_instructor_id_fkey(
              full_name,
              avatar_url
            )
          )
        `)
        .eq('student_id', user.id)
        .order('created_at', { ascending: false })

      if (error) {
        return NextResponse.json(
          { error: 'Failed to fetch payments' },
          { status: 500 }
        )
      }

      return NextResponse.json({
        success: true,
        data: payments
      })
    }

    // 특정 결제 조회
    let query = supabase
      .from('payments')
      .select(`
        *,
        lecture:lectures(
          title,
          description,
          instructor:profiles!lectures_instructor_id_fkey(
            full_name,
            avatar_url
          )
        )
      `)

    if (orderId) {
      query = query.eq('order_id', orderId)
    } else if (paymentKey) {
      query = query.eq('payment_key', paymentKey)
    }

    const { data: payment, error } = await query.single()

    if (error || !payment) {
      return NextResponse.json(
        { error: 'Payment not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      data: payment
    })

  } catch (error) {
    console.error('Payment GET API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}