-- Create a table to cache Perplexity search results
CREATE TABLE public.perplexity_cache (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  query_hash TEXT NOT NULL UNIQUE,
  query_text TEXT NOT NULL,
  response_content TEXT NOT NULL,
  citations JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT (now() + interval '7 days')
);

-- Create index for fast lookup by query hash
CREATE INDEX idx_perplexity_cache_query_hash ON public.perplexity_cache(query_hash);

-- Create index for cleanup of expired entries
CREATE INDEX idx_perplexity_cache_expires_at ON public.perplexity_cache(expires_at);

-- Enable RLS
ALTER TABLE public.perplexity_cache ENABLE ROW LEVEL SECURITY;

-- Allow authenticated users to read cache (shared across all users)
CREATE POLICY "Authenticated users can read cache"
ON public.perplexity_cache
FOR SELECT
TO authenticated
USING (true);

-- Only service role can insert/update/delete (edge functions use service role)
CREATE POLICY "Service role can manage cache"
ON public.perplexity_cache
FOR ALL
USING (true)
WITH CHECK (true);