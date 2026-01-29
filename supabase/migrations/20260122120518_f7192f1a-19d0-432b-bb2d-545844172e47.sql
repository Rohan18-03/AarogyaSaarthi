-- Doctor access session audit log (doctor portal only)
CREATE TABLE IF NOT EXISTS public.doctor_access_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  doctor_id uuid NOT NULL,
  patient_id uuid NOT NULL,
  health_id text,
  event_type text NOT NULL CHECK (event_type IN ('request_sent','session_started','session_ended','session_expired')),
  access_request_id uuid,
  details jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_doctor_access_events_doctor_created
  ON public.doctor_access_events (doctor_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_doctor_access_events_patient_created
  ON public.doctor_access_events (patient_id, created_at DESC);

ALTER TABLE public.doctor_access_events ENABLE ROW LEVEL SECURITY;

-- Doctors can insert their own events
CREATE POLICY "Doctors can insert their own access events"
ON public.doctor_access_events
FOR INSERT
WITH CHECK (auth.uid() = doctor_id);

-- Doctors can view their own events
CREATE POLICY "Doctors can view their own access events"
ON public.doctor_access_events
FOR SELECT
USING (auth.uid() = doctor_id);

-- Patients can view events about themselves (optional transparency)
CREATE POLICY "Patients can view access events about themselves"
ON public.doctor_access_events
FOR SELECT
USING (auth.uid() = patient_id);
