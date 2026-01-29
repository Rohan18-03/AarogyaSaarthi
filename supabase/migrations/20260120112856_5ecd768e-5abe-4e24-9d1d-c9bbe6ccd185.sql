-- Drop unused SECURITY DEFINER function to reduce security surface
-- This function is not used in any RLS policies or application code
DROP FUNCTION IF EXISTS public.get_user_role(_user_id UUID);