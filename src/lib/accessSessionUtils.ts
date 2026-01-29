// Utility functions for checking patient access sessions

export interface AccessSession {
  id: string;
  patient_id: string;
  doctor_id: string;
  status: 'active' | 'expired' | 'cancelled';
  session_start: string;
  session_end: string;
  duration_minutes: number;
}

/**
 * Check if a doctor has an active session to access a patient's records
 * @param session - The access session object
 * @returns true if session is active and not expired, false otherwise
 */
export const isSessionActive = (session: AccessSession | null | undefined): boolean => {
  if (!session) return false;
  if (session.status !== 'active') return false;
  
  const now = new Date();
  const sessionEnd = new Date(session.session_end);
  
  return now < sessionEnd;
};

/**
 * Get remaining time in seconds for an active session
 * @param session - The access session object
 * @returns remaining seconds, or 0 if session is expired
 */
export const getSessionRemainingSeconds = (session: AccessSession | null | undefined): number => {
  if (!isSessionActive(session)) return 0;
  
  const now = new Date();
  const sessionEnd = new Date(session!.session_end);
  
  return Math.max(0, Math.floor((sessionEnd.getTime() - now.getTime()) / 1000));
};

/**
 * Format seconds to MM:SS format
 */
export const formatSessionTime = (seconds: number): string => {
  const minutes = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
};

/**
 * Check if a record is accessible based on session and visibility
 * - Private records are NEVER accessible
 * - Public records are accessible ONLY if there's an active session
 * @param recordIsPublic - whether the record's is_public flag is true
 * @param hasActiveSession - whether doctor has an active access session
 * @returns true if record is accessible, false otherwise
 */
export const isRecordAccessible = (recordIsPublic: boolean, hasActiveSession: boolean): boolean => {
  // Private records are never accessible to doctors
  if (!recordIsPublic) return false;
  
  // Public records are only accessible with active session
  return hasActiveSession;
};

/**
 * Verify doctor can access patient's records
 * This should be called before fetching/displaying any patient data
 */
export const canDoctorAccessPatient = (
  doctorId: string | undefined,
  patientId: string | undefined,
  session: AccessSession | null | undefined
): boolean => {
  if (!doctorId || !patientId) return false;
  if (session?.doctor_id !== doctorId) return false;
  if (session?.patient_id !== patientId) return false;
  if (!isSessionActive(session)) return false;
  
  return true;
};
