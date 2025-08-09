-- Create payments table to track payment transactions
CREATE TABLE IF NOT EXISTS payments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  order_id TEXT UNIQUE NOT NULL, -- Toss Payments orderId
  payment_key TEXT UNIQUE, -- Toss Payments paymentKey
  student_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  lecture_id UUID REFERENCES lectures(id) ON DELETE CASCADE NOT NULL,
  amount INTEGER NOT NULL, -- Amount in Korean won (원)
  status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'IN_PROGRESS', 'WAITING_FOR_DEPOSIT', 'DONE', 'CANCELED', 'PARTIAL_CANCELED', 'ABORTED', 'EXPIRED')),
  payment_method TEXT, -- 카드, 계좌이체, 가상계좌 등
  card_company TEXT, -- 카드사 정보 (카드 결제 시)
  card_number TEXT, -- 마스킹된 카드번호
  receipt_url TEXT, -- 영수증 URL
  checkout_url TEXT, -- 결제창 URL (결제 진행 중일 때)
  failure_code TEXT, -- 실패 코드
  failure_message TEXT, -- 실패 메시지
  toss_transaction_key TEXT, -- Toss에서 제공하는 거래 키
  approved_at TIMESTAMPTZ, -- 승인 시간
  requested_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create index for faster queries
CREATE INDEX payments_student_id_idx ON payments(student_id);
CREATE INDEX payments_lecture_id_idx ON payments(lecture_id);
CREATE INDEX payments_status_idx ON payments(status);
CREATE INDEX payments_order_id_idx ON payments(order_id);
CREATE INDEX payments_payment_key_idx ON payments(payment_key);

-- Create trigger to update updated_at column
CREATE OR REPLACE FUNCTION update_payments_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_payments_updated_at
  BEFORE UPDATE ON payments
  FOR EACH ROW
  EXECUTE FUNCTION update_payments_updated_at();

-- Add RLS (Row Level Security) policies
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;

-- Users can only see their own payments
CREATE POLICY "Users can view their own payments" ON payments
  FOR SELECT USING (auth.uid() = student_id);

-- Users can insert their own payments
CREATE POLICY "Users can create their own payments" ON payments
  FOR INSERT WITH CHECK (auth.uid() = student_id);

-- Users can update their own payments
CREATE POLICY "Users can update their own payments" ON payments
  FOR UPDATE USING (auth.uid() = student_id);

-- Admins can view all payments
CREATE POLICY "Admins can view all payments" ON payments
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.role = 'admin'
    )
  );