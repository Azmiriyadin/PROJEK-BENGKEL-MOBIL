-- =================================================================
-- AutoAssist Pro - Supabase Schema
--
-- Instructions:
-- 1. Go to your Supabase Project Dashboard.
-- 2. Go to the "SQL Editor".
-- 3. Click "+ New query".
-- 4. Paste the ENTIRE content of this file.
-- 5. Click "RUN".
--
-- This will create all the necessary tables for the application.
--
-- IMPORTANT FOR LOGIN:
-- To allow users to log in immediately after creation without email
-- confirmation, you MUST disable "Confirm email" in Supabase settings.
-- Go to: Authentication > Providers > Email. Then turn OFF "Confirm email".
-- This change makes development much easier.
-- =================================================================

-- 1. Customers Table
-- Stores information about your clients.
CREATE TABLE IF NOT EXISTS public.customers (
  id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
  name character varying NOT NULL,
  email character varying NOT NULL,
  phone character varying,
  address text,
  created_at timestamp with time zone DEFAULT now() NOT NULL
);

-- 2. Vehicles Table
-- Stores information about customer vehicles.
CREATE TABLE IF NOT EXISTS public.vehicles (
  id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
  make character varying NOT NULL,
  model character varying NOT NULL,
  year integer NOT NULL,
  vin character varying,
  license_plate character varying NOT NULL,
  customer_id uuid NOT NULL REFERENCES public.customers(id) ON DELETE CASCADE,
  created_at timestamp with time zone DEFAULT now() NOT NULL
);

-- 3. Appointments Table
-- Stores service appointments for vehicles.
CREATE TABLE IF NOT EXISTS public.appointments (
  id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
  customer_id uuid NOT NULL REFERENCES public.customers(id) ON DELETE CASCADE,
  vehicle_id uuid NOT NULL REFERENCES public.vehicles(id) ON DELETE CASCADE,
  service_type character varying NOT NULL,
  scheduled_at timestamp with time zone NOT NULL,
  status character varying DEFAULT 'Scheduled'::character varying NOT NULL,
  notes text,
  created_at timestamp with time zone DEFAULT now() NOT NULL
);

-- 4. Inventory Table
-- Stores spare parts and supplies.
CREATE TABLE IF NOT EXISTS public.inventory (
  id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
  name character varying NOT NULL,
  sku character varying UNIQUE,
  quantity integer DEFAULT 0 NOT NULL,
  price numeric(10, 2) DEFAULT 0.00 NOT NULL,
  supplier character varying,
  low_stock_threshold integer DEFAULT 10 NOT NULL,
  created_at timestamp with time zone DEFAULT now() NOT NULL
);


-- Grant permissions to the authenticated user role
grant select, insert, update, delete on table public.customers to authenticated;
grant select, insert, update, delete on table public.vehicles to authenticated;
grant select, insert, update, delete on table public.appointments to authenticated;
grant select, insert, update, delete on table public.inventory to authenticated;

-- Grant permissions to the service_role for all operations
grant select, insert, update, delete on table public.customers to service_role;
grant select, insert, update, delete on table public.vehicles to service_role;
grant select, insert, update, delete on table public.appointments to service_role;
grant select, insert, update, delete on table public.inventory to service_role;
