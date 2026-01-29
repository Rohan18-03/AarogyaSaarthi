import React from "react";
import { AlertCircle, Clock, XCircle } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import type { ActiveAccessSession } from "@/hooks/useAccessRequests";

interface ActiveSessionCardProps {
  session: ActiveAccessSession;
  isLoading?: boolean;
  onCancel: () => void;
}

const ActiveSessionCard: React.FC<ActiveSessionCardProps> = ({
  session,
  isLoading = false,
  onCancel,
}) => {
  // Format time with leading zeros
  const formatTime = (num: number) => String(num).padStart(2, "0");

  // Calculate percentage for visual progress
  const totalSeconds = session.duration_minutes * 60;
  const elapsedSeconds = session.duration_minutes * 60 - (session.remaining_minutes * 60 + session.remaining_seconds);
  const progressPercent = (elapsedSeconds / totalSeconds) * 100;

  // Color based on remaining time
  const getTimeColor = () => {
    if (session.remaining_minutes > 10) return "text-green-600";
    if (session.remaining_minutes > 5) return "text-yellow-600";
    return "text-red-600";
  };

  return (
    <Card className="border-primary/30 bg-primary/5">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-lg flex items-center gap-2">
              <Clock className="w-5 h-5 text-primary" />
              Active Session
            </CardTitle>
            <CardDescription>Doctor access in progress</CardDescription>
          </div>
          <Badge variant="default" className="bg-green-600">
            Active
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Doctor Information */}
        <div className="bg-background rounded-lg p-3 space-y-1">
          <p className="text-sm font-medium text-foreground">
            {session.doctor_name ? `Dr. ${session.doctor_name}` : "Doctor"}
          </p>
          {session.specialization && (
            <p className="text-xs text-muted-foreground">{session.specialization}</p>
          )}
          {session.hospital_name && (
            <p className="text-xs text-muted-foreground">{session.hospital_name}</p>
          )}
        </div>

        {/* Timer */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-muted-foreground">Time Remaining</p>
            <p className={`text-lg font-bold font-mono ${getTimeColor()}`}>
              {formatTime(session.remaining_minutes)}:{formatTime(session.remaining_seconds)}
            </p>
          </div>

          {/* Progress bar */}
          <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
            <div
              className="h-full bg-primary transition-all duration-1000"
              style={{ width: `${Math.max(0, 100 - progressPercent)}%` }}
            />
          </div>

          <p className="text-xs text-muted-foreground">
            {session.remaining_minutes === 0 && session.remaining_seconds < 60
              ? "Session expires soon"
              : `Expires in ${session.remaining_minutes} ${session.remaining_minutes === 1 ? "minute" : "minutes"}`}
          </p>
        </div>

        {/* What's Being Accessed */}
        <Alert className="bg-blue-50 border-blue-200">
          <AlertCircle className="h-4 w-4 text-blue-600" />
          <AlertDescription className="text-xs text-blue-700">
            Doctor can access your <strong>public records</strong> and <strong>prescriptions</strong> during this session.
          </AlertDescription>
        </Alert>

        {/* Cancel Button */}
        <Button
          className="w-full"
          variant="destructive"
          onClick={onCancel}
          disabled={isLoading}
        >
          <XCircle className="w-4 h-4 mr-2" />
          {isLoading ? "Cancelling..." : "Cancel Session"}
        </Button>

        <p className="text-xs text-muted-foreground text-center">
          You can stop this session at any time
        </p>
      </CardContent>
    </Card>
  );
};

export default ActiveSessionCard;
