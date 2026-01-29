import { useCallback, useEffect, useRef, useState } from "react";

import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { getDemoPatientBundle, isDemoPatientId } from "@/demo/doctorDemoData";

export interface PatientAccessSession {
  patientId: string;
  patientName: string;
  healthId: string;
  expiresAt: Date;
  remainingMinutes: number;
  remainingSeconds: number;
  isActive: boolean;
}

export interface PatientProfile {
  id: string;
  name: string;
  email: string;
  phone?: string;
  healthId: string;
  bloodGroup?: string;
  allergies?: string[];
  chronicConditions?: string[];
  ongoingMedications?: string[];
  age?: number;
  gender?: string;
}

export interface HealthRecord {
  id: string;
  type: string;
  title: string;
  description?: string;
  date: string;
  doctorName?: string;
  isPublic: boolean;
  data?: Record<string, unknown>;
}

type AccessRequestRow = {
  id: string;
  doctor_id: string;
  patient_id: string;
  status: string;
  expires_at: string | null;
};

async function logAccessEvent(params: {
  doctorId: string;
  patientId: string;
  healthId?: string;
  eventType: "request_sent" | "session_started" | "session_ended" | "session_expired";
  accessRequestId?: string;
  details?: Record<string, unknown>;
}) {
  // Note: backend types may lag immediately after migrations; use untyped call here.
  await (supabase as any).from("doctor_access_events").insert({
    doctor_id: params.doctorId,
    patient_id: params.patientId,
    health_id: params.healthId ?? null,
    event_type: params.eventType,
    access_request_id: params.accessRequestId ?? null,
    details: params.details ?? null,
  });
}

export const usePatientAccessSession = () => {
  const { user } = useAuth();
  const { toast } = useToast();

  const [session, setSession] = useState<PatientAccessSession | null>(null);
  const [patientProfile, setPatientProfile] = useState<PatientProfile | null>(null);
  const [healthRecords, setHealthRecords] = useState<HealthRecord[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const expiryLoggedRef = useRef(false);
  const demoApprovalTimerRef = useRef<number | null>(null);

  // Countdown + auto-expire
  useEffect(() => {
    if (!session?.isActive) return;

    const interval = window.setInterval(async () => {
      const now = new Date();
      const expiresAt = new Date(session.expiresAt);
      const diffMs = expiresAt.getTime() - now.getTime();

      if (diffMs <= 0) {
        setSession((prev) =>
          prev ? { ...prev, isActive: false, remainingMinutes: 0, remainingSeconds: 0 } : null,
        );

        if (!expiryLoggedRef.current && user && session.patientId && !isDemoPatientId(session.healthId)) {
          expiryLoggedRef.current = true;
          await logAccessEvent({
            doctorId: user.id,
            patientId: session.patientId,
            healthId: session.healthId,
            eventType: "session_expired",
          });
        }

        toast({
          title: "Session expired",
          description: "Session expired – request access again.",
          variant: "destructive",
        });

        window.clearInterval(interval);
        return;
      }

      const remainingMinutes = Math.floor(diffMs / 60000);
      const remainingSeconds = Math.floor((diffMs % 60000) / 1000);

      setSession((prev) =>
        prev
          ? {
              ...prev,
              remainingMinutes,
              remainingSeconds,
              isActive: true,
            }
          : null,
      );
    }, 1000);

    return () => window.clearInterval(interval);
  }, [session?.expiresAt, session?.isActive, toast, user, session?.patientId, session?.healthId]);

  // cleanup any demo timers
  useEffect(() => {
    return () => {
      if (demoApprovalTimerRef.current) window.clearTimeout(demoApprovalTimerRef.current);
    };
  }, []);

  const startDemoSession = useCallback(
    (healthId: string) => {
      const { patient, records } = getDemoPatientBundle(healthId);
      const expiresAt = new Date(Date.now() + 30 * 60 * 1000);

      expiryLoggedRef.current = false;
      setSession({
        patientId: patient.id,
        patientName: patient.name,
        healthId: patient.healthId,
        expiresAt,
        remainingMinutes: 30,
        remainingSeconds: 0,
        isActive: true,
      });
      setPatientProfile(patient);
      setHealthRecords(records);

      toast({
        title: "Patient approved access",
        description: "30-minute access session started.",
      });
    },
    [toast],
  );

  const loadPatientData = useCallback(async (patientId: string) => {
    setIsLoading(true);
    try {
      const [{ data: profileData }, { data: emergencyData }, { data: recordsData }] = await Promise.all([
        supabase.from("profiles").select("*").eq("user_id", patientId).maybeSingle(),
        supabase.from("emergency_data").select("*").eq("patient_id", patientId).maybeSingle(),
        supabase
          .from("health_records")
          .select("*")
          .eq("patient_id", patientId)
          .eq("is_public", true)
          .order("date", { ascending: false }),
      ]);

      if (profileData) {
        setPatientProfile({
          id: patientId,
          name: profileData.name,
          email: profileData.email,
          phone: profileData.phone ?? undefined,
          healthId: profileData.health_id ?? "",
          bloodGroup: emergencyData?.blood_group ?? undefined,
          allergies: emergencyData?.allergies ?? undefined,
          chronicConditions: emergencyData?.chronic_conditions ?? undefined,
          ongoingMedications: undefined, // derived (if stored) later; keep empty for now
        });
      }

      if (recordsData) {
        setHealthRecords(
          recordsData.map((record) => ({
            id: record.id,
            type: record.type,
            title: record.title,
            description: record.description ?? undefined,
            date: new Date(record.date).toISOString(),
            doctorName: record.doctor_name ?? undefined,
            isPublic: !!record.is_public,
            data: (record.data as Record<string, unknown>) ?? undefined,
          })),
        );
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  const startSession = useCallback(
    async (params: {
      patientId: string;
      patientName: string;
      healthId: string;
      expiresAt: Date;
      accessRequestId?: string;
    }) => {
      const now = new Date();
      const diffMs = params.expiresAt.getTime() - now.getTime();
      const remainingMinutes = Math.floor(diffMs / 60000);
      const remainingSeconds = Math.floor((diffMs % 60000) / 1000);

      expiryLoggedRef.current = false;
      setSession({
        patientId: params.patientId,
        patientName: params.patientName,
        healthId: params.healthId,
        expiresAt: params.expiresAt,
        remainingMinutes,
        remainingSeconds,
        isActive: true,
      });

      await loadPatientData(params.patientId);

      if (user) {
        await logAccessEvent({
          doctorId: user.id,
          patientId: params.patientId,
          healthId: params.healthId,
          accessRequestId: params.accessRequestId,
          eventType: "session_started",
        });
      }

      toast({
        title: "Access granted",
        description: "30-minute access session started.",
      });
    },
    [loadPatientData, toast, user],
  );

  const requestAccess = useCallback(
    async (healthId: string): Promise<boolean> => {
      if (!user) {
        setError("You must be logged in to request access");
        return false;
      }

      // Demo-safe path: accept predefined demo IDs and auto-approve after ~2s.
      if (isDemoPatientId(healthId)) {
        setIsLoading(true);
        setError(null);

        toast({
          title: "Access request sent successfully",
          description: "Auto-approving demo request…",
        });

        if (demoApprovalTimerRef.current) window.clearTimeout(demoApprovalTimerRef.current);
        demoApprovalTimerRef.current = window.setTimeout(() => {
          startDemoSession(healthId);
          setIsLoading(false);
        }, 2200);

        return true;
      }

      setIsLoading(true);
      setError(null);

      try {
        const { data: patientData, error: patientError } = await supabase
          .from("profiles")
          .select("user_id, name, health_id")
          .eq("health_id", healthId)
          .maybeSingle();

        if (patientError || !patientData) {
          setError("Patient not found with this Health ID");
          return false;
        }

        const { data: existing } = await supabase
          .from("access_requests")
          .select("*")
          .eq("doctor_id", user.id)
          .eq("patient_id", patientData.user_id)
          .in("status", ["pending", "approved"])
          .maybeSingle();

        if (existing?.status === "approved" && existing.expires_at) {
          const expiresAt = new Date(existing.expires_at);
          if (expiresAt > new Date()) {
            await startSession({
              patientId: patientData.user_id,
              patientName: patientData.name,
              healthId,
              expiresAt,
              accessRequestId: existing.id,
            });
            return true;
          }
        }

        if (existing?.status === "pending") {
          toast({
            title: "Waiting for approval",
            description: "You already have a pending access request for this patient.",
          });
          // Still return true so the UI can show the waiting state.
          return true;
        }

        const { data: inserted, error: insertError } = await supabase
          .from("access_requests")
          .insert({
            doctor_id: user.id,
            patient_id: patientData.user_id,
            reason: "Clinical consultation",
            status: "pending",
          })
          .select("id")
          .maybeSingle();

        if (insertError) {
          setError("Failed to create access request");
          return false;
        }

        await logAccessEvent({
          doctorId: user.id,
          patientId: patientData.user_id,
          healthId,
          eventType: "request_sent",
          accessRequestId: inserted?.id,
        });

        toast({
          title: "Access request sent",
          description: "Waiting for patient approval.",
        });

        return true;
      } catch {
        setError("An unexpected error occurred");
        return false;
      } finally {
        setIsLoading(false);
      }
    },
    [startSession, toast, user],
  );

  const checkApprovedAccess = useCallback(
    async (healthId: string): Promise<boolean> => {
      if (!user) return false;

      if (isDemoPatientId(healthId)) {
        return !!session?.isActive;
      }

      try {
        const { data: patientData } = await supabase
          .from("profiles")
          .select("user_id, name")
          .eq("health_id", healthId)
          .maybeSingle();

        if (!patientData) return false;

        const { data: accessRequest } = await supabase
          .from("access_requests")
          .select("*")
          .eq("doctor_id", user.id)
          .eq("patient_id", patientData.user_id)
          .eq("status", "approved")
          .gt("expires_at", new Date().toISOString())
          .maybeSingle<AccessRequestRow>();

        if (accessRequest?.expires_at) {
          await startSession({
            patientId: patientData.user_id,
            patientName: patientData.name,
            healthId,
            expiresAt: new Date(accessRequest.expires_at),
            accessRequestId: accessRequest.id,
          });
          return true;
        }

        return false;
      } catch {
        return false;
      }
    },
    [session?.isActive, startSession, user],
  );

  const endSession = useCallback(() => {
    if (demoApprovalTimerRef.current) {
      window.clearTimeout(demoApprovalTimerRef.current);
      demoApprovalTimerRef.current = null;
    }
    if (user && session?.patientId && session?.healthId && !isDemoPatientId(session.healthId)) {
      void logAccessEvent({
        doctorId: user.id,
        patientId: session.patientId,
        healthId: session.healthId,
        eventType: "session_ended",
      });
    }
    setSession(null);
    setPatientProfile(null);
    setHealthRecords([]);
  }, [session?.healthId, session?.patientId, user]);

  return {
    session,
    patientProfile,
    healthRecords,
    isLoading,
    error,
    requestAccess,
    checkApprovedAccess,
    endSession,
  };
};
