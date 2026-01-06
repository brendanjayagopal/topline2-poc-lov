-- Add custom_system_prompt column to stage_configurations
ALTER TABLE public.stage_configurations 
ADD COLUMN custom_system_prompt text DEFAULT NULL;