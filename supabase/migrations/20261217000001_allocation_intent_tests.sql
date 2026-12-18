-- ============================================================================
-- Migration: 20261217000001_allocation_intent_tests.sql
-- Description: 48-hour allocation alert monetization validation test table
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.allocation_intent_tests (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  email text NOT NULL,
  model text NOT NULL,
  region text NOT NULL,
  market text NOT NULL DEFAULT 'CA',
  intent_type text NOT NULL CHECK (intent_type IN ('priority_pass_29', 'dealer_match')),
  created_at timestamptz DEFAULT now() NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_allocation_intent_tests_created_at
  ON public.allocation_intent_tests (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_allocation_intent_tests_model_market
  ON public.allocation_intent_tests (model, market);

ALTER TABLE public.allocation_intent_tests ENABLE ROW LEVEL SECURITY;

GRANT INSERT ON TABLE public.allocation_intent_tests TO anon, authenticated, service_role;
GRANT SELECT ON TABLE public.allocation_intent_tests TO service_role;
GRANT ALL ON TABLE public.allocation_intent_tests TO service_role;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'allocation_intent_tests'
      AND policyname = 'Allow public insert on allocation_intent_tests'
  ) THEN
    CREATE POLICY "Allow public insert on allocation_intent_tests"
      ON public.allocation_intent_tests
      FOR INSERT
      TO anon, authenticated
      WITH CHECK (true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'allocation_intent_tests'
      AND policyname = 'Service role full access on allocation_intent_tests'
  ) THEN
    CREATE POLICY "Service role full access on allocation_intent_tests"
      ON public.allocation_intent_tests
      FOR ALL
      TO service_role
      USING (true)
      WITH CHECK (true);
  END IF;
END $$;

NOTIFY pgrst, 'reload schema';
