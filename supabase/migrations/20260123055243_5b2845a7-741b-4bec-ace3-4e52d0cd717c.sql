-- Enforce Health ID format and uniqueness at the database level

-- 1) Add CHECK constraint for format (allows NULL)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'profiles_health_id_format'
      AND conrelid = 'public.profiles'::regclass
  ) THEN
    ALTER TABLE public.profiles
      ADD CONSTRAINT profiles_health_id_format
      CHECK (
        health_id IS NULL
        OR health_id ~ '^HID-[0-9]{4}-[0-9]{6}$'
      );
  END IF;
END $$;

-- 2) Ensure Health IDs are unique when present
CREATE UNIQUE INDEX IF NOT EXISTS idx_profiles_health_id_unique
  ON public.profiles (health_id)
  WHERE health_id IS NOT NULL;