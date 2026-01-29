import React from "react";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ClockIcon } from "@/components/icons/HealthcareIcons";

interface SessionTimerProps {
  remainingMinutes: number;
  remainingSeconds: number;
  patientName: string;
  onEndSession: () => void;
}

export const SessionTimer: React.FC<SessionTimerProps> = ({
  remainingMinutes,
  remainingSeconds,
  patientName,
  onEndSession,
}) => {
  const isLowTime = remainingMinutes < 5;
  const formattedTime = `${remainingMinutes.toString().padStart(2, "0")}:${remainingSeconds
    .toString()
    .padStart(2, "0")}`;

  return (
    <Card className={`${isLowTime ? "border-destructive bg-destructive/5" : "border-success bg-success/5"}`}>
      <CardContent className="p-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center ${
                isLowTime ? "bg-destructive/10" : "bg-success/10"
              }`}
            >
              <ClockIcon className={`w-5 h-5 ${isLowTime ? "text-destructive" : "text-success"}`} />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Viewing {patientName}</p>
              <div className="flex items-center gap-2">
                <span className={`text-lg font-mono font-bold ${isLowTime ? "text-destructive" : "text-success"}`}>
                  {formattedTime}
                </span>
                <span className="text-xs text-muted-foreground">remaining</span>
              </div>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={onEndSession} className="text-xs">
            End Session
          </Button>
        </div>
        {isLowTime && (
          <p className="text-xs text-destructive mt-2">⚠️ Session expiring soon.</p>
        )}
      </CardContent>
    </Card>
  );
};
