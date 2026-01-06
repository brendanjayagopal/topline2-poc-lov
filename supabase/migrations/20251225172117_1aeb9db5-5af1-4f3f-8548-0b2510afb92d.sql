-- Drop the existing restrictive policies
DROP POLICY IF EXISTS "Authenticated users can access market_research_sessions" ON public.market_research_sessions;
DROP POLICY IF EXISTS "Anyone can view public shared reports" ON public.market_research_sessions;

-- Recreate as PERMISSIVE policies (default behavior)
-- Policy for authenticated users to access their sessions
CREATE POLICY "Authenticated users can access market_research_sessions" 
ON public.market_research_sessions 
FOR ALL 
TO authenticated
USING (true)
WITH CHECK (true);

-- Policy for public shared reports (anyone can view if public)
CREATE POLICY "Anyone can view public shared reports" 
ON public.market_research_sessions 
FOR SELECT 
TO anon, authenticated
USING ((is_public = true) AND (share_token IS NOT NULL));