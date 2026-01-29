import React, { useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { RecordsFilter, type RecordFilters } from "@/components/doctor/RecordsFilter";
import { HealthRecordsList } from "@/components/doctor/HealthRecordsList";
import { SessionTimer } from "@/components/doctor/SessionTimer";
import { PatientBasicInfo } from "@/components/doctor/PatientBasicInfo";
import { ClinicalInsightPanel } from "@/components/doctor/ClinicalInsightPanel";
import { ChevronLeftIcon } from "@/components/icons/HealthcareIcons";
import type { HealthRecord, PatientAccessSession, PatientProfile } from "@/hooks/usePatientAccessSession";

interface PatientProfileViewProps {
  session: PatientAccessSession;
  patient: PatientProfile;
  records: HealthRecord[];
  onEndSession: () => void;
  onBack: () => void;
}

export const PatientProfileView: React.FC<PatientProfileViewProps> = ({
  session,
  patient,
  records,
  onEndSession,
  onBack,
}) => {
  const [filters, setFilters] = useState<RecordFilters>({
    searchQuery: "",
    year: null,
    month: null,
    recordType: null,
  });

  const availableYears = useMemo(() => {
    const years = new Set(records.map((r) => new Date(r.date).getFullYear().toString()));
    return Array.from(years).sort((a, b) => Number(b) - Number(a));
  }, [records]);

  const filteredRecords = useMemo(() => {
    return records.filter((record) => {
      const recordDate = new Date(record.date);
      const recordYear = recordDate.getFullYear().toString();
      const recordMonth = (recordDate.getMonth() + 1).toString().padStart(2, "0");

      if (filters.searchQuery) {
        const q = filters.searchQuery.toLowerCase();
        const matchesTitle = record.title.toLowerCase().includes(q);
        const matchesDescription = record.description?.toLowerCase().includes(q);
        const matchesType = record.type.toLowerCase().includes(q);
        if (!matchesTitle && !matchesDescription && !matchesType) return false;
      }

      if (filters.year && recordYear !== filters.year) return false;
      if (filters.month && recordMonth !== filters.month) return false;
      if (filters.recordType && record.type !== filters.recordType) return false;

      return true;
    });
  }, [records, filters]);

  if (!session.isActive) {
    return (
      <div className="space-y-4 animate-fade-in">
        <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-6 text-center">
          <div className="w-16 h-16 bg-destructive/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-3xl">⏱️</span>
          </div>
          <h3 className="font-semibold text-destructive text-lg mb-2">Session expired</h3>
          <p className="text-sm text-muted-foreground mb-4">Session expired – request access again.</p>
          <Button onClick={onBack} variant="outline">
            Request access again
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 animate-fade-in">
      <Button variant="ghost" size="sm" onClick={onBack} className="gap-1 -ml-2 mb-2">
        <ChevronLeftIcon className="w-4 h-4" />
        Back to Dashboard
      </Button>

      <SessionTimer
        remainingMinutes={session.remainingMinutes}
        remainingSeconds={session.remainingSeconds}
        patientName={patient.name}
        onEndSession={onEndSession}
      />

      <PatientBasicInfo patient={patient} />

      <ClinicalInsightPanel patient={patient} records={records} />

      <div className="space-y-4">
        <RecordsFilter filters={filters} onFiltersChange={setFilters} availableYears={availableYears} />

        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">
            Showing {filteredRecords.length} of {records.length} public records
          </span>
        </div>

        <HealthRecordsList records={filteredRecords} />
      </div>

      <div className="bg-muted/50 rounded-lg p-3 text-center">
        <p className="text-xs text-muted-foreground">🔒 Read-only access • Public records only</p>
      </div>
    </div>
  );
};
