'use client'

import React, { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { XCircle, AlertCircle, RefreshCw } from 'lucide-react'

export default function PaymentFailPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [error, setError] = useState<{
    code?: string
    message?: string
    orderId?: string
  } | null>(null)

  useEffect(() => {
    const errorCode = searchParams?.get('code')
    const errorMessage = searchParams?.get('message')
    const orderId = searchParams?.get('orderId')

    setError({
      code: errorCode || undefined,
      message: errorMessage || '알 수 없는 오류가 발생했습니다.',
      orderId: orderId || undefined
    })

    // 결제 실패시 DB에 기록 (선택사항)
    if (orderId && errorCode) {
      updatePaymentStatus(orderId, errorCode, errorMessage || '')
    }
  }, [searchParams])

  const updatePaymentStatus = async (orderId: string, errorCode: string, errorMessage: string) => {
    try {
      await fetch('/api/payments/fail', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          orderId,
          errorCode,
          errorMessage
        }),
      })
    } catch (err) {
      console.error('Failed to update payment status:', err)
    }
  }

  const getErrorDescription = (code?: string) => {
    const errorDescriptions: Record<string, string> = {
      'USER_CANCEL': '사용자가 결제를 취소했습니다.',
      'EXPIRED_PAYMENT': '결제가 만료되었습니다.',
      'INVALID_CARD': '유효하지 않은 카드입니다.',
      'INSUFFICIENT_FUNDS': '잔액이 부족합니다.',
      'REJECT_CARD': '카드사에서 거절된 카드입니다.',
      'SYSTEM_ERROR': '시스템 오류가 발생했습니다.',
      'NETWORK_ERROR': '네트워크 오류가 발생했습니다.',
      'TIMEOUT': '결제 시간이 초과되었습니다.',
    }

    return errorDescriptions[code || ''] || '알 수 없는 오류가 발생했습니다.'
  }

  const handleRetryPayment = () => {
    // 이전 페이지로 돌아가서 다시 시도
    router.back()
  }

  const handleGoToLectures = () => {
    router.push('/lectures')
  }

  const handleContactSupport = () => {
    // 고객지원 페이지나 이메일로 연결
    window.location.href = 'mailto:support@lectureplatform.com?subject=결제 문제 신고&body=주문번호: ' + error?.orderId
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12">
      <div className="max-w-md w-full bg-white rounded-lg shadow-md p-8 text-center">
        <XCircle className="w-16 h-16 text-red-500 mx-auto mb-6" />
        
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          결제 실패
        </h1>
        
        <p className="text-gray-600 mb-6">
          결제 처리 중 문제가 발생했습니다.
        </p>

        {/* 에러 정보 */}
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 text-left">
          <div className="flex items-start space-x-3">
            <AlertCircle className="w-5 h-5 text-red-500 mt-0.5 flex-shrink-0" />
            <div>
              <h3 className="font-medium text-red-900 mb-1">
                오류 상세 정보
              </h3>
              <p className="text-red-700 text-sm mb-2">
                {getErrorDescription(error?.code)}
              </p>
              {error?.code && (
                <p className="text-red-600 text-xs">
                  오류 코드: {error.code}
                </p>
              )}
              {error?.orderId && (
                <p className="text-red-600 text-xs">
                  주문번호: {error.orderId}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* 해결 방법 안내 */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6 text-left">
          <h3 className="font-medium text-blue-900 mb-2">
            해결 방법
          </h3>
          <ul className="text-blue-700 text-sm space-y-1">
            <li>• 카드 정보를 다시 확인해주세요</li>
            <li>• 결제 한도를 확인해주세요</li>
            <li>• 다른 결제 수단을 시도해보세요</li>
            <li>• 잠시 후 다시 시도해주세요</li>
          </ul>
        </div>

        {/* 액션 버튼들 */}
        <div className="space-y-3">
          <button
            onClick={handleRetryPayment}
            className="w-full bg-primary-600 text-white py-3 px-4 rounded-lg hover:bg-primary-700 transition-colors font-medium flex items-center justify-center space-x-2"
          >
            <RefreshCw className="w-4 h-4" />
            <span>다시 시도</span>
          </button>
          
          <button
            onClick={handleGoToLectures}
            className="w-full bg-gray-100 text-gray-700 py-3 px-4 rounded-lg hover:bg-gray-200 transition-colors"
          >
            강의 목록으로 돌아가기
          </button>
          
          <button
            onClick={handleContactSupport}
            className="w-full text-primary-600 py-2 px-4 hover:bg-primary-50 transition-colors text-sm"
          >
            고객 지원 문의하기
          </button>
        </div>

        {/* 추가 정보 */}
        <div className="mt-8 pt-6 border-t border-gray-200">
          <p className="text-xs text-gray-500">
            결제에 문제가 계속 발생하시나요?<br />
            고객지원팀에 문의해주시면 도와드리겠습니다.
          </p>
        </div>
      </div>
    </div>
  )
}