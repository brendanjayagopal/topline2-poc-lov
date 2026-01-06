-- Create a table for caching AI-generated content
CREATE TABLE public.generation_cache (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  cache_key TEXT NOT NULL UNIQUE,
  stage_name TEXT NOT NULL,
  outreach_type TEXT,
  subject TEXT NOT NULL,
  body TEXT NOT NULL,
  config_snapshot JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT (now() + interval '30 days')
);

-- Enable RLS
ALTER TABLE public.generation_cache ENABLE ROW LEVEL SECURITY;

-- Allow authenticated users to read cache
CREATE POLICY "Authenticated users can read generation_cache" 
ON public.generation_cache 
FOR SELECT 
USING (true);

-- Allow service role to manage cache (for edge functions)
CREATE POLICY "Service role can manage generation_cache" 
ON public.generation_cache 
FOR ALL 
USING (true)
WITH CHECK (true);

-- Create index for faster cache lookups
CREATE INDEX idx_generation_cache_key ON public.generation_cache(cache_key);
CREATE INDEX idx_generation_cache_expires ON public.generation_cache(expires_at);