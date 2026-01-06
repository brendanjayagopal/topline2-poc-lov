-- Add lead_score column to prospects table
ALTER TABLE public.prospects ADD COLUMN lead_score integer NOT NULL DEFAULT 550;