-- Add contacts JSONB column to store multiple contacts per prospect
ALTER TABLE public.prospects 
ADD COLUMN contacts jsonb DEFAULT '[]'::jsonb;

-- Add comment for documentation
COMMENT ON COLUMN public.prospects.contacts IS 'Array of contacts with name, title, email, phone';