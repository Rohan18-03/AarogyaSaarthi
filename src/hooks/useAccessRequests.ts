import { useState, useCallback, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

export interface AccessRequest {
  id: string;
  doctor_id: string;
  patient_id: string;
  status: "pending" | "approved" | "rejected" | "expired";
  reason?: string;
  created_at: string;
  is_accepted?: boolean;
  accepted_at?: string;
  access_session_id?: string;
  // Doctor details
  doctorName?: string;
  doctorEmail?: string;
  hospitalName?: string;
  specialization?: string;
}

export interface ActiveAccessSession {
  id: string;
  access_request_id: string;
  doctor_id: string;
  doctor_name: string;
  hospital_name?: string;
  specialization?: string;
  status: "active" | "expired" | "cancelled";
  session_start: string;
  session_end: string;
  duration_minutes: number;
  remaining_minutes: number;
  remaining_seconds: number;
  can_be_cancelled: boolean;
}

// Demo mode flag - set to true to show mock data without Supabase
const DEMO_MODE = true; // Change to true to use demo requests

// Mock demo access request
const DEMO_REQUEST: AccessRequest = {
  id: "demo-request-001",
  doctor_id: "demo-doctor-001",
  patient_id: "demo-patient-001",
  status: "pending",
  reason: "Need to review your recent lab reports and medical history for consultation",
  created_at: new Date(Date.now() - 5 * 60000).toISOString(), // 5 minutes ago
  doctorName: "Dr. Rajesh Kumar",
  doctorEmail: "dr.rajesh@hospital.com",
  specialization: "Cardiologist",
  hospitalName: "City Heart Hospital",
};

export const useAccessRequests = () => {
  const { user } = useAuth();
  const { toast } = useToast();

  const [pendingRequests, setPendingRequests] = useState<AccessRequest[]>([]);
  const [activeSession, setActiveSession] = useState<ActiveAccessSession | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch pending requests for patient
  const fetchPendingRequests = useCallback(async () => {
    if (!user?.id) return;

    setIsLoading(true);
    setError(null);

    try {
      // Demo mode: return mock data
      if (DEMO_MODE) {
        setPendingRequests([DEMO_REQUEST]);
        return;
      }

      const { data: requests, error: err } = await supabase
        .from("access_requests")
        .select(
          `
          id,
          doctor_id,
          patient_id,
          status,
          reason,
          created_at,
          is_accepted,
          accepted_at,
          access_session_id,
          user_roles!access_requests_doctor_id_fkey(
            profiles!user_roles_user_id_fkey(
              name,
              email,
              specialization
            )
          )
        `
        )
        .eq("patient_id", user.id)
        .eq("status", "pending")
        .order("created_at", { ascending: false });

      if (err) throw err;

      const formattedRequests: AccessRequest[] = (requests || []).map((req: any) => ({
        id: req.id,
        doctor_id: req.doctor_id,
        patient_id: req.patient_id,
        status: req.status,
        reason: req.reason,
        created_at: req.created_at,
        is_accepted: req.is_accepted,
        accepted_at: req.accepted_at,
        access_session_id: req.access_session_id,
        doctorName: req.user_roles?.[0]?.profiles?.name,
        doctorEmail: req.user_roles?.[0]?.profiles?.email,
        specialization: req.user_roles?.[0]?.profiles?.specialization,
      }));

      setPendingRequests(formattedRequests);
    } catch (err) {
      console.error("Error fetching pending requests:", err);
      setError("Failed to load requests");
    } finally {
      setIsLoading(false);
    }
  }, [user?.id]);

  // Fetch active access session for patient
  const fetchActiveSession = useCallback(async () => {
    if (!user?.id) return;

    try {
      const { data: sessions, error: err } = await supabase
        .from("access_sessions")
        .select("*")
        .eq("patient_id", user.id)
        .eq("status", "active")
        .gt("session_end", new Date().toISOString())
        .order("session_start", { ascending: false })
        .limit(1);

      if (err) throw err;

      if (sessions && sessions.length > 0) {
        const session = sessions[0];
        const now = new Date();
        const sessionEnd = new Date(session.session_end);
        const diffMs = sessionEnd.getTime() - now.getTime();
        const remainingMinutes = Math.floor(diffMs / 60000);
        const remainingSeconds = Math.floor((diffMs % 60000) / 1000);

        setActiveSession({
          id: session.id,
          access_request_id: session.access_request_id,
          doctor_id: session.doctor_id,
          doctor_name: session.doctor_name,
          hospital_name: session.hospital_name,
          specialization: session.specialization,
          status: session.status,
          session_start: session.session_start,
          session_end: session.session_end,
          duration_minutes: session.duration_minutes,
          remaining_minutes: Math.max(0, remainingMinutes),
          remaining_seconds: Math.max(0, remainingSeconds),
          can_be_cancelled: true,
        });
      } else {
        setActiveSession(null);
      }
    } catch (err) {
      console.error("Error fetching active session:", err);
    }
  }, [user?.id]);

  // Approve access request and create session
  const approveRequest = useCallback(
    async (requestId: string) => {
      if (!user?.id) return;

      setIsLoading(true);
      try {
        const request = pendingRequests.find((r) => r.id === requestId);
        if (!request) throw new Error("Request not found");

        // Demo mode: create mock session
        if (DEMO_MODE) {
          const sessionStart = new Date();
          const sessionEnd = new Date(sessionStart.getTime() + 30 * 60 * 1000);
          
          // Remove from pending and show active session
          setPendingRequests((prev) => prev.filter((r) => r.id !== requestId));
          setActiveSession({
            id: "demo-session-001",
            access_request_id: requestId,
            doctor_id: request.doctor_id,
            doctor_name: request.doctorName || "Doctor",
            hospital_name: request.hospitalName,
            specialization: request.specialization,
            status: "active",
            session_start: sessionStart.toISOString(),
            session_end: sessionEnd.toISOString(),
            duration_minutes: 30,
            remaining_minutes: 30,
            remaining_seconds: 0,
            can_be_cancelled: true,
          });

          toast({
            title: "Access Approved!",
            description: `Dr. ${request.doctorName} now has access to your records for 30 minutes.`,
          });
          return;
        }

        // Create access session (30 minutes)
        const sessionStart = new Date();
        const sessionEnd = new Date(sessionStart.getTime() + 30 * 60 * 1000);

        const { data: session, error: sessionErr } = await supabase
          .from("access_sessions")
          .insert({
            patient_id: user.id,
            doctor_id: request.doctor_id,
            doctor_name: request.doctorName || "Doctor",
            hospital_name: request.hospitalName,
            specialization: request.specialization,
            access_request_id: requestId,
            status: "active",
            session_start: sessionStart.toISOString(),
            session_end: sessionEnd.toISOString(),
            duration_minutes: 30,
          })
          .select()
          .single();

        if (sessionErr) throw sessionErr;

        // Update access request status
        const { error: updateErr } = await supabase
          .from("access_requests")
          .update({
            status: "approved",
            is_accepted: true,
            accepted_at: new Date().toISOString(),
            access_session_id: session.id,
          })
          .eq("id", requestId);

        if (updateErr) throw updateErr;

        toast({
          title: "Request approved",
          description: `Dr. ${request.doctorName} now has access to your public records for 30 minutes.`,
        });

        // Refresh data
        await fetchPendingRequests();
        await fetchActiveSession();
      } catch (err) {
        console.error("Error approving request:", err);
        toast({
          title: "Error",
          description: "Failed to approve request. Please try again.",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    },
    [user?.id, pendingRequests, fetchPendingRequests, fetchActiveSession, toast]
  );

  // Reject access request
  const rejectRequest = useCallback(
    async (requestId: string, reason?: string) => {
      if (!user?.id) return;

      setIsLoading(true);
      try {
        // Demo mode: just remove from pending
        if (DEMO_MODE) {
          setPendingRequests((prev) => prev.filter((r) => r.id !== requestId));
          toast({
            title: "Request rejected",
            description: "You have rejected this access request.",
          });
          return;
        }

        const { error: updateErr } = await supabase
          .from("access_requests")
          .update({
            status: "rejected",
            denial_reason: reason || "Patient denied access",
          })
          .eq("id", requestId);

        if (updateErr) throw updateErr;

        toast({
          title: "Request rejected",
          description: "You have rejected this access request.",
        });

        await fetchPendingRequests();
      } catch (err) {
        console.error("Error rejecting request:", err);
        toast({
          title: "Error",
          description: "Failed to reject request. Please try again.",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    },
    [user?.id, fetchPendingRequests, toast]
  );

  // Cancel active session
  const cancelSession = useCallback(async () => {
    if (!activeSession?.id || !user?.id) return;

    setIsLoading(true);
    try {
      // Demo mode: just clear the session
      if (DEMO_MODE) {
        toast({
          title: "Session cancelled",
          description: "You have cancelled the access session.",
        });
        setActiveSession(null);
        // Re-show the demo request so user can test the flow again
        setPendingRequests([DEMO_REQUEST]);
        return;
      }

      const { error: updateErr } = await supabase
        .from("access_sessions")
        .update({
          status: "cancelled",
        })
        .eq("id", activeSession.id)
        .eq("patient_id", user.id);

      if (updateErr) throw updateErr;

      toast({
        title: "Session cancelled",
        description: "You have cancelled the access session.",
      });

      setActiveSession(null);
      await fetchActiveSession();
    } catch (err) {
      console.error("Error cancelling session:", err);
      toast({
        title: "Error",
        description: "Failed to cancel session. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [activeSession?.id, user?.id, fetchActiveSession, toast]);

  // Session countdown timer
  useEffect(() => {
    if (!activeSession) return;

    const interval = setInterval(() => {
      setActiveSession((prev) => {
        if (!prev) return null;

        const now = new Date();
        const sessionEnd = new Date(prev.session_end);
        const diffMs = sessionEnd.getTime() - now.getTime();

        if (diffMs <= 0) {
          // Session expired
          toast({
            title: "Session expired",
            description: "Doctor access has ended.",
            variant: "destructive",
          });
          clearInterval(interval);
          return null;
        }

        const remainingMinutes = Math.floor(diffMs / 60000);
        const remainingSeconds = Math.floor((diffMs % 60000) / 1000);

        return {
          ...prev,
          remaining_minutes: remainingMinutes,
          remaining_seconds: remainingSeconds,
        };
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [activeSession, toast]);

  // Initial fetch
  useEffect(() => {
    if (user?.id) {
      fetchPendingRequests();
      fetchActiveSession();
    }
  }, [user?.id, fetchPendingRequests, fetchActiveSession]);

  return {
    pendingRequests,
    activeSession,
    isLoading,
    error,
    approveRequest,
    rejectRequest,
    cancelSession,
    refetchData: async () => {
      await fetchPendingRequests();
      await fetchActiveSession();
    },
  };
};
