import React, { useState } from "react";
import { AlertCircle, Clock, User } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Textarea } from "@/components/ui/textarea";
import type { AccessRequest } from "@/hooks/useAccessRequests";

interface AccessRequestDetailsProps {
  request: AccessRequest;
  isLoading?: boolean;
  onApprove: (requestId: string) => void;
  onReject: (requestId: string, reason?: string) => void;
  onClose: () => void;
}

const AccessRequestDetails: React.FC<AccessRequestDetailsProps> = ({
  request,
  isLoading = false,
  onApprove,
  onReject,
  onClose,
}) => {
  const [rejectReason, setRejectReason] = useState("");
  const [isRejectingWithReason, setIsRejectingWithReason] = useState(false);

  const handleReject = () => {
    if (isRejectingWithReason && rejectReason.trim()) {
      onReject(request.id, rejectReason);
    } else {
      onReject(request.id);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-md max-h-[90vh] overflow-y-auto">
        <CardHeader>
          <div className="flex items-start justify-between">
            <div>
              <CardTitle className="text-lg">Access Request</CardTitle>
              <CardDescription>Review doctor's access request</CardDescription>
            </div>
            <Button variant="ghost" size="sm" onClick={onClose}>
              ✕
            </Button>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Doctor Information */}
          <div className="space-y-3">
            <h3 className="font-semibold text-sm text-foreground">Doctor Information</h3>

            <div className="bg-muted/50 rounded-lg p-3 space-y-2">
              <div className="flex items-start gap-2">
                <User className="w-4 h-4 text-primary mt-1 flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium text-foreground">
                    {request.doctorName ? `Dr. ${request.doctorName}` : "Doctor"}
                  </p>
                  {request.specialization && (
                    <p className="text-xs text-muted-foreground">{request.specialization}</p>
                  )}
                </div>
              </div>

              {request.hospitalName && (
                <div className="text-xs text-muted-foreground">
                  <span className="font-medium">Hospital:</span> {request.hospitalName}
                </div>
              )}

              {request.doctorEmail && (
                <div className="text-xs text-muted-foreground">
                  <span className="font-medium">Email:</span> {request.doctorEmail}
                </div>
              )}
            </div>
          </div>

          {/* Request Details */}
          <div className="space-y-3">
            <h3 className="font-semibold text-sm text-foreground">Request Details</h3>

            <div className="bg-muted/50 rounded-lg p-3 space-y-2">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-primary" />
                <div className="text-xs">
                  <span className="font-medium">Requested:</span>{" "}
                  {new Date(request.created_at).toLocaleString()}
                </div>
              </div>

              {request.reason && (
                <div className="text-xs">
                  <span className="font-medium">Reason:</span>
                  <p className="text-muted-foreground mt-1">{request.reason}</p>
                </div>
              )}
            </div>
          </div>

          {/* What Will Be Shared */}
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription className="text-xs">
              <strong>If approved:</strong> Doctor will have access to your <strong>public records</strong> and{" "}
              <strong>prescriptions</strong> for <strong>30 minutes only</strong>. You can cancel anytime.
            </AlertDescription>
          </Alert>

          {/* Reject Reason (Optional) */}
          {isRejectingWithReason && (
            <div className="space-y-2">
              <label className="text-xs font-medium text-foreground">
                Reason for rejection (optional)
              </label>
              <Textarea
                placeholder="Tell the doctor why you're declining..."
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                className="text-xs resize-none"
                rows={3}
              />
            </div>
          )}

          {/* Actions */}
          <div className="space-y-2 pt-2">
            <Button
              className="w-full"
              onClick={() => onApprove(request.id)}
              disabled={isLoading}
            >
              {isLoading ? "Processing..." : "Approve Access"}
            </Button>

            {!isRejectingWithReason ? (
              <Button
                className="w-full"
                variant="outline"
                onClick={() => setIsRejectingWithReason(true)}
                disabled={isLoading}
              >
                Deny Request
              </Button>
            ) : (
              <div className="space-y-2">
                <Button
                  className="w-full"
                  variant="destructive"
                  onClick={handleReject}
                  disabled={isLoading}
                >
                  {isLoading ? "Processing..." : "Confirm Denial"}
                </Button>
                <Button
                  className="w-full"
                  variant="ghost"
                  onClick={() => {
                    setIsRejectingWithReason(false);
                    setRejectReason("");
                  }}
                  disabled={isLoading}
                >
                  Cancel
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AccessRequestDetails;
