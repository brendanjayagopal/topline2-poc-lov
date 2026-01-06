-- Add user_id column to prospects table for ownership tracking
ALTER TABLE public.prospects 
ADD COLUMN user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;

-- Add user_id column to ae_chat_messages table for ownership tracking
ALTER TABLE public.ae_chat_messages 
ADD COLUMN user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;

-- Drop existing policies
DROP POLICY IF EXISTS "Authenticated users can access prospects" ON public.prospects;
DROP POLICY IF EXISTS "Authenticated users can access ae_chat_messages" ON public.ae_chat_messages;

-- Create user-specific RLS policies for prospects
-- Users can only see their own prospects OR legacy data without user_id (for backwards compatibility)
CREATE POLICY "Users can view their own prospects" 
ON public.prospects 
FOR SELECT 
TO authenticated
USING (auth.uid() = user_id OR user_id IS NULL);

CREATE POLICY "Users can insert their own prospects" 
ON public.prospects 
FOR INSERT 
TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own prospects" 
ON public.prospects 
FOR UPDATE 
TO authenticated
USING (auth.uid() = user_id OR user_id IS NULL);

CREATE POLICY "Users can delete their own prospects" 
ON public.prospects 
FOR DELETE 
TO authenticated
USING (auth.uid() = user_id OR user_id IS NULL);

-- Create user-specific RLS policies for ae_chat_messages
CREATE POLICY "Users can view their own chat messages" 
ON public.ae_chat_messages 
FOR SELECT 
TO authenticated
USING (auth.uid() = user_id OR user_id IS NULL);

CREATE POLICY "Users can insert their own chat messages" 
ON public.ae_chat_messages 
FOR INSERT 
TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own chat messages" 
ON public.ae_chat_messages 
FOR UPDATE 
TO authenticated
USING (auth.uid() = user_id OR user_id IS NULL);

CREATE POLICY "Users can delete their own chat messages" 
ON public.ae_chat_messages 
FOR DELETE 
TO authenticated
USING (auth.uid() = user_id OR user_id IS NULL);