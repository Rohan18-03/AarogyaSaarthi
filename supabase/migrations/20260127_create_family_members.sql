-- Create family_members table for storing patient family member information
CREATE TABLE IF NOT EXISTS public.family_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    patient_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    name TEXT NOT NULL,
    relationship TEXT NOT NULL CHECK (relationship IN ('spouse', 'parent', 'child', 'sibling', 'other')),
    phone TEXT,
    health_id TEXT,
    blood_group TEXT,
    allergies TEXT[],
    chronic_conditions TEXT[],
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create index on patient_id for faster queries
CREATE INDEX IF NOT EXISTS idx_family_members_patient_id ON public.family_members(patient_id);

-- Enable RLS on family_members
ALTER TABLE public.family_members ENABLE ROW LEVEL SECURITY;

-- RLS Policy: Patients can read their own family members
CREATE POLICY "Patients can read their own family members"
ON public.family_members
FOR SELECT
USING (patient_id = auth.uid());

-- RLS Policy: Patients can insert their own family members
CREATE POLICY "Patients can insert their own family members"
ON public.family_members
FOR INSERT
WITH CHECK (patient_id = auth.uid());

-- RLS Policy: Patients can update their own family members
CREATE POLICY "Patients can update their own family members"
ON public.family_members
FOR UPDATE
USING (patient_id = auth.uid())
WITH CHECK (patient_id = auth.uid());

-- RLS Policy: Patients can delete their own family members
CREATE POLICY "Patients can delete their own family members"
ON public.family_members
FOR DELETE
USING (patient_id = auth.uid());
