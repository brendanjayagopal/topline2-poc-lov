-- Create ai_usage_tracking table
CREATE TABLE public.ai_usage_tracking (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  function_name TEXT NOT NULL,
  outreach_type TEXT,
  stage_name TEXT,
  tokens_used INTEGER,
  success BOOLEAN NOT NULL DEFAULT true,
  error_message TEXT
);

-- Enable RLS
ALTER TABLE public.ai_usage_tracking ENABLE ROW LEVEL SECURITY;

-- Create policy for authenticated users to read
CREATE POLICY "Authenticated users can read ai_usage_tracking"
ON public.ai_usage_tracking
FOR SELECT
TO authenticated
USING (true);

-- Create policy for service role to insert (edge functions)
CREATE POLICY "Service role can insert ai_usage_tracking"
ON public.ai_usage_tracking
FOR INSERT
TO authenticated
WITH CHECK (true);

-- Create index for faster queries
CREATE INDEX idx_ai_usage_created_at ON public.ai_usage_tracking(created_at DESC);