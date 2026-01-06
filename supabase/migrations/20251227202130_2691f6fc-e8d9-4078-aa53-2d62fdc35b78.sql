-- Create table for model comparison history/cache
CREATE TABLE public.model_comparison_cache (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  cache_key TEXT NOT NULL UNIQUE,
  stage_name TEXT NOT NULL,
  outreach_type TEXT NOT NULL,
  left_model TEXT NOT NULL,
  right_model TEXT NOT NULL,
  system_prompt_hash TEXT NOT NULL,
  left_output JSONB NOT NULL,
  right_output JSONB NOT NULL,
  metrics JSONB NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT (now() + interval '7 days')
);

-- Create index for cache lookups
CREATE INDEX idx_model_comparison_cache_key ON public.model_comparison_cache(cache_key);
CREATE INDEX idx_model_comparison_cache_expires ON public.model_comparison_cache(expires_at);

-- Enable RLS
ALTER TABLE public.model_comparison_cache ENABLE ROW LEVEL SECURITY;

-- Allow public read/write for now (similar to other cache tables in the project)
CREATE POLICY "Allow public read model_comparison_cache"
ON public.model_comparison_cache
FOR SELECT
USING (true);

CREATE POLICY "Allow public insert model_comparison_cache"
ON public.model_comparison_cache
FOR INSERT
WITH CHECK (true);

CREATE POLICY "Allow public update model_comparison_cache"
ON public.model_comparison_cache
FOR UPDATE
USING (true);

CREATE POLICY "Allow public delete model_comparison_cache"
ON public.model_comparison_cache
FOR DELETE
USING (true);