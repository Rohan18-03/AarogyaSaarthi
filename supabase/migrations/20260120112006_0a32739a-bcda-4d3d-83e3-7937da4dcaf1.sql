-- Create role enum for the application
CREATE TYPE public.app_role AS ENUM ('patient', 'doctor', 'pharmacy', 'admin');

-- Create user_roles table (CRITICAL: roles stored separately for security)
CREATE TABLE public.user_roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    role app_role NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    UNIQUE (user_id, role)
);

-- Enable RLS on user_roles
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Create profiles table for user data
CREATE TABLE public.profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
    email TEXT NOT NULL,
    name TEXT NOT NULL,
    phone TEXT,
    health_id TEXT UNIQUE,
    -- Doctor-specific fields
    specialization TEXT,
    license_number TEXT,
    hospital_name TEXT,
    -- Pharmacy-specific fields
    pharmacy_name TEXT,
    address TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Create health_records table
CREATE TABLE public.health_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    patient_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    type TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    date DATE NOT NULL,
    doctor_name TEXT,
    data JSONB DEFAULT '{}',
    is_public BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on health_records
ALTER TABLE public.health_records ENABLE ROW LEVEL SECURITY;

-- Create access_requests table for doctor access to patient records
CREATE TABLE public.access_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    doctor_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    patient_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'expired')),
    reason TEXT,
    expires_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on access_requests
ALTER TABLE public.access_requests ENABLE ROW LEVEL SECURITY;

-- Create emergency_data table for QR code data
CREATE TABLE public.emergency_data (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    patient_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
    blood_group TEXT,
    allergies TEXT[],
    chronic_conditions TEXT[],
    emergency_contact TEXT,
    emergency_phone TEXT,
    critical_notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on emergency_data
ALTER TABLE public.emergency_data ENABLE ROW LEVEL SECURITY;

-- =====================
-- SECURITY DEFINER FUNCTIONS
-- =====================

-- Function to check if user has a specific role (prevents recursive RLS)
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$$;

-- Function to get user's role
CREATE OR REPLACE FUNCTION public.get_user_role(_user_id UUID)
RETURNS app_role
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role
  FROM public.user_roles
  WHERE user_id = _user_id
  LIMIT 1
$$;

-- Function to generate health ID for patients
CREATE OR REPLACE FUNCTION public.generate_health_id()
RETURNS TEXT
LANGUAGE plpgsql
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

-- =====================
-- RLS POLICIES
-- =====================

-- user_roles policies
CREATE POLICY "Users can view their own roles"
    ON public.user_roles
    FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own role on signup"
    ON public.user_roles
    FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can view all roles"
    ON public.user_roles
    FOR SELECT
    USING (public.has_role(auth.uid(), 'admin'));

-- profiles policies
CREATE POLICY "Users can view their own profile"
    ON public.profiles
    FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own profile"
    ON public.profiles
    FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own profile"
    ON public.profiles
    FOR UPDATE
    USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all profiles"
    ON public.profiles
    FOR SELECT
    USING (public.has_role(auth.uid(), 'admin'));

-- health_records policies
CREATE POLICY "Patients can view their own records"
    ON public.health_records
    FOR SELECT
    USING (auth.uid() = patient_id);

CREATE POLICY "Patients can insert their own records"
    ON public.health_records
    FOR INSERT
    WITH CHECK (auth.uid() = patient_id);

CREATE POLICY "Patients can update their own records"
    ON public.health_records
    FOR UPDATE
    USING (auth.uid() = patient_id);

CREATE POLICY "Patients can delete their own records"
    ON public.health_records
    FOR DELETE
    USING (auth.uid() = patient_id);

CREATE POLICY "Doctors can view public records or approved access"
    ON public.health_records
    FOR SELECT
    USING (
        (is_public = TRUE AND public.has_role(auth.uid(), 'doctor'))
        OR
        (public.has_role(auth.uid(), 'doctor') AND EXISTS (
            SELECT 1 FROM public.access_requests
            WHERE doctor_id = auth.uid()
            AND patient_id = health_records.patient_id
            AND status = 'approved'
            AND (expires_at IS NULL OR expires_at > NOW())
        ))
    );

-- access_requests policies
CREATE POLICY "Doctors can create access requests"
    ON public.access_requests
    FOR INSERT
    WITH CHECK (
        auth.uid() = doctor_id 
        AND public.has_role(auth.uid(), 'doctor')
    );

CREATE POLICY "Doctors can view their own requests"
    ON public.access_requests
    FOR SELECT
    USING (auth.uid() = doctor_id);

CREATE POLICY "Patients can view requests for their data"
    ON public.access_requests
    FOR SELECT
    USING (auth.uid() = patient_id);

CREATE POLICY "Patients can update requests for their data"
    ON public.access_requests
    FOR UPDATE
    USING (auth.uid() = patient_id);

-- emergency_data policies
CREATE POLICY "Patients can manage their emergency data"
    ON public.emergency_data
    FOR ALL
    USING (auth.uid() = patient_id);

-- Emergency data is publicly readable (for QR code scanning)
CREATE POLICY "Emergency data is publicly readable"
    ON public.emergency_data
    FOR SELECT
    USING (TRUE);

-- =====================
-- TRIGGERS
-- =====================

-- Function to update timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Triggers for updated_at
CREATE TRIGGER update_profiles_updated_at
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_health_records_updated_at
    BEFORE UPDATE ON public.health_records
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_access_requests_updated_at
    BEFORE UPDATE ON public.access_requests
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_emergency_data_updated_at
    BEFORE UPDATE ON public.emergency_data
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();