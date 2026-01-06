-- Add notes column to market_research_sessions for user annotations
ALTER TABLE public.market_research_sessions 
ADD COLUMN IF NOT EXISTS custom_name TEXT,
ADD COLUMN IF NOT EXISTS notes TEXT;