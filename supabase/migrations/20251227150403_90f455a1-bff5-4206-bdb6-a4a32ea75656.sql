-- Create a table for prompt version history
CREATE TABLE public.prompt_versions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  stage_name TEXT NOT NULL,
  prompt TEXT NOT NULL,
  version_number INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_by TEXT DEFAULT 'user'
);

-- Enable Row Level Security
ALTER TABLE public.prompt_versions ENABLE ROW LEVEL SECURITY;

-- Create policy for authenticated users
CREATE POLICY "Authenticated users can access prompt_versions" 
ON public.prompt_versions 
FOR ALL 
USING (true)
WITH CHECK (true);

-- Create index for faster lookups by stage_name
CREATE INDEX idx_prompt_versions_stage_name ON public.prompt_versions(stage_name);
CREATE INDEX idx_prompt_versions_created_at ON public.prompt_versions(stage_name, created_at DESC);