-- Add ai_model column to store the selected LLM model for each stage
ALTER TABLE stage_configurations 
ADD COLUMN IF NOT EXISTS ai_model text DEFAULT 'google/gemini-2.5-flash';

-- Add custom_parameters column to store user-added dynamic parameters
ALTER TABLE stage_configurations 
ADD COLUMN IF NOT EXISTS custom_parameters jsonb DEFAULT '[]'::jsonb;

-- Add comment for documentation
COMMENT ON COLUMN stage_configurations.ai_model IS 'The LLM model to use for AI generation (e.g., google/gemini-2.5-flash, openai/gpt-5)';
COMMENT ON COLUMN stage_configurations.custom_parameters IS 'User-defined dynamic parameters in addition to the default ones';