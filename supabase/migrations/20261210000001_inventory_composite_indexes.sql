-- ============================================================================
-- MIGRATION: 20261210000001_inventory_composite_indexes.sql
-- Description:
-- Ensures composite indexes exist on dealer_listings to keep /api/inventory
-- P75 latency below 500ms for active/stale and dealer-filtered queries:
--   1. dealer_listings(lifecycle_status, last_observed_at DESC)
--   2. dealer_listings(lifecycle_status, dealer_id, last_observed_at DESC)
-- ============================================================================

CREATE INDEX IF NOT EXISTS idx_dealer_listings_lifecycle_observed
ON public.dealer_listings (lifecycle_status, last_observed_at DESC);

CREATE INDEX IF NOT EXISTS idx_dealer_listings_lifecycle_dealer_observed
ON public.dealer_listings (lifecycle_status, dealer_id, last_observed_at DESC);

NOTIFY pgrst, 'reload schema';
