
-- Enable the "plpgsql" language if it's not already enabled
CREATE EXTENSION IF NOT EXISTS plpgsql WITH SCHEMA pg_catalog;

-- Create the 'exec' function
CREATE OR REPLACE FUNCTION public.exec (
  sql TEXT
) RETURNS VOID AS $$
BEGIN
  -- Execute the provided SQL statement
  EXECUTE sql;
END;
$$ LANGUAGE plpgsql VOLATILE SECURITY DEFINER;

-- Grant execution permission to the 'service_role'
-- This ensures that only server-side operations with the service key can run arbitrary SQL
GRANT EXECUTE ON FUNCTION public.exec(TEXT) TO service_role;

-- Revoke execution from other roles to be safe
REVOKE EXECUTE ON FUNCTION public.exec(TEXT) FROM anon, authenticated;
