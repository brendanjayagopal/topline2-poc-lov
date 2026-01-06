-- Add email_template column to saved_emails to track which template was used
ALTER TABLE public.saved_emails 
ADD COLUMN IF NOT EXISTS email_template TEXT;