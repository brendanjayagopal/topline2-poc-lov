-- Add share_token to model_comparison_cache for sharing
ALTER TABLE public.model_comparison_cache
ADD COLUMN share_token TEXT UNIQUE,
ADD COLUMN is_public BOOLEAN DEFAULT false;