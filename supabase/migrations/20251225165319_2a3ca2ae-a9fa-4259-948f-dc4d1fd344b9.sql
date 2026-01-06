-- Add share_token column for public sharing
ALTER TABLE public.market_research_sessions 
ADD COLUMN share_token TEXT UNIQUE,
ADD COLUMN is_public BOOLEAN DEFAULT false;

-- Create index for faster lookups by share_token
CREATE INDEX idx_market_research_sessions_share_token 
ON public.market_research_sessions(share_token) 
WHERE share_token IS NOT NULL;

-- Create RLS policy to allow public access to shared reports
CREATE POLICY "Anyone can view public shared reports" 
ON public.market_research_sessions 
FOR SELECT 
USING (is_public = true AND share_token IS NOT NULL);