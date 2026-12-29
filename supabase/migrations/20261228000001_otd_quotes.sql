-- ============================================================================
-- Migration: 20261228000001_otd_quotes.sql
-- Description: Additive, zero-PII table for anonymous Out-the-Door (OTD) quote
--              submissions used by /otd community benchmarking.
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.otd_quotes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    country TEXT NOT NULL CHECK (country IN ('CA', 'US')),
    region TEXT NOT NULL CHECK (char_length(region) >= 2 AND char_length(region) <= 10),
    model TEXT NOT NULL CHECK (char_length(model) > 0 AND char_length(model) <= 80),
    trim TEXT NOT NULL CHECK (char_length(trim) > 0 AND char_length(trim) <= 120),
    quoted_otd INTEGER NOT NULL CHECK (quoted_otd >= 10000 AND quoted_otd <= 250000),
    selling_price_implied INTEGER NOT NULL CHECK (selling_price_implied >= 5000 AND selling_price_implied <= 250000),
    add_ons_flag BOOLEAN NOT NULL DEFAULT false
);

CREATE INDEX IF NOT EXISTS idx_otd_quotes_country_region_model
    ON public.otd_quotes (country, region, model);

CREATE INDEX IF NOT EXISTS idx_otd_quotes_created_at
    ON public.otd_quotes (created_at DESC);

-- Enable Row-Level Security (RLS)
ALTER TABLE public.otd_quotes ENABLE ROW LEVEL SECURITY;

-- Post-October 30 Supabase Mandatory Data API Grants
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT, INSERT ON TABLE public.otd_quotes TO anon, authenticated;
GRANT ALL ON TABLE public.otd_quotes TO service_role;

-- Row-Level Security Policies
DROP POLICY IF EXISTS "Allow public select on otd_quotes" ON public.otd_quotes;
CREATE POLICY "Allow public select on otd_quotes"
    ON public.otd_quotes
    FOR SELECT
    TO anon, authenticated
    USING (true);

DROP POLICY IF EXISTS "Allow public insert on otd_quotes" ON public.otd_quotes;
CREATE POLICY "Allow public insert on otd_quotes"
    ON public.otd_quotes
    FOR INSERT
    TO anon, authenticated
    WITH CHECK (true);

DROP POLICY IF EXISTS "Service role full access on otd_quotes" ON public.otd_quotes;
CREATE POLICY "Service role full access on otd_quotes"
    ON public.otd_quotes
    FOR ALL
    TO service_role
    USING (true)
    WITH CHECK (true);
