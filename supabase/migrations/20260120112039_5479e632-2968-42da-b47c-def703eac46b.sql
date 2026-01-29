-- Fix search_path for generate_health_id function
CREATE OR REPLACE FUNCTION public.generate_health_id()
RETURNS TEXT
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  new_id TEXT;
  year_part TEXT;
  random_part TEXT;
BEGIN
  year_part := TO_CHAR(NOW(), 'YYYY');
  random_part := LPAD(FLOOR(RANDOM() * 1000000)::TEXT, 6, '0');
  new_id := 'HID-' || year_part || '-' || random_part;
  RETURN new_id;
END;
$$;