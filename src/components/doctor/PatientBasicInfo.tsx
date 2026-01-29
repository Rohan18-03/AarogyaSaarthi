import React from "react";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { PatientProfile } from "@/hooks/usePatientAccessSession";

interface PatientBasicInfoProps {
  patient: PatientProfile;
}

export const PatientBasicInfo: React.FC<PatientBasicInfoProps> = ({ patient }) => {
  return (
    <Card variant="elevated">
      <CardContent className="p-4">
        <div className="flex items-start gap-4">
          <div className="w-14 h-14 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
            <span className="text-primary font-bold text-xl">{patient.name.charAt(0).toUpperCase()}</span>
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-foreground text-lg">{patient.name}</h3>
            <p className="text-xs text-primary">{patient.healthId}</p>

            <div className="grid grid-cols-2 gap-3 mt-4">
              <InfoItem label="Age" value={patient.age ? `${patient.age} years` : "Not specified"} />
              <InfoItem label="Gender" value={patient.gender || "Not specified"} />
              <InfoItem label="Blood Group" value={patient.bloodGroup || "Not specified"} />
              <InfoItem label="Known Allergies" value={patient.allergies?.join(", ") || "None recorded"} />
            </div>
          </div>
        </div>

        <div className="mt-4">
          <p className="text-xs font-medium text-muted-foreground mb-2">Ongoing Medications</p>
          <div className="flex flex-wrap gap-1.5">
            {patient.ongoingMedications && patient.ongoingMedications.length > 0 ? (
              patient.ongoingMedications.map((med, idx) => (
                <Badge key={idx} variant="secondary" className="text-xs">
                  {med}
                </Badge>
              ))
            ) : (
              <span className="text-xs text-muted-foreground">None recorded</span>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

const InfoItem: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div>
    <p className="text-[10px] text-muted-foreground uppercase tracking-wide">{label}</p>
    <p className="text-sm font-medium text-foreground">{value}</p>
  </div>
);
