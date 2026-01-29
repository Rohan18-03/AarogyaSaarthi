-- Create medical_stores table
CREATE TABLE IF NOT EXISTS medical_stores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  phone TEXT,
  email TEXT,
  address TEXT NOT NULL,
  country TEXT NOT NULL,
  state TEXT NOT NULL,
  city TEXT NOT NULL,
  area TEXT NOT NULL,
  postal_code TEXT,
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  opening_time TEXT,
  closing_time TEXT,
  is_open_24h BOOLEAN DEFAULT FALSE,
  owner_name TEXT,
  license_number TEXT,
  established_year INTEGER,
  services JSONB DEFAULT '{}',
  medicines_count INTEGER DEFAULT 0,
  rating DECIMAL(3, 2),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Create index for location-based queries
CREATE INDEX idx_medical_stores_location ON medical_stores(country, state, city, area);
CREATE INDEX idx_medical_stores_coordinates ON medical_stores(latitude, longitude);
CREATE INDEX idx_medical_stores_name ON medical_stores(name);

-- Enable RLS
ALTER TABLE medical_stores ENABLE ROW LEVEL SECURITY;

-- Allow all authenticated users to view medical stores
CREATE POLICY "Allow authenticated users to view medical stores" ON medical_stores
  FOR SELECT
  USING (auth.role() = 'authenticated_user');

-- Add some sample data for testing
INSERT INTO medical_stores (name, phone, email, address, country, state, city, area, postal_code, latitude, longitude, opening_time, closing_time, is_open_24h, owner_name, license_number, established_year, services, rating) VALUES
('HealthPlus Pharmacy', '+91-9876543210', 'info@healthplus.com', '123 Medical Street', 'India', 'Karnataka', 'Bangalore', 'Koramangala', '560034', 12.9352, 77.6245, '08:00', '22:00', FALSE, 'Mr. Sharma', 'KA-12345', 2015, '{"home_delivery": true, "prescription_required": false, "insurance": true}'::jsonb, 4.5),
('MediCare Store', '+91-9876543211', 'care@medicare.com', '456 Health Avenue', 'India', 'Karnataka', 'Bangalore', 'Indiranagar', '560038', 12.9716, 77.6412, '09:00', '21:00', FALSE, 'Dr. Patel', 'KA-12346', 2012, '{"home_delivery": true, "prescription_required": true, "insurance": true}'::jsonb, 4.7),
('QuickPharm', '+91-9876543212', 'quick@quicpharm.com', '789 Wellness Road', 'India', 'Karnataka', 'Bangalore', 'Marathahalli', '560037', 12.9689, 77.7499, '07:00', '23:00', FALSE, 'Ms. Kumar', 'KA-12347', 2018, '{"home_delivery": true, "prescription_required": false, "insurance": false}'::jsonb, 4.3),
('24x7 MediHub', '+91-9876543213', 'hub@medihub24.com', '321 Care Lane', 'India', 'Karnataka', 'Bangalore', 'Whitefield', '560066', 12.9698, 77.7499, '00:00', '23:59', TRUE, 'Mr. Singh', 'KA-12348', 2016, '{"home_delivery": true, "prescription_required": false, "insurance": true}'::jsonb, 4.6),
('Apollo Pharmacy', '+91-9876543214', 'apollo@pharmacy.com', '654 Medical Hub', 'India', 'Maharashtra', 'Mumbai', 'Bandra', '400050', 19.0596, 72.8295, '08:00', '22:00', FALSE, 'Mr. Desai', 'MH-12345', 2014, '{"home_delivery": true, "prescription_required": true, "insurance": true}'::jsonb, 4.8);
