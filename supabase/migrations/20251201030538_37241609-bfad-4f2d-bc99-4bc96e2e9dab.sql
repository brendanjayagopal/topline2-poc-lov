-- Add outreach_type column to stage_configurations table
ALTER TABLE stage_configurations 
ADD COLUMN outreach_type text DEFAULT 'Email';

-- Add a comment to describe the column
COMMENT ON COLUMN stage_configurations.outreach_type IS 'Type of outreach for this stage: Email, Call / Voicemail, Social Media, or External Workflow Trigger';