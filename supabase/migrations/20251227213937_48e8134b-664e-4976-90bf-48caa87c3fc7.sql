-- Create knowledge_documents table to store document metadata
CREATE TABLE public.knowledge_documents (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  file_name TEXT NOT NULL,
  file_path TEXT NOT NULL,
  file_type TEXT NOT NULL,
  file_size INTEGER NOT NULL,
  description TEXT,
  tags TEXT[] DEFAULT '{}'::TEXT[],
  is_processed BOOLEAN DEFAULT false
);

-- Enable RLS
ALTER TABLE public.knowledge_documents ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Authenticated users can access knowledge_documents"
ON public.knowledge_documents
FOR ALL
USING (true)
WITH CHECK (true);

-- Create trigger for updated_at
CREATE TRIGGER update_knowledge_documents_updated_at
BEFORE UPDATE ON public.knowledge_documents
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create storage bucket for knowledge base files
INSERT INTO storage.buckets (id, name, public, file_size_limit)
VALUES ('knowledge-base', 'knowledge-base', false, 20971520);

-- Storage policies for knowledge base bucket
CREATE POLICY "Authenticated users can upload to knowledge-base"
ON storage.objects
FOR INSERT
WITH CHECK (bucket_id = 'knowledge-base' AND auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can view knowledge-base files"
ON storage.objects
FOR SELECT
USING (bucket_id = 'knowledge-base' AND auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can delete from knowledge-base"
ON storage.objects
FOR DELETE
USING (bucket_id = 'knowledge-base' AND auth.role() = 'authenticated');