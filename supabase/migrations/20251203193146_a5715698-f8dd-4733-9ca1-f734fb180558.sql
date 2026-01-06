-- Add presentation_template column to saved_emails table
ALTER TABLE public.saved_emails ADD COLUMN presentation_template TEXT;