-- Add is_favorite column for starring research sessions
ALTER TABLE public.market_research_sessions 
ADD COLUMN IF NOT EXISTS is_favorite BOOLEAN DEFAULT false;