-- Add stage_description column to stage_configurations
-- This will be used for the card description shown in the UI
-- while the prompt field will be used for AI generation instructions
ALTER TABLE public.stage_configurations
ADD COLUMN IF NOT EXISTS stage_description TEXT;