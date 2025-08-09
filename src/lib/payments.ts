import { PaymentStatus } from '@/types/database'

// Toss Payments 설정
export const TOSS_CLIENT_KEY = process.env.NEXT_PUBLIC_TOSS_CLIENT_KEY || ''
export const TOSS_SECRET_KEY = process.env.TOSS_SECRET_KEY || ''

// 결제 관련 상수
export const CURRENCY = 'KRW'
export const PAYMENT_METHODS = [
  'CARD',
  'TRANSFER', 
  'VIRTUAL_ACCOUNT',
  'MOBILE_PHONE',
  'GIFT_CERTIFICATE'
] as const

export type PaymentMethod = typeof PAYMENT_METHODS[number]

// 주문 ID 생성 함수
export function generateOrderId(lectureId: string, studentId: string): string {
  const timestamp = Date.now()
  const randomSuffix = Math.random().toString(36).substr(2, 5)
  return `lecture-${lectureId.slice(0, 8)}-${studentId.slice(0, 8)}-${timestamp}-${randomSuffix}`
}

// 금액 포맷팅 함수
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('ko-KR', {
    style: 'currency',
    currency: 'KRW'
  }).format(amount)
}

// 결제 상태별 한글 표시
export function getPaymentStatusText(status: PaymentStatus): string {
  const statusMap: Record<PaymentStatus, string> = {
    'PENDING': '결제 대기',
    'IN_PROGRESS': '결제 진행중',
    'WAITING_FOR_DEPOSIT': '입금 대기',
    'DONE': '결제 완료',
    'CANCELED': '결제 취소',
    'PARTIAL_CANCELED': '부분 취소',
    'ABORTED': '결제 중단',
    'EXPIRED': '결제 만료'
  }
  return statusMap[status] || status
}

// 결제 상태별 색상 클래스
export function getPaymentStatusColor(status: PaymentStatus): string {
  const colorMap: Record<PaymentStatus, string> = {
    'PENDING': 'bg-yellow-100 text-yellow-800',
    'IN_PROGRESS': 'bg-blue-100 text-blue-800',
    'WAITING_FOR_DEPOSIT': 'bg-orange-100 text-orange-800',
    'DONE': 'bg-green-100 text-green-800',
    'CANCELED': 'bg-red-100 text-red-800',
    'PARTIAL_CANCELED': 'bg-red-100 text-red-800',
    'ABORTED': 'bg-gray-100 text-gray-800',
    'EXPIRED': 'bg-gray-100 text-gray-800'
  }
  return colorMap[status] || 'bg-gray-100 text-gray-800'
}

// Toss Payments API 호출 함수
export async function confirmPayment(paymentKey: string, orderId: string, amount: number) {
  const response = await fetch('https://api.tosspayments.com/v1/payments/confirm', {
    method: 'POST',
    headers: {
      'Authorization': `Basic ${Buffer.from(TOSS_SECRET_KEY + ':').toString('base64')}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      paymentKey,
      orderId,
      amount
    })
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.message || 'Payment confirmation failed')
  }

  return response.json()
}

// 결제 취소 함수
export async function cancelPayment(paymentKey: string, cancelReason: string) {
  const response = await fetch(`https://api.tosspayments.com/v1/payments/${paymentKey}/cancel`, {
    method: 'POST',
    headers: {
      'Authorization': `Basic ${Buffer.from(TOSS_SECRET_KEY + ':').toString('base64')}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      cancelReason
    })
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.message || 'Payment cancellation failed')
  }

  return response.json()
}

// 결제 정보 조회 함수
export async function getPaymentInfo(paymentKey: string) {
  const response = await fetch(`https://api.tosspayments.com/v1/payments/${paymentKey}`, {
    method: 'GET',
    headers: {
      'Authorization': `Basic ${Buffer.from(TOSS_SECRET_KEY + ':').toString('base64')}`,
      'Content-Type': 'application/json'
    }
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.message || 'Failed to fetch payment info')
  }

  return response.json()
}