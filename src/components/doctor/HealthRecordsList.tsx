import React from "react";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  FileTextIcon,
  ClipboardListIcon,
  ActivityIcon,
  PillIcon,
  ChevronRightIcon,
} from "@/components/icons/HealthcareIcons";
import type { HealthRecord } from "@/hooks/usePatientAccessSession";

interface HealthRecordsListProps {
  records: HealthRecord[];
  onRecordClick?: (record: HealthRecord) => void;
}

const RECORD_TYPE_CONFIG: Record<
  string,
  {
    icon: React.ReactNode;
    color: string;
    bgColor: string;
    label: string;
  }
> = {
  lab_report: {
    icon: <ActivityIcon className="w-5 h-5" />,
    color: "text-primary",
    bgColor: "bg-primary/10",
    label: "Lab Report",
  },
  prescription: {
    icon: <ClipboardListIcon className="w-5 h-5" />,
    color: "text-success",
    bgColor: "bg-success/10",
    label: "Prescription",
  },
  clinical_note: {
    icon: <FileTextIcon className="w-5 h-5" />,
    color: "text-warning",
    bgColor: "bg-warning/10",
    label: "Clinical Note",
  },
  medication: {
    icon: <PillIcon className="w-5 h-5" />,
    color: "text-secondary",
    bgColor: "bg-secondary/10",
    label: "Medication",
  },
};

export const HealthRecordsList: React.FC<HealthRecordsListProps> = ({ records, onRecordClick }) => {
  if (records.length === 0) {
    return (
      <Card variant="elevated">
        <CardContent className="p-8 text-center">
          <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
            <FileTextIcon className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="font-medium text-foreground mb-2">No records found</h3>
          <p className="text-sm text-muted-foreground">No public records match your current filters.</p>
        </CardContent>
      </Card>
    );
  }

  const groupedRecords = records.reduce((acc, record) => {
    const year = new Date(record.date).getFullYear().toString();
    if (!acc[year]) acc[year] = [];
    acc[year].push(record);
    return acc;
  }, {} as Record<string, HealthRecord[]>);

  return (
    <div className="space-y-4">
      {Object.entries(groupedRecords)
        .sort(([a], [b]) => Number(b) - Number(a))
        .map(([year, yearRecords]) => (
          <div key={year}>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-sm font-medium text-foreground">{year}</span>
              <Badge variant="secondary" className="text-[10px]">
                {yearRecords.length} record{yearRecords.length !== 1 ? "s" : ""}
              </Badge>
            </div>

            <div className="space-y-2">
              {yearRecords.map((record) => {
                const cfg = RECORD_TYPE_CONFIG[record.type] || RECORD_TYPE_CONFIG.medication;
                return (
                  <Card
                    key={record.id}
                    variant="interactive"
                    className="cursor-pointer"
                    onClick={() => onRecordClick?.(record)}
                  >
                    <CardContent className="p-3">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${cfg.bgColor} ${cfg.color}`}>
                          {cfg.icon}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="font-medium text-foreground text-sm truncate">{record.title}</p>
                            <Badge variant="outline" className="text-[10px] flex-shrink-0">
                              {cfg.label}
                            </Badge>
                          </div>

                          {record.description && (
                            <p className="text-xs text-muted-foreground truncate mt-0.5">{record.description}</p>
                          )}

                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-[10px] text-muted-foreground">{formatDate(record.date)}</span>
                            {record.doctorName && (
                              <>
                                <span className="text-muted-foreground">•</span>
                                <span className="text-[10px] text-muted-foreground">Dr. {record.doctorName}</span>
                              </>
                            )}
                          </div>
                        </div>

                        <ChevronRightIcon className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        ))}
    </div>
  );
};

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}
