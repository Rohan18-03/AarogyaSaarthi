import React, { useEffect, useMemo, useState } from "react";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Clock, Inbox, MapPin, Stethoscope, AlertCircle, CheckCircle, XCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export type RequestUiStatus = "pending" | "active" | "denied" | "expired";

export type RequestsInboxItem = {
  id: string;
  created_at: string;
  // Kept for backwards-compat with existing patient request flows
  doctor_id?: string;
  reason?: string | null;

  // UI fields
  purpose: string | null;
  status: "pending" | "approved" | "rejected" | "expired";
  expires_at: string | null;
  doctorName?: string;
  doctorSpecialization?: string | null;
  hospitalName?: string | null;
  hospitalLocation?: string | null;
  isDemo?: boolean;
  access_session_id?: string;
};

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  items: RequestsInboxItem[];
  loading?: boolean;
  pendingCount?: number;
  onApprove: (requestId: string) => void;
  onDeny: (requestId: string) => void;
  onStopSession?: (sessionId: string) => void;
};

function formatMmSs(totalSeconds: number) {
  const s = Math.max(0, Math.floor(totalSeconds));
  const mm = String(Math.floor(s / 60)).padStart(2, "0");
  const ss = String(s % 60).padStart(2, "0");
  return `${mm}:${ss}`;
}

function deriveUiStatus(item: RequestsInboxItem, nowMs: number): RequestUiStatus {
  if (item.status === "rejected") return "denied";
  if (item.status === "expired") return "expired";
  if (item.status === "approved") {
    if (!item.expires_at) return "active";
    const exp = new Date(item.expires_at).getTime();
    return exp > nowMs ? "active" : "expired";
  }
  return "pending";
}

const RequestsInboxSheet: React.FC<Props> = ({
  open,
  onOpenChange,
  items,
  loading,
  pendingCount,
  onApprove,
  onDeny,
  onStopSession,
}) => {
  const { toast } = useToast();
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [stoppingSession, setStoppingSession] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const t = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, [open]);

  const handleStopSessionClick = async (sessionId: string) => {
    if (!sessionId || !onStopSession) return;
    setStoppingSession(sessionId);
    try {
      onStopSession(sessionId);
    } finally {
      setStoppingSession(null);
    }
  };

  const demoItems: RequestsInboxItem[] = useMemo(() => {
    const expiresAt = new Date(Date.now() + 18 * 60 * 1000).toISOString();
    return [
      {
        id: "demo-request-1",
        created_at: new Date(Date.now() - 4 * 60 * 1000).toISOString(),
        purpose: "Consultation",
        reason: "Consultation",
        status: "approved",
        expires_at: expiresAt,
        doctorName: "Amit Patel",
        doctorSpecialization: "Cardiology",
        hospitalName: "CityCare Hospital",
        hospitalLocation: "Andheri, Mumbai",
        isDemo: true,
      },
    ];
  }, []);

  const effectiveItems = items.length > 0 ? items : demoItems;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="max-h-[85vh] px-0">
        <div className="px-5">
          <SheetHeader>
            <SheetTitle className="flex items-center gap-2">
              <Inbox className="h-5 w-5" />
              Access Requests
              {typeof pendingCount === "number" && pendingCount > 0 ? (
                <span className="ml-1 rounded-full bg-accent/15 px-2 py-0.5 text-xs font-semibold text-accent">
                  {pendingCount}
                </span>
              ) : null}
            </SheetTitle>
            <SheetDescription>
              Access Requests from Hospitals / Doctors
            </SheetDescription>
          </SheetHeader>
        </div>

        <div className="mt-4 px-5 pb-6 space-y-3 overflow-auto">
          {loading ? (
            <Card>
              <CardContent className="p-4">
                <p className="text-sm text-muted-foreground">Loading requests…</p>
              </CardContent>
            </Card>
          ) : effectiveItems.length === 0 ? (
            <Card>
              <CardContent className="p-4">
                <p className="text-sm text-muted-foreground">No access requests right now.</p>
              </CardContent>
            </Card>
          ) : (
            effectiveItems.map((req) => {
              const uiStatus = deriveUiStatus(req, nowMs);
              const remainingSec = req.expires_at
                ? Math.max(0, Math.floor((new Date(req.expires_at).getTime() - nowMs) / 1000))
                : 0;

              const statusLabel =
                uiStatus === "pending"
                  ? "Pending"
                  : uiStatus === "active"
                    ? "Active"
                    : uiStatus === "denied"
                      ? "Denied"
                      : "Session expired";

              return (
                <Card key={req.id} variant="interactive">
                  <CardContent className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-foreground truncate">
                          {req.hospitalName || "Hospital"}
                          {req.isDemo ? (
                            <span className="ml-2 text-[10px] font-semibold text-muted-foreground align-middle">
                              DEMO
                            </span>
                          ) : null}
                        </p>
                        {req.hospitalLocation ? (
                          <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5" />
                            <span className="truncate">{req.hospitalLocation}</span>
                          </p>
                        ) : null}

                        <div className="mt-2 space-y-1">
                          <p className="text-xs text-muted-foreground flex items-center gap-1">
                            <Stethoscope className="h-3.5 w-3.5" />
                            <span>
                              {req.doctorName ? `Dr. ${req.doctorName}` : "Doctor"}
                              {req.doctorSpecialization ? ` • ${req.doctorSpecialization}` : ""}
                            </span>
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Purpose: <span className="text-foreground/90">{req.purpose || "Consultation"}</span>
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Requested access duration: <span className="text-foreground/90">30 minutes</span>
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-col items-end gap-2 flex-shrink-0">
                        <span
                          className={cn(
                            "text-[10px] font-semibold px-2 py-1 rounded-full",
                            uiStatus === "active" && "bg-success/10 text-success",
                            uiStatus === "pending" && "bg-accent/10 text-accent",
                            uiStatus === "denied" && "bg-destructive/10 text-destructive",
                            uiStatus === "expired" && "bg-muted text-muted-foreground",
                          )}
                        >
                          {statusLabel}
                        </span>

                        {uiStatus === "active" ? (
                          <span className="text-xs font-semibold text-foreground flex items-center gap-1">
                            <Clock className="h-4 w-4 text-muted-foreground" />
                            {formatMmSs(remainingSec)}
                          </span>
                        ) : null}
                      </div>
                    </div>

                    {/* Consent / disclaimer */}
                    <div className="rounded-xl border border-border bg-muted/30 p-3">
                      <p className="text-xs font-semibold text-foreground flex items-center gap-1">
                        <AlertCircle className="h-3.5 w-3.5" />
                        What can the doctor access?
                      </p>
                      <ul className="mt-1 text-xs text-muted-foreground list-disc pl-4 space-y-1">
                        <li>✓ Public health records only</li>
                        <li>✓ Prescriptions (if available)</li>
                        <li>✗ Private records remain completely hidden</li>
                        <li>⏱️ Access expires after 30 minutes automatically</li>
                      </ul>
                    </div>

                    {/* Actions */}
                    {uiStatus === "pending" ? (
                      <div className="grid grid-cols-2 gap-2">
                        <Button onClick={() => onApprove(req.id)} className="gap-1">
                          <CheckCircle className="h-4 w-4" />
                          Approve
                        </Button>
                        <Button variant="outline" onClick={() => onDeny(req.id)} className="gap-1">
                          <XCircle className="h-4 w-4" />
                          Deny
                        </Button>
                      </div>
                    ) : uiStatus === "active" ? (
                      <div className="space-y-2">
                        <div className="bg-success/5 border border-success/20 rounded-lg p-3">
                          <p className="text-xs font-semibold text-foreground mb-2">Session Active</p>
                          <p className="text-xs text-muted-foreground mb-3">
                            The doctor can currently access your public records. This session will automatically end in <span className="font-semibold text-foreground">{formatMmSs(remainingSec)}</span>
                          </p>
                          <Button 
                            variant="destructive" 
                            size="sm" 
                            className="w-full"
                            disabled={stoppingSession === req.access_session_id}
                            onClick={() => req.access_session_id && handleStopSessionClick(req.access_session_id)}
                          >
                            {stoppingSession === req.access_session_id ? 'Stopping...' : 'Stop Session Now'}
                          </Button>
                        </div>
                      </div>
                    ) : uiStatus === "denied" ? (
                      <div className="bg-destructive/5 border border-destructive/20 rounded-lg p-3">
                        <p className="text-xs font-semibold text-destructive">Request Denied</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          The doctor cannot access your records. They can submit a new request if needed.
                        </p>
                      </div>
                    ) : (
                      <div className="bg-muted/50 border border-muted rounded-lg p-3">
                        <p className="text-xs font-semibold text-muted-foreground">Session Expired</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          The 30-minute access session has ended. The doctor can no longer access your records.
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default RequestsInboxSheet;
