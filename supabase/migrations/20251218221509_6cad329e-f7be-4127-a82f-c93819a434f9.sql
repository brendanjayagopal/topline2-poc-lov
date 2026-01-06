-- Drop existing permissive policies on remaining tables
DROP POLICY IF EXISTS "Allow all operations on account_research" ON public.account_research;
DROP POLICY IF EXISTS "Allow all operations on market_research_sessions" ON public.market_research_sessions;
DROP POLICY IF EXISTS "Allow all operations on stage_configurations" ON public.stage_configurations;
DROP POLICY IF EXISTS "Allow all operations on saved_emails" ON public.saved_emails;
DROP POLICY IF EXISTS "Allow all operations on custom_outreaches" ON public.custom_outreaches;
DROP POLICY IF EXISTS "Allow all operations on ae_activities" ON public.ae_activities;

-- Create restrictive policies that block all public access
CREATE POLICY "Block all access to account_research" 
ON public.account_research 
FOR ALL 
USING (false)
WITH CHECK (false);

CREATE POLICY "Block all access to market_research_sessions" 
ON public.market_research_sessions 
FOR ALL 
USING (false)
WITH CHECK (false);

CREATE POLICY "Block all access to stage_configurations" 
ON public.stage_configurations 
FOR ALL 
USING (false)
WITH CHECK (false);

CREATE POLICY "Block all access to saved_emails" 
ON public.saved_emails 
FOR ALL 
USING (false)
WITH CHECK (false);

CREATE POLICY "Block all access to custom_outreaches" 
ON public.custom_outreaches 
FOR ALL 
USING (false)
WITH CHECK (false);

CREATE POLICY "Block all access to ae_activities" 
ON public.ae_activities 
FOR ALL 
USING (false)
WITH CHECK (false);