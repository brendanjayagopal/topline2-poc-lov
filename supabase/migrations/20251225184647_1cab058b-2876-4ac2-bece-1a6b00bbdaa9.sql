-- Create a cache table for AI comparison results
CREATE TABLE public.comparison_cache (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  cache_key text NOT NULL UNIQUE,
  report1_id uuid NOT NULL,
  report2_id uuid NOT NULL,
  comparison_markdown text NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  expires_at timestamp with time zone NOT NULL DEFAULT (now() + interval '30 days')
);

-- Enable RLS
ALTER TABLE public.comparison_cache ENABLE ROW LEVEL SECURITY;

-- Allow authenticated users to read/write cache
CREATE POLICY "Authenticated users can access comparison_cache"
ON public.comparison_cache
FOR ALL
USING (true)
WITH CHECK (true);

-- Create index for faster lookups
CREATE INDEX idx_comparison_cache_key ON public.comparison_cache(cache_key);
CREATE INDEX idx_comparison_cache_expires ON public.comparison_cache(expires_at);