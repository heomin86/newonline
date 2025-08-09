'use client'

import React, { useState } from 'react'
import { loadTossPayments } from '@tosspayments/tosspayments-sdk'
import { CreditCard, Loader2 } from 'lucide-react'
import { LectureWithInstructor } from '@/types/database'
import { generateOrderId, TOSS_CLIENT_KEY } from '@/lib/payments'
import { toast } from 'react-hot-toast'

interface PaymentButtonProps {
  lecture: LectureWithInstructor
  studentId: string
  isEnrolled?: boolean
  disabled?: boolean
  className?: string
}

export const PaymentButton: React.FC<PaymentButtonProps> = ({
  lecture,
  studentId,
  isEnrolled = false,
  disabled = false,
  className = ''
}) => {
  const [isLoading, setIsLoading] = useState(false)

  const handlePayment = async () => {
    if (!lecture.price || lecture.price <= 0) {
      toast.error('결제 가능한 강의가 아닙니다.')
      return
    }

    if (isEnrolled) {
      toast.error('이미 수강 중인 강의입니다.')
      return
    }

    setIsLoading(true)

    try {
      // Order ID 생성
      const orderId = generateOrderId(lecture.id, studentId)
      
      // 결제 정보를 먼저 DB에 저장
      const paymentResponse = await fetch('/api/payments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          orderId,
          lectureId: lecture.id,
          studentId,
          amount: lecture.price,
        }),
      })

      if (!paymentResponse.ok) {
        throw new Error('결제 정보 생성에 실패했습니다.')
      }

      const paymentData = await paymentResponse.json()

      // Toss Payments v2 SDK 로드
      const tossPayments = await loadTossPayments(TOSS_CLIENT_KEY)

      // 결제창 (Payment) 초기화 및 결제 요청
      const payment = tossPayments.payment({})
      
      // 결제창으로 결제 요청 (Redirect 방식)
      await payment.requestPayment({
        method: 'CARD', // 카드 결제
        amount: {
          currency: 'KRW',
          value: lecture.price,
        },
        orderId,
        orderName: `${lecture.title} 강의 수강권`,
        successUrl: `${window.location.origin}/payment/success`,
        failUrl: `${window.location.origin}/payment/fail`,
        customerEmail: 'student@example.com', // 실제로는 사용자 정보에서 가져와야 함
        customerName: '수강생',
        customerMobilePhone: '01012345678', // 실제로는 사용자 정보에서 가져와야 함
        metadata: {
          lectureId: lecture.id,
          studentId,
          paymentId: paymentData.data.id
        }
      })

    } catch (error) {
      console.error('Payment error:', error)
      toast.error(error instanceof Error ? error.message : '결제 중 오류가 발생했습니다.')
    } finally {
      setIsLoading(false)
    }
  }

  // 무료 강의의 경우
  if (!lecture.price || lecture.price === 0) {
    return (
      <button
        onClick={() => {
          // 무료 강의 등록 로직
          toast.success('무료 강의에 등록되었습니다!')
        }}
        disabled={disabled || isEnrolled}
        className={`flex items-center space-x-2 px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
          isEnrolled
            ? 'bg-green-100 text-green-800 cursor-default'
            : 'bg-blue-600 text-white hover:bg-blue-700'
        } ${className}`}
      >
        <span>{isEnrolled ? '수강중' : '무료 수강'}</span>
      </button>
    )
  }

  // 유료 강의의 경우
  return (
    <button
      onClick={handlePayment}
      disabled={disabled || isEnrolled || isLoading}
      className={`flex items-center space-x-2 px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
        isEnrolled
          ? 'bg-green-100 text-green-800 cursor-default'
          : isLoading
          ? 'bg-gray-400 text-white cursor-not-allowed'
          : 'bg-primary-600 text-white hover:bg-primary-700'
      } ${className}`}
    >
      {isLoading ? (
        <>
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>결제중...</span>
        </>
      ) : isEnrolled ? (
        <span>수강중</span>
      ) : (
        <>
          <CreditCard className="w-4 h-4" />
          <span>₩{lecture.price?.toLocaleString()} 결제</span>
        </>
      )}
    </button>
  )
}

export default PaymentButton