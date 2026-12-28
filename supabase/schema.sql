-- ==============================================================================
-- SUPABASE DATABASE SCHEMA FOR PANKAJ PORTFOLIO (AUTH, DEMO TRIALS & ADMIN)
-- ==============================================================================
-- Run this script in your Supabase SQL Editor (Project: nexora1226@gmail.com)
-- Includes:
--   1. public.contact_inquiries (Contact form submissions)
--   2. public.profiles          (User accounts & Admin role assignment)
--   3. public.demo_usage        (Per-user, per-project 5-message quota tracker)
--   4. public.demo_messages     (Conversation memory for AI Demo sessions)
--   5. Security Helper Functions & Row Level Security (RLS)
-- ==============================================================================

-- Create private schema for security-definer helpers (never exposed via PostgREST)
CREATE SCHEMA IF NOT EXISTS private;

-- ------------------------------------------------------------------------------
-- 1. PROFILES TABLE (Linked to auth.users)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT UNIQUE NOT NULL,
    full_name TEXT,
    avatar_url TEXT,
    role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
    is_blocked BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS profiles_email_idx ON public.profiles (email);
CREATE INDEX IF NOT EXISTS profiles_role_idx ON public.profiles (role);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Helper function to safely verify admin status without RLS recursion
CREATE OR REPLACE FUNCTION private.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = ''
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.profiles
        WHERE id = (SELECT auth.uid())
          AND role = 'admin'
          AND is_blocked = false
    );
$$;

REVOKE ALL ON SCHEMA private FROM PUBLIC, anon;
GRANT USAGE ON SCHEMA private TO authenticated, service_role;
REVOKE ALL ON FUNCTION private.is_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION private.is_admin() TO authenticated, service_role;

-- RLS Policies for profiles
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
CREATE POLICY "Users can view own profile"
    ON public.profiles
    FOR SELECT
    TO authenticated
    USING ((SELECT auth.uid()) = id OR (SELECT private.is_admin()));

DROP POLICY IF EXISTS "Users can update own safe profile fields" ON public.profiles;
CREATE POLICY "Users can update own safe profile fields"
    ON public.profiles
    FOR UPDATE
    TO authenticated
    USING ((SELECT auth.uid()) = id)
    WITH CHECK (
        (SELECT auth.uid()) = id
        -- Prevent privilege escalation: users cannot alter their own role or block flag
        AND role = (SELECT p.role FROM public.profiles p WHERE p.id = (SELECT auth.uid()))
        AND is_blocked = (SELECT p.is_blocked FROM public.profiles p WHERE p.id = (SELECT auth.uid()))
    );

-- ------------------------------------------------------------------------------
-- 2. DEMO USAGE TABLE (Tracks 5-SMS Free Limit per User & Project)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.demo_usage (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    project_id TEXT NOT NULL DEFAULT 'doctor-ai-chatbot',
    messages_used INTEGER NOT NULL DEFAULT 0 CHECK (messages_used >= 0),
    max_messages INTEGER NOT NULL DEFAULT 5 CHECK (max_messages >= 0),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
    UNIQUE (user_id, project_id)
);

CREATE INDEX IF NOT EXISTS demo_usage_user_project_idx
    ON public.demo_usage (user_id, project_id);

ALTER TABLE public.demo_usage ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can read own demo usage" ON public.demo_usage;
CREATE POLICY "Users can read own demo usage"
    ON public.demo_usage
    FOR SELECT
    TO authenticated
    USING ((SELECT auth.uid()) = user_id OR (SELECT private.is_admin()));

-- Note: No INSERT/UPDATE/DELETE policies for anon/authenticated on demo_usage.
-- All increments are strictly executed server-side via service_role RPCs.

-- ------------------------------------------------------------------------------
-- 3. DEMO MESSAGES TABLE (Chat History / 10-Turn Memory)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.demo_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    project_id TEXT NOT NULL DEFAULT 'doctor-ai-chatbot',
    role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
    content TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS demo_messages_user_project_created_idx
    ON public.demo_messages (user_id, project_id, created_at DESC);

ALTER TABLE public.demo_messages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can read own demo messages" ON public.demo_messages;
CREATE POLICY "Users can read own demo messages"
    ON public.demo_messages
    FOR SELECT
    TO authenticated
    USING ((SELECT auth.uid()) = user_id OR (SELECT private.is_admin()));

-- ------------------------------------------------------------------------------
-- 4. CONTACT INQUIRIES TABLE (Portfolio Contact Form)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.contact_inquiries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    subject TEXT DEFAULT 'General Inquiry',
    message TEXT NOT NULL,
    status TEXT DEFAULT 'unread' CHECK (status IN ('unread', 'in_progress', 'resolved', 'archived'))
);

ALTER TABLE public.contact_inquiries ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public insert to contact_inquiries" ON public.contact_inquiries;
CREATE POLICY "Allow public insert to contact_inquiries"
    ON public.contact_inquiries
    FOR INSERT
    TO anon, authenticated
    WITH CHECK (true);

DROP POLICY IF EXISTS "Allow authenticated read contact_inquiries" ON public.contact_inquiries;
DROP POLICY IF EXISTS "Only admins can read contact_inquiries" ON public.contact_inquiries;
CREATE POLICY "Only admins can read contact_inquiries"
    ON public.contact_inquiries
    FOR SELECT
    TO authenticated
    USING ((SELECT private.is_admin()));

DROP POLICY IF EXISTS "Only admins can update contact_inquiries" ON public.contact_inquiries;
CREATE POLICY "Only admins can update contact_inquiries"
    ON public.contact_inquiries
    FOR UPDATE
    TO authenticated
    USING ((SELECT private.is_admin()))
    WITH CHECK ((SELECT private.is_admin()));

-- ------------------------------------------------------------------------------
-- 5. AUTO-PROVISION PROFILE & ADMIN ROLE ON USER SIGNUP
-- ------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    assigned_role TEXT := 'user';
    derived_name TEXT;
    derived_avatar TEXT;
BEGIN
    IF LOWER(COALESCE(NEW.email, '')) = 'nexora1226@gmail.com' THEN
        assigned_role := 'admin';
    END IF;

    derived_name := COALESCE(
        NEW.raw_user_meta_data ->> 'full_name',
        NEW.raw_user_meta_data ->> 'name',
        split_part(COALESCE(NEW.email, 'User'), '@', 1)
    );

    derived_avatar := COALESCE(
        NEW.raw_user_meta_data ->> 'avatar_url',
        NEW.raw_user_meta_data ->> 'picture'
    );

    INSERT INTO public.profiles (id, email, full_name, avatar_url, role)
    VALUES (NEW.id, COALESCE(NEW.email, ''), derived_name, derived_avatar, assigned_role)
    ON CONFLICT (id) DO UPDATE SET
        email = EXCLUDED.email,
        full_name = COALESCE(NULLIF(EXCLUDED.full_name, ''), public.profiles.full_name),
        avatar_url = COALESCE(EXCLUDED.avatar_url, public.profiles.avatar_url),
        updated_at = timezone('utc', now());

    INSERT INTO public.demo_usage (user_id, project_id, messages_used, max_messages)
    VALUES (NEW.id, 'doctor-ai-chatbot', 0, 5)
    ON CONFLICT (user_id, project_id) DO NOTHING;

    RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_new_user();

-- ------------------------------------------------------------------------------
-- 6. SERVER-ONLY ATOMIC QUOTA CONSUME & REFUND RPCS
-- ------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.consume_demo_credit(
    p_user_id UUID,
    p_project_id TEXT DEFAULT 'doctor-ai-chatbot'
)
RETURNS TABLE (
    allowed BOOLEAN,
    messages_used INTEGER,
    max_messages INTEGER,
    is_admin BOOLEAN
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_role TEXT;
    v_blocked BOOLEAN;
    v_used INTEGER;
    v_max INTEGER;
    v_default_max INTEGER;
BEGIN
    SELECT role, is_blocked INTO v_role, v_blocked
    FROM public.profiles
    WHERE id = p_user_id;

    IF NOT FOUND OR v_blocked THEN
        RETURN QUERY SELECT false, 0, 0, false;
        RETURN;
    END IF;

    v_default_max := CASE WHEN p_project_id IN ('facebook-sales-agent', 'whatsapp-business-engine') THEN 20 ELSE 5 END;

    INSERT INTO public.demo_usage (user_id, project_id, messages_used, max_messages)
    VALUES (p_user_id, p_project_id, 0, v_default_max)
    ON CONFLICT (user_id, project_id) DO NOTHING;

    -- Admins bypass quota restriction while still logging usage count
    IF v_role = 'admin' THEN
        UPDATE public.demo_usage
        SET messages_used = public.demo_usage.messages_used + 1,
            updated_at = timezone('utc', now())
        WHERE user_id = p_user_id AND project_id = p_project_id
        RETURNING public.demo_usage.messages_used, public.demo_usage.max_messages
        INTO v_used, v_max;

        RETURN QUERY SELECT true, v_used, v_max, true;
        RETURN;
    END IF;

    -- Atomic conditional increment for standard users
    UPDATE public.demo_usage
    SET messages_used = public.demo_usage.messages_used + 1,
        updated_at = timezone('utc', now())
    WHERE user_id = p_user_id
      AND project_id = p_project_id
      AND public.demo_usage.messages_used < public.demo_usage.max_messages
    RETURNING public.demo_usage.messages_used, public.demo_usage.max_messages
    INTO v_used, v_max;

    IF FOUND THEN
        RETURN QUERY SELECT true, v_used, v_max, false;
    ELSE
        SELECT public.demo_usage.messages_used, public.demo_usage.max_messages
        INTO v_used, v_max
        FROM public.demo_usage
        WHERE user_id = p_user_id AND project_id = p_project_id;

        RETURN QUERY SELECT false, COALESCE(v_used, v_default_max), COALESCE(v_max, v_default_max), false;
    END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.refund_demo_credit(
    p_user_id UUID,
    p_project_id TEXT DEFAULT 'doctor-ai-chatbot'
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    UPDATE public.demo_usage
    SET messages_used = GREATEST(messages_used - 1, 0),
        updated_at = timezone('utc', now())
    WHERE user_id = p_user_id AND project_id = p_project_id;
END;
$$;

-- Restrict RPC execution strictly to backend service_role
REVOKE ALL ON FUNCTION public.consume_demo_credit(UUID, TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.consume_demo_credit(UUID, TEXT) TO service_role;

REVOKE ALL ON FUNCTION public.refund_demo_credit(UUID, TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.refund_demo_credit(UUID, TEXT) TO service_role;

-- Explicit table grants for Data API exposure (all row access controlled by RLS)
GRANT SELECT, UPDATE ON public.profiles TO authenticated;
GRANT SELECT ON public.demo_usage TO authenticated;
GRANT SELECT ON public.demo_messages TO authenticated;
GRANT INSERT ON public.contact_inquiries TO anon, authenticated;
GRANT SELECT, UPDATE ON public.contact_inquiries TO authenticated;

-- ------------------------------------------------------------------------------
-- 7. SITE TELEMETRY TABLE (Performance, Latency & User Interaction Analytics)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.site_telemetry (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
    event_type TEXT NOT NULL CHECK (event_type IN ('page_view', 'project_open', 'demo_query', 'contact_submit', 'api_health')),
    target TEXT,
    latency_ms INTEGER CHECK (latency_ms IS NULL OR latency_ms >= 0),
    status_code INTEGER,
    session_id TEXT,
    meta JSONB NOT NULL DEFAULT '{}'::jsonb
);

CREATE INDEX IF NOT EXISTS site_telemetry_created_at_idx
    ON public.site_telemetry (created_at DESC);

CREATE INDEX IF NOT EXISTS site_telemetry_event_type_created_at_idx
    ON public.site_telemetry (event_type, created_at DESC);

ALTER TABLE public.site_telemetry ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public insert to site_telemetry" ON public.site_telemetry;
CREATE POLICY "Allow public insert to site_telemetry"
    ON public.site_telemetry
    FOR INSERT
    TO anon, authenticated
    WITH CHECK (true);

DROP POLICY IF EXISTS "Only admins can read site_telemetry" ON public.site_telemetry;
CREATE POLICY "Only admins can read site_telemetry"
    ON public.site_telemetry
    FOR SELECT
    TO authenticated
    USING ((SELECT private.is_admin()));

GRANT INSERT ON public.site_telemetry TO anon, authenticated;
GRANT SELECT ON public.site_telemetry TO authenticated;

-- ------------------------------------------------------------------------------
-- 8. PUBLIC SCHEMA & SERVICE_ROLE GRANTS + DEFAULT PRIVILEGES
-- ------------------------------------------------------------------------------
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO service_role;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO service_role, authenticated;

-- Re-assert strict service_role-only execution on server-only quota/trigger functions
REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.consume_demo_credit(UUID, TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.consume_demo_credit(UUID, TEXT) TO service_role;
REVOKE ALL ON FUNCTION public.refund_demo_credit(UUID, TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.refund_demo_credit(UUID, TEXT) TO service_role;

ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT EXECUTE ON FUNCTIONS TO service_role, authenticated;

-- ------------------------------------------------------------------------------
-- 9. SITE SETTINGS (ADMIN-CONTROLLED PORTFOLIO LAYOUT / THEME)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.site_settings (
    key TEXT PRIMARY KEY,
    value JSONB NOT NULL DEFAULT '{}'::jsonb,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
    updated_by UUID REFERENCES auth.users(id) ON DELETE SET NULL
);

ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public read site_settings" ON public.site_settings;
CREATE POLICY "Allow public read site_settings"
    ON public.site_settings
    FOR SELECT
    TO anon, authenticated
    USING (true);

DROP POLICY IF EXISTS "Only admins can write site_settings" ON public.site_settings;
CREATE POLICY "Only admins can write site_settings"
    ON public.site_settings
    FOR ALL
    TO authenticated
    USING ((SELECT private.is_admin()))
    WITH CHECK ((SELECT private.is_admin()));

GRANT SELECT ON public.site_settings TO anon, authenticated;
GRANT ALL ON public.site_settings TO service_role;

INSERT INTO public.site_settings (key, value)
VALUES ('portfolio_layout', '"present"'::jsonb)
ON CONFLICT (key) DO NOTHING;

-- ------------------------------------------------------------------------------
-- 10. LEAD GENERATION PRIVATE SPREADSHEETS, PER-USER TABS & PERSISTENT HISTORY
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.lead_gen_spreadsheets (
    id TEXT PRIMARY KEY,
    part_number INTEGER NOT NULL UNIQUE,
    title TEXT NOT NULL,
    tab_count INTEGER NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

ALTER TABLE public.lead_gen_spreadsheets ENABLE ROW LEVEL SECURITY;
-- Strictly server-only (service_role); no anon/authenticated policies.
GRANT ALL ON public.lead_gen_spreadsheets TO service_role;

INSERT INTO public.lead_gen_spreadsheets (id, part_number, title, tab_count, is_active)
VALUES ('1rriOxY2D5MfijM6i1ZIYu-bQM6X3y1QeEVNScU417XA', 1, 'AI Portfolio Leads - Part 1', 0, true)
ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS public.lead_gen_user_sheets (
    user_id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
    spreadsheet_id TEXT NOT NULL REFERENCES public.lead_gen_spreadsheets(id),
    sheet_tab TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

ALTER TABLE public.lead_gen_user_sheets ENABLE ROW LEVEL SECURITY;
-- Strictly server-only (service_role); no anon/authenticated policies.
GRANT ALL ON public.lead_gen_user_sheets TO service_role;

CREATE TABLE IF NOT EXISTS public.lead_gen_leads (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    place_id TEXT NOT NULL,
    title TEXT NOT NULL DEFAULT '',
    category_name TEXT NOT NULL DEFAULT '',
    price TEXT NOT NULL DEFAULT '',
    rating TEXT NOT NULL DEFAULT '',
    reviews_count INTEGER NOT NULL DEFAULT 0,
    phone TEXT NOT NULL DEFAULT '',
    website TEXT NOT NULL DEFAULT '',
    emails TEXT NOT NULL DEFAULT '',
    address TEXT NOT NULL DEFAULT '',
    city TEXT NOT NULL DEFAULT '',
    postal_code TEXT NOT NULL DEFAULT '',
    country_code TEXT NOT NULL DEFAULT '',
    google_maps_url TEXT NOT NULL DEFAULT '',
    lead_quality_score TEXT NOT NULL DEFAULT '',
    search_keyword TEXT NOT NULL DEFAULT '',
    search_location TEXT NOT NULL DEFAULT '',
    scraped_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
    UNIQUE (user_id, place_id)
);

CREATE INDEX IF NOT EXISTS lead_gen_leads_user_scraped_idx
    ON public.lead_gen_leads (user_id, scraped_at DESC);

ALTER TABLE public.lead_gen_leads ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can read own lead_gen_leads" ON public.lead_gen_leads;
CREATE POLICY "Users can read own lead_gen_leads"
    ON public.lead_gen_leads
    FOR SELECT
    TO authenticated
    USING ((SELECT auth.uid()) = user_id OR (SELECT private.is_admin()));

GRANT SELECT ON public.lead_gen_leads TO authenticated;
GRANT ALL ON public.lead_gen_leads TO service_role;
