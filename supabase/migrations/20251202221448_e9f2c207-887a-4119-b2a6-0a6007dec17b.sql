-- Create table for custom outreach cards
CREATE TABLE public.custom_outreaches (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name text NOT NULL,
  outreach_type text NOT NULL DEFAULT 'Email',
  subject text,
  body text NOT NULL,
  account_name text NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.custom_outreaches ENABLE ROW LEVEL SECURITY;

-- Allow all operations (no auth in this app)
CREATE POLICY "Allow all operations on custom_outreaches"
ON public.custom_outreaches
FOR ALL
USING (true)
WITH CHECK (true);

-- Add trigger for updated_at
CREATE TRIGGER update_custom_outreaches_updated_at
BEFORE UPDATE ON public.custom_outreaches
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();