-- ============================================================================
-- Migration: 20261130000001_dealer_fee_reports.sql
-- Description: Idempotent creation of anonymous dealer_fee_reports table
--              for Quote / Fee Auditor submissions feeding the Dealer
--              Transparency Leaderboard. Enforces zero PII columns & grants.
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.dealer_fee_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  dealer_name text NOT NULL CHECK (char_length(dealer_name) > 0 AND char_length(dealer_name) <= 80),
  province text NOT NULL CHECK (char_length(province) >= 2 AND char_length(province) <= 10),
  model text CHECK (model IS NULL OR char_length(model) <= 80),
  market text NOT NULL DEFAULT 'CA' CHECK (market IN ('CA', 'US')),
  doc_fee integer NOT NULL DEFAULT 0 CHECK (doc_fee >= 0 AND doc_fee <= 5000),
  mandatory_addons_total integer NOT NULL DEFAULT 0 CHECK (mandatory_addons_total >= 0 AND mandatory_addons_total <= 25000),
  markup_amount integer NOT NULL DEFAULT 0 CHECK (markup_amount >= 0 AND markup_amount <= 50000),
  at_msrp boolean NOT NULL DEFAULT true,
  verified boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_dealer_fee_reports_market_dealer
  ON public.dealer_fee_reports (market, dealer_name, province);

CREATE INDEX IF NOT EXISTS idx_dealer_fee_reports_created_at
  ON public.dealer_fee_reports (created_at DESC);

-- Enable Row Level Security (RLS)
ALTER TABLE public.dealer_fee_reports ENABLE ROW LEVEL SECURITY;

-- Post-October 30 Supabase Mandatory Data API Grants
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT, INSERT ON TABLE public.dealer_fee_reports TO anon, authenticated;
GRANT ALL ON TABLE public.dealer_fee_reports TO service_role;

-- Idempotent Row-Level Security Policies
DROP POLICY IF EXISTS "Allow public select on dealer_fee_reports" ON public.dealer_fee_reports;
CREATE POLICY "Allow public select on dealer_fee_reports"
  ON public.dealer_fee_reports
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Allow public insert on dealer_fee_reports" ON public.dealer_fee_reports;
CREATE POLICY "Allow public insert on dealer_fee_reports"
  ON public.dealer_fee_reports
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS "Service role full access on dealer_fee_reports" ON public.dealer_fee_reports;
CREATE POLICY "Service role full access on dealer_fee_reports"
  ON public.dealer_fee_reports
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);
