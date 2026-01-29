-- Create medicines table
CREATE TABLE IF NOT EXISTS medicines (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id UUID NOT NULL REFERENCES auth.users(id),
  name TEXT NOT NULL,
  dosage TEXT,
  frequency TEXT NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE,
  reason TEXT,
  prescriber TEXT,
  notes TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Create medicine reminders table
CREATE TABLE IF NOT EXISTS medicine_reminders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  medicine_id UUID NOT NULL REFERENCES medicines(id) ON DELETE CASCADE,
  patient_id UUID NOT NULL REFERENCES auth.users(id),
  reminder_time TIME NOT NULL,
  reminder_days TEXT[] NOT NULL DEFAULT '{"Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"}',
  is_enabled BOOLEAN DEFAULT TRUE,
  last_reminded_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Create indexes
CREATE INDEX idx_medicines_patient_id ON medicines(patient_id);
CREATE INDEX idx_medicines_is_active ON medicines(is_active);
CREATE INDEX idx_medicine_reminders_medicine_id ON medicine_reminders(medicine_id);
CREATE INDEX idx_medicine_reminders_patient_id ON medicine_reminders(patient_id);

-- Enable RLS
ALTER TABLE medicines ENABLE ROW LEVEL SECURITY;
ALTER TABLE medicine_reminders ENABLE ROW LEVEL SECURITY;

-- RLS Policies for medicines
CREATE POLICY "Patients can view their own medicines" ON medicines
  FOR SELECT
  USING (auth.uid() = patient_id);

CREATE POLICY "Patients can insert their own medicines" ON medicines
  FOR INSERT
  WITH CHECK (auth.uid() = patient_id);

CREATE POLICY "Patients can update their own medicines" ON medicines
  FOR UPDATE
  USING (auth.uid() = patient_id);

CREATE POLICY "Patients can delete their own medicines" ON medicines
  FOR DELETE
  USING (auth.uid() = patient_id);

-- RLS Policies for medicine reminders
CREATE POLICY "Patients can view their own medicine reminders" ON medicine_reminders
  FOR SELECT
  USING (auth.uid() = patient_id);

CREATE POLICY "Patients can insert their own medicine reminders" ON medicine_reminders
  FOR INSERT
  WITH CHECK (auth.uid() = patient_id);

CREATE POLICY "Patients can update their own medicine reminders" ON medicine_reminders
  FOR UPDATE
  USING (auth.uid() = patient_id);

CREATE POLICY "Patients can delete their own medicine reminders" ON medicine_reminders
  FOR DELETE
  USING (auth.uid() = patient_id);

-- Insert sample medicines
INSERT INTO medicines (patient_id, name, dosage, frequency, start_date, end_date, reason, prescriber, notes, is_active) VALUES
(auth.uid(), 'Aspirin', '500mg', 'Once daily', NOW()::date, NULL, 'Heart health', 'Dr. Patel', 'Take with food', TRUE),
(auth.uid(), 'Metformin', '1000mg', 'Twice daily', NOW()::date, NULL, 'Diabetes management', 'Dr. Sharma', 'Morning and evening', TRUE),
(auth.uid(), 'Lisinopril', '10mg', 'Once daily', NOW()::date, NULL, 'Blood pressure', 'Dr. Patel', 'Morning dose', TRUE),
(auth.uid(), 'Vitamin D', '2000IU', 'Once daily', NOW()::date, NULL, 'Bone health', 'Dr. Kumar', 'Take with breakfast', TRUE);
