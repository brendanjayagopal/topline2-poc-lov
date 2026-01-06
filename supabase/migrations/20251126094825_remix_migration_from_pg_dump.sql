CREATE EXTENSION IF NOT EXISTS "pg_graphql";
CREATE EXTENSION IF NOT EXISTS "pg_stat_statements";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "plpgsql";
CREATE EXTENSION IF NOT EXISTS "supabase_vault";
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
--
-- PostgreSQL database dump
--


-- Dumped from database version 17.6
-- Dumped by pg_dump version 17.7

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: public; Type: SCHEMA; Schema: -; Owner: -
--



--
-- Name: update_updated_at_column(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.update_updated_at_column() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;


SET default_table_access_method = heap;

--
-- Name: saved_emails; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.saved_emails (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    stage_name text NOT NULL,
    subject text NOT NULL,
    body text NOT NULL,
    parameters jsonb DEFAULT '[]'::jsonb NOT NULL,
    data_sources jsonb DEFAULT '[]'::jsonb NOT NULL,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);


--
-- Name: stage_configurations; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.stage_configurations (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    stage_name text NOT NULL,
    prompt text DEFAULT ''::text NOT NULL,
    email_template text,
    data_sources jsonb DEFAULT '[]'::jsonb NOT NULL,
    trigger_rule text,
    tone_of_voice text,
    custom_tone text,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    parent_stage text,
    display_order integer DEFAULT 0
);


--
-- Name: saved_emails saved_emails_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.saved_emails
    ADD CONSTRAINT saved_emails_pkey PRIMARY KEY (id);


--
-- Name: saved_emails saved_emails_stage_name_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.saved_emails
    ADD CONSTRAINT saved_emails_stage_name_key UNIQUE (stage_name);


--
-- Name: stage_configurations stage_configurations_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.stage_configurations
    ADD CONSTRAINT stage_configurations_pkey PRIMARY KEY (id);


--
-- Name: stage_configurations stage_configurations_stage_name_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.stage_configurations
    ADD CONSTRAINT stage_configurations_stage_name_key UNIQUE (stage_name);


--
-- Name: saved_emails update_saved_emails_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_saved_emails_updated_at BEFORE UPDATE ON public.saved_emails FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: stage_configurations update_stage_configurations_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_stage_configurations_updated_at BEFORE UPDATE ON public.stage_configurations FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: saved_emails Allow all operations on saved_emails; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Allow all operations on saved_emails" ON public.saved_emails USING (true) WITH CHECK (true);


--
-- Name: stage_configurations Allow all operations on stage_configurations; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Allow all operations on stage_configurations" ON public.stage_configurations USING (true) WITH CHECK (true);


--
-- Name: saved_emails; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.saved_emails ENABLE ROW LEVEL SECURITY;

--
-- Name: stage_configurations; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.stage_configurations ENABLE ROW LEVEL SECURITY;

--
-- PostgreSQL database dump complete
--


