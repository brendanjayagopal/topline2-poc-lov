-- Add knowledge_document_ids column to stage_configurations
-- This allows stages to reference knowledge base documents for AI context injection
ALTER TABLE public.stage_configurations 
ADD COLUMN knowledge_document_ids uuid[] DEFAULT '{}';