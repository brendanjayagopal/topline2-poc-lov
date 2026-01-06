-- Add custom template columns to stage_configurations table
ALTER TABLE stage_configurations 
ADD COLUMN IF NOT EXISTS call_script_template text,
ADD COLUMN IF NOT EXISTS voicemail_template text;