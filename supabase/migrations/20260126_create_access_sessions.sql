-- Create access_sessions table for tracking doctor/hospital access sessions
CREATE TABLE IF NOT EXISTS access_sessions (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  patient_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  doctor_id UUID NOT NULL,
  doctor_name TEXT NOT NULL,
  hospital_name TEXT,
  specialization TEXT,
  access_request_id UUID REFERENCES access_requests(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'active', -- active, expired, cancelled
  session_start TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  session_end TIMESTAMP WITH TIME ZONE NOT NULL,
  duration_minutes INTEGER NOT NULL DEFAULT 30,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Create indexes for faster queries
CREATE INDEX idx_access_sessions_patient_id ON access_sessions(patient_id);
CREATE INDEX idx_access_sessions_doctor_id ON access_sessions(doctor_id);
CREATE INDEX idx_access_sessions_status ON access_sessions(status);
CREATE INDEX idx_access_sessions_session_end ON access_sessions(session_end);

-- RLS Policies for access_sessions
ALTER TABLE access_sessions ENABLE ROW LEVEL SECURITY;

-- Patients can view their own access sessions
CREATE POLICY "Patients can view their own access sessions"
  ON access_sessions
  FOR SELECT
  USING (auth.uid() = patient_id);

-- Doctors can view their own active sessions
CREATE POLICY "Doctors can view their own access sessions"
  ON access_sessions
  FOR SELECT
  USING (auth.uid() = doctor_id AND status = 'active' AND NOW() < session_end);

-- Patients can update their own sessions (to cancel/stop)
CREATE POLICY "Patients can update their own access sessions"
  ON access_sessions
  FOR UPDATE
  USING (auth.uid() = patient_id)
  WITH CHECK (auth.uid() = patient_id);

-- Patients can create access sessions from approved requests
CREATE POLICY "Patients can create access sessions"
  ON access_sessions
  FOR INSERT
  WITH CHECK (auth.uid() = patient_id);

-- Add access_session_id to access_requests table if not exists
ALTER TABLE access_requests ADD COLUMN IF NOT EXISTS access_session_id UUID REFERENCES access_sessions(id) ON DELETE SET NULL;
ALTER TABLE access_requests ADD COLUMN IF NOT EXISTS is_accepted BOOLEAN DEFAULT FALSE;
ALTER TABLE access_requests ADD COLUMN IF NOT EXISTS accepted_at TIMESTAMP WITH TIME ZONE;
ALTER TABLE access_requests ADD COLUMN IF NOT EXISTS denial_reason TEXT;

-- Create index for access_session_id
CREATE INDEX IF NOT EXISTS idx_access_requests_session_id ON access_requests(access_session_id);
