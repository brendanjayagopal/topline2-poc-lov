-- Drop existing permissive policies on sensitive tables
DROP POLICY IF EXISTS "Allow all operations on prospects" ON public.prospects;
DROP POLICY IF EXISTS "Allow all operations on ae_chat_messages" ON public.ae_chat_messages;
DROP POLICY IF EXISTS "Allow all operations on ae_feedback" ON public.ae_feedback;

-- Create restrictive policies that block all public access
-- These tables will return empty results for any direct queries
CREATE POLICY "Block all access to prospects" 
ON public.prospects 
FOR ALL 
USING (false)
WITH CHECK (false);

CREATE POLICY "Block all access to ae_chat_messages" 
ON public.ae_chat_messages 
FOR ALL 
USING (false)
WITH CHECK (false);

CREATE POLICY "Block all access to ae_feedback" 
ON public.ae_feedback 
FOR ALL 
USING (false)
WITH CHECK (false);