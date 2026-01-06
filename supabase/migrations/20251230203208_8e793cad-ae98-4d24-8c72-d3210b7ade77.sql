-- Drop existing policies on prospects table
DROP POLICY IF EXISTS "Users can view their own prospects" ON public.prospects;
DROP POLICY IF EXISTS "Users can insert their own prospects" ON public.prospects;
DROP POLICY IF EXISTS "Users can update their own prospects" ON public.prospects;
DROP POLICY IF EXISTS "Users can delete their own prospects" ON public.prospects;

-- Recreate policies WITHOUT the vulnerable OR user_id IS NULL clause
CREATE POLICY "Users can view their own prospects" 
ON public.prospects 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own prospects" 
ON public.prospects 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own prospects" 
ON public.prospects 
FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own prospects" 
ON public.prospects 
FOR DELETE 
USING (auth.uid() = user_id);