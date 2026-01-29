import React, { useMemo, useCallback } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceArea,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Dot,
} from "recharts";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { HealthRecord, PatientProfile } from "@/hooks/usePatientAccessSession";

type TrendPoint = { date: string; value: number; rawDate?: string };

type AttentionFlag = {
  message: string;
  severity: "info" | "warning" | "attention";
  rationale: string;
};

function asNumber(v: unknown): number | null {
  if (typeof v === "number" && Number.isFinite(v)) return v;
  if (typeof v === "string") {
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  }
  return null;
}

function extractTrend(records: HealthRecord[], keys: string[]): TrendPoint[] {
  const points: TrendPoint[] = [];

  for (const r of records) {
    const data = r.data ?? {};
    let found: number | null = null;
    for (const k of keys) {
      if (k in data) {
        found = asNumber((data as any)[k]);
        if (found !== null) break;
      }
    }
    if (found === null) continue;
    points.push({
      date: new Date(r.date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      value: found,
      rawDate: r.date,
    });
  }

  return points.reverse().slice(-12);
}

// Get color based on value thresholds for medical interpretation
function getValueColor(
  value: number,
  normalMin?: number,
  normalMax?: number,
  warnMax?: number
): string {
  if (normalMin !== undefined && normalMax !== undefined) {
    if (value >= normalMin && value <= normalMax) {
      return "hsl(var(--success))"; // Green - Normal
    }
  }
  if (warnMax !== undefined && normalMax !== undefined) {
    if (value > normalMax && value <= warnMax) {
      return "hsl(var(--warning))"; // Yellow - Borderline
    }
  }
  if (normalMax !== undefined && value > normalMax) {
    return "hsl(var(--destructive))"; // Red - High/Abnormal
  }
  if (normalMin !== undefined && value < normalMin) {
    return "hsl(var(--warning))"; // Yellow - Low
  }
  return "hsl(var(--primary))"; // Default
}

function buildAttentionFlags(params: {
  records: HealthRecord[];
  bloodSugar: TrendPoint[];
  systolicBp: TrendPoint[];
}): AttentionFlag[] {
  const flags: AttentionFlag[] = [];

  const abnormalSugar = params.bloodSugar.filter((p) => p.value >= 7).length;
  if (abnormalSugar >= 2) {
    flags.push({
      message: "Blood sugar trend may indicate poor control.",
      severity: "attention",
      rationale: "Multiple recent values are above the typical target range.",
    });
  }

  const abnormalBp = params.systolicBp.filter((p) => p.value >= 140).length;
  if (abnormalBp >= 2) {
    flags.push({
      message: "Blood pressure pattern needs attention and suggested review.",
      severity: "warning",
      rationale: "Repeated elevated systolic readings were observed.",
    });
  }

  const prescriptions = params.records.filter((r) => r.type === "prescription").sort((a, b) => +new Date(a.date) - +new Date(b.date));
  if (prescriptions.length >= 2) {
    const last = new Date(prescriptions[prescriptions.length - 1].date).getTime();
    const prev = new Date(prescriptions[prescriptions.length - 2].date).getTime();
    const gapDays = Math.round((last - prev) / (1000 * 60 * 60 * 24));
    if (gapDays >= 90) {
      flags.push({
        message: "Medication adherence needs attention (timeline gap observed).",
        severity: "warning",
        rationale: "A longer-than-usual gap between prescription records may indicate missed refills.",
      });
    }
  }

  const notes = params.records.filter((r) => r.type === "clinical_note");
  const repeatedKeywords = ["headache", "fever", "fatigue", "dizziness", "cough", "pain"];
  const hitCount = repeatedKeywords
    .map((kw) => ({ kw, n: notes.filter((n) => (n.description || "").toLowerCase().includes(kw)).length }))
    .sort((a, b) => b.n - a.n)[0];
  if (hitCount && hitCount.n >= 2) {
    flags.push({
      message: `Repeated symptoms observed in records ("${hitCount.kw}") – suggested review.`,
      severity: "info",
      rationale: "Similar symptom keywords appear multiple times in recent notes.",
    });
  }

  if (flags.length === 0) {
    flags.push({
      message: "No strong attention flags detected from available public records.",
      severity: "info",
      rationale: "Limited structured data was available for trend/risk heuristics.",
    });
  }

  return flags;
}

export const ClinicalInsightPanel: React.FC<{ patient: PatientProfile; records: HealthRecord[] }> = ({ patient, records }) => {
  const trends = useMemo(() => {
    const bloodSugar = extractTrend(records, ["hba1c", "blood_sugar", "glucose"]);
    const systolicBp = extractTrend(records, ["systolic_bp", "bp_systolic"]);
    const diastolicBp = extractTrend(records, ["diastolic_bp", "bp_diastolic"]);

    const flags = buildAttentionFlags({ records, bloodSugar, systolicBp });
    return { bloodSugar, systolicBp, diastolicBp, flags };
  }, [records]);

  return (
    <div className="space-y-4">
      <Card className="border-2 border-primary bg-gradient-to-br from-primary/5 to-primary/10">
        <CardContent className="p-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-foreground">Clinical Insight Panel</h3>
                <Badge className="bg-primary/20 text-primary text-[10px]">Primary</Badge>
              </div>
              <p className="text-xs text-muted-foreground">AI-assisted summary for clinical awareness, not diagnosis.</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card variant="elevated">
        <CardContent className="p-4">
          <h4 className="font-medium text-foreground mb-3">Patient Overview</h4>
          <div className="grid grid-cols-2 gap-4">
            <OverviewItem label="Age" value={patient.age ? `${patient.age} years` : "N/A"} />
            <OverviewItem label="Gender" value={patient.gender || "N/A"} />
            <OverviewItem label="Chronic Conditions" value={patient.chronicConditions?.join(", ") || "None recorded"} span />
            <OverviewItem label="Allergies" value={patient.allergies?.join(", ") || "None recorded"} span />
            <OverviewItem label="Ongoing Medications" value={patient.ongoingMedications?.join(", ") || "None recorded"} span />
          </div>
        </CardContent>
      </Card>

      <Card variant="elevated">
        <CardContent className="p-4">
          <h4 className="font-medium text-foreground mb-3">Key Medical Trends</h4>
          
          {/* Legend */}
          <div className="flex flex-wrap items-center gap-4 mb-4 text-xs">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-success" />
              <span className="text-muted-foreground">Normal</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-warning" />
              <span className="text-muted-foreground">Borderline</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-destructive" />
              <span className="text-muted-foreground">High</span>
            </div>
          </div>

          <div className="space-y-5">
            <TrendBlock
              title="Blood Sugar Trend"
              subtitle="mg/dL (converted from mmol/L × 18)"
              points={trends.bloodSugar}
              yUnit="mg/dL"
              normalMin={70}
              normalMax={125}
              warnMax={180}
              dangerMin={180}
              isSugar
            />

            <TrendBlock
              title="Blood Pressure Trend"
              subtitle="Systolic (mmHg)"
              points={trends.systolicBp}
              yUnit="mmHg"
              normalMin={90}
              normalMax={120}
              warnMax={139}
              dangerMin={140}
            />
          </div>
        </CardContent>
      </Card>

      <Card variant="elevated">
        <CardContent className="p-4">
          <h4 className="font-medium text-foreground mb-3">AI-Generated Attention Flags (Non-diagnostic)</h4>
          <div className="space-y-2">
            {trends.flags.map((f, idx) => (
              <FlagItem key={idx} flag={f} />
            ))}
          </div>
          <div className="mt-4 pt-3 border-t border-border">
            <p className="text-[10px] text-muted-foreground">
              Outputs are explainable pattern indicators only ("may indicate", "needs attention", "suggested review"). No diagnosis or treatment advice.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

const OverviewItem: React.FC<{ label: string; value: string; span?: boolean }> = ({ label, value, span }) => (
  <div className={span ? "col-span-2" : ""}>
    <p className="text-[10px] text-muted-foreground uppercase tracking-wide">{label}</p>
    <p className="text-sm text-foreground">{value}</p>
  </div>
);

// Custom tooltip component for medical context
const CustomTooltip: React.FC<{
  active?: boolean;
  payload?: any[];
  label?: string;
  yUnit?: string;
  normalMin?: number;
  normalMax?: number;
  warnMax?: number;
}> = ({ active, payload, label, yUnit, normalMin, normalMax, warnMax }) => {
  if (!active || !payload || !payload.length) return null;

  const value = payload[0].value;
  const rawDate = payload[0].payload.rawDate;
  const color = getValueColor(value, normalMin, normalMax, warnMax);

  let status = "Normal";
  let statusColor = "text-success";
  if (normalMax !== undefined && warnMax !== undefined && value > normalMax && value <= warnMax) {
    status = "Borderline";
    statusColor = "text-warning";
  } else if (normalMax !== undefined && value > (warnMax ?? normalMax)) {
    status = "High";
    statusColor = "text-destructive";
  } else if (normalMin !== undefined && value < normalMin) {
    status = "Low";
    statusColor = "text-warning";
  }

  const formattedDate = rawDate
    ? new Date(rawDate).toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : label;

  return (
    <div className="bg-background border border-border rounded-xl shadow-lg p-3 min-w-[140px]">
      <p className="text-xs text-muted-foreground mb-1">{formattedDate}</p>
      <div className="flex items-center gap-2">
        <span
          className="w-2.5 h-2.5 rounded-full"
          style={{ backgroundColor: color }}
        />
        <span className="text-sm font-semibold text-foreground">
          {value} {yUnit}
        </span>
      </div>
      <p className={`text-xs mt-1 font-medium ${statusColor}`}>{status}</p>
    </div>
  );
};

// Custom dot component with color based on value
const ColoredDot: React.FC<any> = (props) => {
  const { cx, cy, payload, normalMin, normalMax, warnMax } = props;
  if (cx === undefined || cy === undefined) return null;

  const color = getValueColor(payload.value, normalMin, normalMax, warnMax);

  return (
    <circle
      cx={cx}
      cy={cy}
      r={5}
      fill={color}
      stroke="hsl(var(--background))"
      strokeWidth={2}
      className="drop-shadow-sm"
    />
  );
};

const TrendBlock: React.FC<{
  title: string;
  subtitle?: string;
  points: TrendPoint[];
  yUnit?: string;
  normalMin?: number;
  normalMax?: number;
  warnMax?: number;
  dangerMin?: number;
  isSugar?: boolean;
}> = ({ title, subtitle, points, yUnit, normalMin, normalMax, warnMax, dangerMin, isSugar }) => {
  // Convert mmol/L to mg/dL for blood sugar if needed (demo data is in mmol/L)
  const processedPoints = useMemo(() => {
    if (!isSugar) return points;
    return points.map((p) => ({
      ...p,
      value: Math.round(p.value * 18), // mmol/L to mg/dL conversion
    }));
  }, [points, isSugar]);

  // Calculate Y-axis domain with padding
  const yDomain = useMemo(() => {
    if (processedPoints.length < 2) return [0, 100];
    const values = processedPoints.map((p) => p.value);
    const min = Math.min(...values);
    const max = Math.max(...values);
    const padding = (max - min) * 0.15 || 20;
    return [
      Math.max(0, Math.floor((min - padding) / 10) * 10),
      Math.ceil((max + padding) / 10) * 10,
    ];
  }, [processedPoints]);

  // Calculate appropriate tick values
  const yTicks = useMemo(() => {
    const [min, max] = yDomain;
    const range = max - min;
    const step = range <= 50 ? 10 : range <= 100 ? 20 : 40;
    const ticks: number[] = [];
    for (let v = min; v <= max; v += step) {
      ticks.push(v);
    }
    return ticks;
  }, [yDomain]);

  return (
    <div className="rounded-xl border border-border/60 bg-gradient-to-br from-background to-muted/20 p-4">
      <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 mb-3">
        <div>
          <p className="text-sm font-semibold text-foreground">{title}</p>
          {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
        </div>
        <div className="text-[10px] text-muted-foreground bg-muted/50 px-2 py-0.5 rounded-full">
          Tap points for details
        </div>
      </div>

      {processedPoints.length < 2 ? (
        <div className="rounded-lg bg-muted/40 p-4 text-sm text-muted-foreground text-center">
          Insufficient structured data for charting.
        </div>
      ) : (
        <div className="h-52 sm:h-56">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={processedPoints}
              margin={{ top: 10, right: 10, left: -10, bottom: 5 }}
            >
              <defs>
                <linearGradient id="lineGradient" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="hsl(var(--primary))" />
                  <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0.6} />
                </linearGradient>
              </defs>
              <CartesianGrid
                stroke="hsl(var(--border))"
                strokeOpacity={0.3}
                strokeDasharray="4 4"
                vertical={false}
              />
              {/* Reference areas for zones */}
              {typeof normalMin === "number" && typeof normalMax === "number" && (
                <ReferenceArea
                  y1={normalMin}
                  y2={normalMax}
                  fill="hsl(var(--success))"
                  fillOpacity={0.1}
                  label={{
                    value: "Normal",
                    position: "insideTopRight",
                    fill: "hsl(var(--success))",
                    fontSize: 10,
                    opacity: 0.8,
                  }}
                />
              )}
              {typeof normalMax === "number" && typeof warnMax === "number" && (
                <ReferenceArea
                  y1={normalMax}
                  y2={warnMax}
                  fill="hsl(var(--warning))"
                  fillOpacity={0.1}
                />
              )}
              {typeof dangerMin === "number" && (
                <ReferenceArea
                  y1={dangerMin}
                  y2={yDomain[1]}
                  fill="hsl(var(--destructive))"
                  fillOpacity={0.08}
                />
              )}
              {/* Reference line for danger threshold */}
              {typeof dangerMin === "number" && (
                <ReferenceLine
                  y={dangerMin}
                  stroke="hsl(var(--destructive))"
                  strokeDasharray="6 3"
                  strokeOpacity={0.6}
                />
              )}
              <XAxis
                dataKey="date"
                tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 10 }}
                tickLine={false}
                axisLine={{ stroke: "hsl(var(--border))", strokeOpacity: 0.5 }}
                interval="preserveStartEnd"
                angle={-20}
                textAnchor="end"
                height={40}
              />
              <YAxis
                tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 10 }}
                tickLine={false}
                axisLine={false}
                width={45}
                domain={yDomain}
                ticks={yTicks}
                tickFormatter={(v) => `${v}`}
                label={{
                  value: yUnit,
                  angle: -90,
                  position: "insideLeft",
                  offset: 10,
                  style: { fill: "hsl(var(--muted-foreground))", fontSize: 10 },
                }}
              />
              <Tooltip
                content={
                  <CustomTooltip
                    yUnit={yUnit}
                    normalMin={normalMin}
                    normalMax={normalMax}
                    warnMax={warnMax}
                  />
                }
                cursor={{
                  stroke: "hsl(var(--primary))",
                  strokeOpacity: 0.3,
                  strokeWidth: 1,
                  strokeDasharray: "4 4",
                }}
              />
              <Line
                type="monotone"
                dataKey="value"
                stroke="url(#lineGradient)"
                strokeWidth={2.5}
                dot={
                  <ColoredDot
                    normalMin={normalMin}
                    normalMax={normalMax}
                    warnMax={warnMax}
                  />
                }
                activeDot={{
                  r: 7,
                  stroke: "hsl(var(--background))",
                  strokeWidth: 3,
                  className: "drop-shadow-md",
                }}
                animationDuration={800}
                animationEasing="ease-out"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};

const FlagItem: React.FC<{ flag: AttentionFlag }> = ({ flag }) => {
  const colors = {
    info: "bg-primary/10 border-primary/20 text-primary",
    warning: "bg-warning/10 border-warning/20 text-warning",
    attention: "bg-accent/10 border-accent/20 text-accent",
  }[flag.severity];

  return (
    <div className={`p-3 rounded-lg border ${colors}`}>
      <p className="text-sm font-medium">{flag.message}</p>
      <p className="text-xs opacity-90 mt-1">Why: {flag.rationale}</p>
    </div>
  );
};
