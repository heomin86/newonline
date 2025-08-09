'use client'

import React, { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { CheckCircle, Loader2, XCircle } from 'lucide-react'
import { PaymentWithLecture } from '@/types/database'

export default function PaymentSuccessPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [payment, setPayment] = useState<PaymentWithLecture | null>(null)

  const paymentKey = searchParams?.get('paymentKey')
  const orderId = searchParams?.get('orderId')
  const amount = searchParams?.get('amount')

  useEffect(() => {
    const confirmPayment = async () => {
      if (!paymentKey || !orderId || !amount) {
        setError('결제 정보가 올바르지 않습니다.')
        setLoading(false)
        return
      }

      try {
        // 결제 승인 요청
        const response = await fetch('/api/payments/confirm', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            paymentKey,
            orderId,
            amount: parseInt(amount),
          }),
        })

        const result = await response.json()

        if (!response.ok) {
          throw new Error(result.error || '결제 승인에 실패했습니다.')
        }

        setPayment(result.data.payment)
      } catch (err: any) {
        console.error('Payment confirmation error:', err)
        setError(err.message || '결제 처리 중 오류가 발생했습니다.')
      } finally {
        setLoading(false)
      }
    }

    confirmPayment()
  }, [paymentKey, orderId, amount])

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-primary-600 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            결제 처리 중입니다
          </h2>
          <p className="text-gray-600">
            잠시만 기다려주세요...
          </p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="max-w-md w-full bg-white rounded-lg shadow-md p-8 text-center">
          <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            결제 실패
          </h1>
          <p className="text-gray-600 mb-6">
            {error}
          </p>
          <div className="space-y-3">
            <button
              onClick={() => router.push('/lectures')}
              className="w-full bg-primary-600 text-white py-3 px-4 rounded-lg hover:bg-primary-700 transition-colors"
            >
              강의 목록으로 돌아가기
            </button>
            <button
              onClick={() => router.back()}
              className="w-full bg-gray-100 text-gray-700 py-3 px-4 rounded-lg hover:bg-gray-200 transition-colors"
            >
              이전 페이지로
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (!payment) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <XCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            결제 정보를 찾을 수 없습니다
          </h2>
          <button
            onClick={() => router.push('/lectures')}
            className="bg-primary-600 text-white py-2 px-4 rounded-lg hover:bg-primary-700 transition-colors"
          >
            강의 목록으로
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12">
      <div className="max-w-md w-full bg-white rounded-lg shadow-md p-8 text-center">
        <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-6" />
        
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          결제 완료!
        </h1>
        
        <p className="text-gray-600 mb-8">
          강의 수강권이 성공적으로 구매되었습니다.
        </p>

        {/* 결제 정보 */}
        <div className="bg-gray-50 rounded-lg p-6 mb-6 text-left">
          <h3 className="font-semibold text-gray-900 mb-4">결제 정보</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">강의명:</span>
              <span className="font-medium">{payment.lecture?.title}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">결제 금액:</span>
              <span className="font-medium">₩{payment.amount.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">결제 방법:</span>
              <span className="font-medium">{payment.payment_method}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">주문번호:</span>
              <span className="font-medium text-xs">{payment.order_id}</span>
            </div>
          </div>
        </div>

        {/* 영수증 링크 */}
        {payment.receipt_url && (
          <a
            href={payment.receipt_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block bg-gray-100 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-200 transition-colors mb-6 text-sm"
          >
            영수증 보기
          </a>
        )}

        {/* 액션 버튼들 */}
        <div className="space-y-3">
          <button
            onClick={() => router.push(`/lectures/${payment.lecture_id}`)}
            className="w-full bg-primary-600 text-white py-3 px-4 rounded-lg hover:bg-primary-700 transition-colors font-medium"
          >
            강의 시작하기
          </button>
          
          <button
            onClick={() => router.push('/dashboard')}
            className="w-full bg-gray-100 text-gray-700 py-3 px-4 rounded-lg hover:bg-gray-200 transition-colors"
          >
            내 강의 보기
          </button>
          
          <button
            onClick={() => router.push('/lectures')}
            className="w-full text-primary-600 py-2 px-4 hover:bg-primary-50 transition-colors"
          >
            더 많은 강의 둘러보기
          </button>
        </div>
      </div>
    </div>
  )
}