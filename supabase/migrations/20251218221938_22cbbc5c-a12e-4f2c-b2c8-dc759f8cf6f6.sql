-- Drop all existing blocking policies
DROP POLICY IF EXISTS "Block all access to prospects" ON public.prospects;
DROP POLICY IF EXISTS "Block all access to ae_chat_messages" ON public.ae_chat_messages;
DROP POLICY IF EXISTS "Block all access to ae_feedback" ON public.ae_feedback;
DROP POLICY IF EXISTS "Block all access to account_research" ON public.account_research;
DROP POLICY IF EXISTS "Block all access to market_research_sessions" ON public.market_research_sessions;
DROP POLICY IF EXISTS "Block all access to stage_configurations" ON public.stage_configurations;
DROP POLICY IF EXISTS "Block all access to saved_emails" ON public.saved_emails;
DROP POLICY IF EXISTS "Block all access to custom_outreaches" ON public.custom_outreaches;
DROP POLICY IF EXISTS "Block all access to ae_activities" ON public.ae_activities;

-- Create policies that allow authenticated users full access (shared data model)
CREATE POLICY "Authenticated users can access prospects" 
ON public.prospects 
FOR ALL 
TO authenticated
USING (true)
WITH CHECK (true);

CREATE POLICY "Authenticated users can access ae_chat_messages" 
ON public.ae_chat_messages 
FOR ALL 
TO authenticated
USING (true)
WITH CHECK (true);

CREATE POLICY "Authenticated users can access ae_feedback" 
ON public.ae_feedback 
FOR ALL 
TO authenticated
USING (true)
WITH CHECK (true);

CREATE POLICY "Authenticated users can access account_research" 
ON public.account_research 
FOR ALL 
TO authenticated
USING (true)
WITH CHECK (true);

CREATE POLICY "Authenticated users can access market_research_sessions" 
ON public.market_research_sessions 
FOR ALL 
TO authenticated
USING (true)
WITH CHECK (true);

CREATE POLICY "Authenticated users can access stage_configurations" 
ON public.stage_configurations 
FOR ALL 
TO authenticated
USING (true)
WITH CHECK (true);

CREATE POLICY "Authenticated users can access saved_emails" 
ON public.saved_emails 
FOR ALL 
TO authenticated
USING (true)
WITH CHECK (true);

CREATE POLICY "Authenticated users can access custom_outreaches" 
ON public.custom_outreaches 
FOR ALL 
TO authenticated
USING (true)
WITH CHECK (true);

CREATE POLICY "Authenticated users can access ae_activities" 
ON public.ae_activities 
FOR ALL 
TO authenticated
USING (true)
WITH CHECK (true);