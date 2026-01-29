import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Clock, User } from "lucide-react";
import AccessRequestDetails from "./AccessRequestDetails";
import type { AccessRequest } from "@/hooks/useAccessRequests";

export type AccessRequestStatus = "pending" | "approved" | "rejected" | "expired";

export interface PatientAccessRequestItem extends AccessRequest {}

interface AccessRequestsPanelProps {
  items: PatientAccessRequestItem[];
  loading?: boolean;
  onApprove: (requestId: string) => void;
  onReject: (requestId: string, reason?: string) => void;
}

const AccessRequestsPanel: React.FC<AccessRequestsPanelProps> = ({
  items,
  loading,
  onApprove,
  onReject,
}) => {
  const [selectedRequest, setSelectedRequest] = useState<AccessRequest | null>(null);

  const pendingCount = items.filter((r) => r.status === "pending").length;

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Header with badge */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h2 className="text-xl font-bold text-foreground">Access Requests</h2>
          {pendingCount > 0 && (
            <Badge variant="destructive" className="rounded-full">
              {pendingCount}
            </Badge>
          )}
        </div>
      </div>

      {/* Info Card */}
      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="p-4">
          <p className="text-sm text-blue-900">
            <strong>How it works:</strong> When you approve a request, the doctor gets access to your <strong>public records</strong> and <strong>prescriptions</strong> for 30 minutes. You can cancel anytime.
          </p>
        </CardContent>
      </Card>

      {/* Loading State */}
      {loading ? (
        <Card>
          <CardContent className="p-4 flex items-center justify-center">
            <div className="animate-spin">⏳</div>
            <p className="text-sm text-muted-foreground ml-2">Loading requests…</p>
          </CardContent>
        </Card>
      ) : pendingCount === 0 ? (
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">No pending requests.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {items
            .filter((r) => r.status === "pending")
            .map((req) => (
              <Card key={req.id} className="cursor-pointer hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div
                    onClick={() => setSelectedRequest(req)}
                    className="space-y-3"
                  >
                    {/* Doctor Info */}
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <User className="w-5 h-5 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm text-foreground">
                          {req.doctorName ? `Dr. ${req.doctorName}` : "Doctor"}
                        </p>
                        {req.specialization && (
                          <p className="text-xs text-muted-foreground">{req.specialization}</p>
                        )}
                      </div>
                      <Badge variant="outline">Pending</Badge>
                    </div>

                    {/* Request Time */}
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Clock className="w-3 h-3" />
                      {new Date(req.created_at).toLocaleString()}
                    </div>

                    {/* Reason */}
                    {req.reason && (
                      <p className="text-xs text-muted-foreground line-clamp-2">
                        <strong>Reason:</strong> {req.reason}
                      </p>
                    )}

                    {/* Hospital */}
                    {req.hospitalName && (
                      <p className="text-xs text-muted-foreground">
                        <strong>Hospital:</strong> {req.hospitalName}
                      </p>
                    )}
                  </div>

                  {/* View Details Button */}
                  <Button
                    className="w-full mt-3"
                    variant="secondary"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedRequest(req);
                    }}
                  >
                    View Details & Decide
                  </Button>
                </CardContent>
              </Card>
            ))}
        </div>
      )}

      {/* Request Details Modal */}
      {selectedRequest && (
        <AccessRequestDetails
          request={selectedRequest}
          onApprove={(id) => {
            onApprove(id);
            setSelectedRequest(null);
          }}
          onReject={(id, reason) => {
            onReject(id, reason);
            setSelectedRequest(null);
          }}
          onClose={() => setSelectedRequest(null)}
        />
      )}
    </div>
  );
};

export default AccessRequestsPanel;
