-- Create ae_activities table for tracking user activities
CREATE TABLE public.ae_activities (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  activity_type TEXT NOT NULL,
  outreach_card_name TEXT NOT NULL,
  metadata JSONB DEFAULT '{}'::jsonb
);

-- Enable RLS
ALTER TABLE public.ae_activities ENABLE ROW LEVEL SECURITY;

-- Allow all operations (no auth for now)
CREATE POLICY "Allow all operations on ae_activities" 
ON public.ae_activities 
FOR ALL 
USING (true) 
WITH CHECK (true);

-- Create ae_feedback table for thumbs up/down
CREATE TABLE public.ae_feedback (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  outreach_card_name TEXT NOT NULL,
  feedback_type TEXT NOT NULL,
  comment TEXT
);

-- Enable RLS
ALTER TABLE public.ae_feedback ENABLE ROW LEVEL SECURITY;

-- Allow all operations
CREATE POLICY "Allow all operations on ae_feedback" 
ON public.ae_feedback 
FOR ALL 
USING (true) 
WITH CHECK (true);

-- Create account_research table for AI research results
CREATE TABLE public.account_research (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  account_name TEXT NOT NULL,
  research_markdown TEXT NOT NULL,
  research_data JSONB DEFAULT '{}'::jsonb
);

-- Enable RLS
ALTER TABLE public.account_research ENABLE ROW LEVEL SECURITY;

-- Allow all operations
CREATE POLICY "Allow all operations on account_research" 
ON public.account_research 
FOR ALL 
USING (true) 
WITH CHECK (true);

-- Create ae_chat_messages table for AI chat history
CREATE TABLE public.ae_chat_messages (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  account_name TEXT NOT NULL,
  role TEXT NOT NULL,
  content TEXT NOT NULL,
  session_id UUID NOT NULL
);

-- Enable RLS
ALTER TABLE public.ae_chat_messages ENABLE ROW LEVEL SECURITY;

-- Allow all operations
CREATE POLICY "Allow all operations on ae_chat_messages" 
ON public.ae_chat_messages 
FOR ALL 
USING (true) 
WITH CHECK (true);