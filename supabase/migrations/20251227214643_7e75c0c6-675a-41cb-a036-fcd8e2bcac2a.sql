-- Add column to store extracted text content
ALTER TABLE public.knowledge_documents 
ADD COLUMN extracted_content TEXT,
ADD COLUMN processing_status TEXT DEFAULT 'pending',
ADD COLUMN processing_error TEXT;