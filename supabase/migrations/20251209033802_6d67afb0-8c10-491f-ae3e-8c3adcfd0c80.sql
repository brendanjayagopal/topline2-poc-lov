-- Add new columns for actual email template content
ALTER TABLE stage_configurations 
ADD COLUMN IF NOT EXISTS email_body_template TEXT,
ADD COLUMN IF NOT EXISTS email_subject_template TEXT;