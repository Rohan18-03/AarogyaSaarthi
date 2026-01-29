-- Add age and gender columns to emergency_data table
ALTER TABLE public.emergency_data
ADD COLUMN IF NOT EXISTS age INTEGER,
ADD COLUMN IF NOT EXISTS gender TEXT;
