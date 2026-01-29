-- Drop the overly permissive public access policy on emergency_data table
-- The QR code implementation embeds patient data directly in the QR code JSON,
-- so there's no need for public database access. The existing patient-only policy
-- "Patients can manage their emergency data" is sufficient.
DROP POLICY IF EXISTS "Emergency data is publicly readable" ON public.emergency_data;