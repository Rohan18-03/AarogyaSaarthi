-- Seed demo access request for testing the UI flow
-- This creates a pending request from a demo doctor to the logged-in patient

-- First, let's ensure we have demo users (doctor and patient)
-- These UUIDs are hardcoded for development/demo purposes

-- Note: In production, use real user IDs. This is for demo/testing only.
-- The actual doctor_id and patient_id should be replaced with real ones from your auth.users table

-- Example: If you have a patient user with ID 'abc123' and a doctor with ID 'def456'
-- You can insert a demo request like:

INSERT INTO public.access_requests (
  id,
  doctor_id,
  patient_id,
  status,
  reason,
  created_at,
  updated_at
) VALUES (
  gen_random_uuid(),
  '00000000-0000-0000-0000-000000000001'::uuid, -- Replace with actual doctor user_id
  '00000000-0000-0000-0000-000000000002'::uuid, -- Replace with actual patient user_id
  'pending',
  'Need to review your recent lab reports and medical history for consultation',
  now(),
  now()
)
ON CONFLICT DO NOTHING;
