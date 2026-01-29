import React, { useState } from "react";

import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SearchIcon } from "@/components/icons/HealthcareIcons";

export interface RecordFilters {
  searchQuery: string;
  year: string | null;
  month: string | null;
  recordType: string | null;
}

interface RecordsFilterProps {
  filters: RecordFilters;
  onFiltersChange: (filters: RecordFilters) => void;
  availableYears: string[];
}

const RECORD_TYPES = [
  { value: "all", label: "All Types" },
  { value: "lab_report", label: "Lab Reports" },
  { value: "prescription", label: "Prescriptions" },
  { value: "clinical_note", label: "Clinical Notes" },
];

const MONTHS = [
  { value: "all", label: "All Months" },
  { value: "01", label: "January" },
  { value: "02", label: "February" },
  { value: "03", label: "March" },
  { value: "04", label: "April" },
  { value: "05", label: "May" },
  { value: "06", label: "June" },
  { value: "07", label: "July" },
  { value: "08", label: "August" },
  { value: "09", label: "September" },
  { value: "10", label: "October" },
  { value: "11", label: "November" },
  { value: "12", label: "December" },
];

export const RecordsFilter: React.FC<RecordsFilterProps> = ({ filters, onFiltersChange, availableYears }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const activeFilterCount = [
    filters.year,
    filters.month,
    filters.recordType && filters.recordType !== "all" ? filters.recordType : null,
    filters.searchQuery,
  ].filter(Boolean).length;

  const handleClearFilters = () => {
    onFiltersChange({
      searchQuery: "",
      year: null,
      month: null,
      recordType: null,
    });
  };

  return (
    <Card variant="elevated">
      <CardContent className="p-4">
        <div className="relative">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search by disease / keyword…"
            className="pl-10"
            value={filters.searchQuery}
            onChange={(e) => onFiltersChange({ ...filters, searchQuery: e.target.value })}
          />
        </div>

        <div className="flex items-center justify-between mt-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsExpanded(!isExpanded)}
            className="text-xs gap-1"
          >
            {isExpanded ? "▼" : "▶"} Filters
            {activeFilterCount > 0 && (
              <Badge variant="secondary" className="ml-1 text-[10px] h-5">
                {activeFilterCount}
              </Badge>
            )}
          </Button>

          {activeFilterCount > 0 && (
            <Button variant="ghost" size="sm" onClick={handleClearFilters} className="text-xs text-muted-foreground">
              Clear all
            </Button>
          )}
        </div>

        {isExpanded && (
          <div className="mt-3 pt-3 border-t border-border space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Year</label>
                <Select
                  value={filters.year || "all"}
                  onValueChange={(value) => onFiltersChange({ ...filters, year: value === "all" ? null : value })}
                >
                  <SelectTrigger className="h-9">
                    <SelectValue placeholder="All Years" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Years</SelectItem>
                    {availableYears.map((year) => (
                      <SelectItem key={year} value={year}>
                        {year}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Month</label>
                <Select
                  value={filters.month || "all"}
                  onValueChange={(value) => onFiltersChange({ ...filters, month: value === "all" ? null : value })}
                >
                  <SelectTrigger className="h-9">
                    <SelectValue placeholder="All Months" />
                  </SelectTrigger>
                  <SelectContent>
                    {MONTHS.map((m) => (
                      <SelectItem key={m.value} value={m.value}>
                        {m.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Record Type</label>
              <Select
                value={filters.recordType || "all"}
                onValueChange={(value) => onFiltersChange({ ...filters, recordType: value === "all" ? null : value })}
              >
                <SelectTrigger className="h-9">
                  <SelectValue placeholder="All Types" />
                </SelectTrigger>
                <SelectContent>
                  {RECORD_TYPES.map((t) => (
                    <SelectItem key={t.value} value={t.value}>
                      {t.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
