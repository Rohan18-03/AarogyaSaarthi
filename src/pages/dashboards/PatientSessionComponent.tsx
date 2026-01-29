import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { SearchIcon, FileTextIcon, EyeIcon, ChevronRightIcon, LogOutIcon } from '@/components/icons/HealthcareIcons';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

// Mock data constants
export const MOCK_PATIENT_RECORDS = [
  { id: 1, type: 'Lab Report', title: 'Blood Test - Diabetes Screening', date: '2026-01-22', doctor: 'Dr. Asha Patel', summary: 'Fasting glucose elevated at 145 mg/dL. HbA1c at 7.2%. Kidney function normal.', trend: 'up' as const },
  { id: 2, type: 'Prescription', title: 'Diabetes Management', date: '2026-01-20', doctor: 'Dr. Asha Patel', summary: 'Metformin 500mg BD prescribed. Continue Atorvastatin for cholesterol control.', trend: 'stable' as const },
  { id: 3, type: 'Imaging', title: 'Chest X-Ray', date: '2026-01-18', doctor: 'Dr. Rajesh Kumar', summary: 'Heart and lungs appear normal. No acute findings.', trend: 'stable' as const },
  { id: 4, type: 'Consultation', title: 'Follow-up Visit', date: '2026-01-15', doctor: 'Dr. Asha Patel', summary: 'Patient reports improved compliance with medication. Blood pressure controlled at 130/80.', trend: 'down' as const },
  { id: 5, type: 'Lab Report', title: 'Lipid Profile', date: '2026-01-10', doctor: 'Dr. Asha Patel', summary: 'Total cholesterol 220. LDL elevated. Continue statin therapy.', trend: 'stable' as const },
  { id: 6, type: 'Imaging', title: 'Ultrasound Abdomen', date: '2026-01-05', doctor: 'Dr. Rajesh Kumar', summary: 'Fatty liver grade 1. Kidneys normal. Pancreas normal.', trend: 'stable' as const },
];

export const MOCK_MEDICAL_TRENDS = [
  { month: 'Dec', bloodSugar: 140, bloodPressure: '135/85', weight: 78 },
  { month: 'Nov', bloodSugar: 142, bloodPressure: '138/88', weight: 79 },
  { month: 'Oct', bloodSugar: 148, bloodPressure: '140/90', weight: 80 },
  { month: 'Sep', bloodSugar: 152, bloodPressure: '142/92', weight: 81 },
  { month: 'Aug', bloodSugar: 155, bloodPressure: '145/95', weight: 82 },
];

export const AI_ATTENTION_FLAGS = [
  { id: 1, severity: 'high' as const, title: 'Blood Sugar Trend', description: 'Fasting glucose showing upward trend. Consider medication adjustment.', icon: '⚠️' },
  { id: 2, severity: 'medium' as const, title: 'Medication Compliance', description: 'Recent improvement noted. Continue current regimen.', icon: '📋' },
  { id: 3, severity: 'medium' as const, title: 'Preventive Care', description: 'Due for annual health screening. Schedule preventive checkup.', icon: '🔍' },
];

interface PatientSessionViewProps {
  patient: any;
  onClose: () => void;
}

export const PatientSessionView: React.FC<PatientSessionViewProps> = ({ patient, onClose }) => {
  const [sessionTimeLeft, setSessionTimeLeft] = useState(30 * 60);
  const [activeView, setActiveView] = useState<'insights' | 'records' | 'summarizer'>('insights');
  const [selectedRecordType, setSelectedRecordType] = useState<string>('All');
  const [expandedRecord, setExpandedRecord] = useState<number | null>(null);
  const [fullRecordModal, setFullRecordModal] = useState<any | null>(null);
  const [showAnalytics, setShowAnalytics] = useState(false);
  const { toast } = useToast();

  // Simple PDF generation function (generates downloadable text-based PDF)
  const generatePDF = (filename: string, content: string) => {
    const element = document.createElement('a');
    const file = new Blob([content], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = filename;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
    toast({ title: 'Download successful', description: `${filename} has been downloaded` });
  };

  React.useEffect(() => {
    const interval = setInterval(() => {
      setSessionTimeLeft(prev => {
        if (prev <= 0) {
          clearInterval(interval);
          toast({ title: 'Session Expired', description: 'Your 30-minute session has ended', variant: 'destructive' });
          onClose();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [onClose, toast]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const filteredRecords = selectedRecordType === 'All' 
    ? MOCK_PATIENT_RECORDS 
    : MOCK_PATIENT_RECORDS.filter(r => r.type === selectedRecordType);

  const recordTypes = ['All', ...new Set(MOCK_PATIENT_RECORDS.map(r => r.type))];

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Session Header with Timer */}
      <div className="flex items-center justify-between gap-2 p-3 sm:p-4 bg-gradient-to-r from-success/10 to-primary/10 rounded-lg border border-success/30">
        <div>
          <p className="text-xs sm:text-sm font-semibold text-foreground">Active Session</p>
          <p className="text-xs text-muted-foreground">Doctor-Patient consultation in progress</p>
        </div>
        <div className="text-right">
          <p className={`text-lg sm:text-2xl font-bold font-mono ${sessionTimeLeft < 300 ? 'text-destructive' : 'text-success'}`}>
            {formatTime(sessionTimeLeft)}
          </p>
          <p className="text-xs text-muted-foreground">Time remaining</p>
        </div>
      </div>

      {/* Patient Basic Info Card */}
      <Card variant="elevated">
        <CardContent className="p-3 sm:p-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
            <div className="col-span-2 sm:col-span-1">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-primary/30 to-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-primary font-bold text-lg">{patient.name[0]}</span>
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-foreground text-sm">{patient.name}</p>
                  <p className="text-xs text-primary font-mono">{patient.healthId}</p>
                </div>
              </div>
            </div>
            <div className="text-xs">
              <p className="text-muted-foreground font-medium">Age</p>
              <p className="font-semibold text-foreground">52 years</p>
            </div>
            <div className="text-xs">
              <p className="text-muted-foreground font-medium">Blood Group</p>
              <p className="font-semibold text-foreground">O+</p>
            </div>
            <div className="text-xs">
              <p className="text-muted-foreground font-medium">Gender</p>
              <p className="font-semibold text-foreground">Male</p>
            </div>
            <div className="text-xs col-span-2 sm:col-span-1">
              <p className="text-muted-foreground font-medium">Allergies</p>
              <p className="font-semibold text-foreground text-destructive">Sulfa drugs</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Ongoing Medications */}
      <Card variant="elevated">
        <CardContent className="p-3 sm:p-4">
          <p className="font-semibold text-foreground text-sm mb-2">Ongoing Medications</p>
          <div className="space-y-1">
            <p className="text-xs text-foreground">• Metformin 500mg BD</p>
            <p className="text-xs text-foreground">• Atorvastatin 10mg HS</p>
          </div>
        </CardContent>
      </Card>

      {/* View Selection Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        <Button
          variant={activeView === 'insights' ? 'gradient' : 'outline'}
          size="sm"
          className="whitespace-nowrap text-xs sm:text-sm"
          onClick={() => setActiveView('insights')}
        >
          Clinical Insights
        </Button>
        <Button
          variant={activeView === 'summarizer' ? 'gradient' : 'outline'}
          size="sm"
          className="whitespace-nowrap text-xs sm:text-sm"
          onClick={() => setActiveView('summarizer')}
        >
          AI Summarizer
        </Button>
        <Button
          variant={activeView === 'records' ? 'gradient' : 'outline'}
          size="sm"
          className="whitespace-nowrap text-xs sm:text-sm"
          onClick={() => setActiveView('records')}
        >
          Full Records
        </Button>
      </div>

      {/* Clinical Insights View */}
      {activeView === 'insights' && (
        <div className="space-y-3">
          {/* AI Attention Flags */}
          <div>
            <p className="text-xs font-semibold text-muted-foreground uppercase mb-2">🚨 AI Attention Flags</p>
            <div className="space-y-2">
              {AI_ATTENTION_FLAGS.map(flag => (
                <div key={flag.id} className={`p-2 sm:p-3 rounded-lg border backdrop-blur-sm transition-all hover:shadow-md ${
                  flag.severity === 'high' ? 'bg-gradient-to-r from-destructive/10 to-destructive/5 border-destructive/40 shadow-sm' : 'bg-gradient-to-r from-warning/10 to-warning/5 border-warning/40 shadow-sm'
                }`}>
                  <div className="flex gap-2">
                    <span className="text-xl flex-shrink-0 animate-pulse">{flag.icon}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-xs sm:text-sm font-bold text-foreground">{flag.title}</p>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
                          flag.severity === 'high' ? 'bg-destructive/20 text-destructive' : 'bg-warning/20 text-warning'
                        }`}>{flag.severity.toUpperCase()}</span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">{flag.description}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Medical Trends - Interactive Charts */}
          <Card variant="elevated" className="overflow-hidden">
            <CardContent className="p-3 sm:p-4 space-y-4">
              <div>
                <p className="text-xs font-semibold text-muted-foreground uppercase mb-3">📊 Blood Sugar Trend</p>
                <div className="bg-gradient-to-br from-primary/5 to-primary/0 rounded-lg p-2 sm:p-3 border border-primary/20">
                  <ResponsiveContainer width="100%" height={220}>
                    <LineChart data={MOCK_MEDICAL_TRENDS}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                      <XAxis dataKey="month" stroke="#666" style={{ fontSize: '12px' }} />
                      <YAxis stroke="#666" style={{ fontSize: '12px' }} domain={[120, 160]} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #444', borderRadius: '8px' }}
                        labelStyle={{ color: '#fff' }}
                        formatter={(value) => [`${value} mg/dL`, 'Blood Sugar']}
                      />
                      <Legend wrapperStyle={{ fontSize: '12px' }} />
                      <Line 
                        type="monotone" 
                        dataKey="bloodSugar" 
                        stroke="#ef4444" 
                        strokeWidth={3}
                        dot={{ fill: '#ef4444', r: 5 }}
                        activeDot={{ r: 7 }}
                        isAnimationActive={true}
                        name="Blood Sugar (mg/dL)"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                  <div className="mt-2 p-2 bg-destructive/10 rounded border border-destructive/20 text-xs">
                    <p className="font-semibold text-destructive">⚠️ Upward Trend Alert</p>
                    <p className="text-muted-foreground text-xs mt-1">Blood sugar rising from 155 → 140 mg/dL. Current level 140 mg/dL (HIGH)</p>
                  </div>
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-muted-foreground uppercase mb-3">❤️ Blood Pressure Trend</p>
                <div className="bg-gradient-to-br from-warning/5 to-warning/0 rounded-lg p-2 sm:p-3 border border-warning/20">
                  <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={MOCK_MEDICAL_TRENDS}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                      <XAxis dataKey="month" stroke="#666" style={{ fontSize: '12px' }} />
                      <YAxis stroke="#666" style={{ fontSize: '12px' }} domain={[120, 150]} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #444', borderRadius: '8px' }}
                        labelStyle={{ color: '#fff' }}
                      />
                      <Bar dataKey="bloodSugar" fill="#f59e0b" name="Systolic (mmHg)" />
                    </BarChart>
                  </ResponsiveContainer>
                  <div className="mt-2 p-2 bg-warning/10 rounded border border-warning/20 text-xs">
                    <p className="font-semibold text-warning">ℹ️ Status</p>
                    <p className="text-muted-foreground text-xs mt-1">Currently: 130/80 (Well-controlled) • Previous: 135/85 • Trend: Improving</p>
                  </div>
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-muted-foreground uppercase mb-3">⚖️ Weight Trend</p>
                <div className="bg-gradient-to-br from-success/5 to-success/0 rounded-lg p-2 sm:p-3 border border-success/20">
                  <ResponsiveContainer width="100%" height={180}>
                    <LineChart data={MOCK_MEDICAL_TRENDS}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                      <XAxis dataKey="month" stroke="#666" style={{ fontSize: '12px' }} />
                      <YAxis stroke="#666" style={{ fontSize: '12px' }} domain={[75, 83]} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #444', borderRadius: '8px' }}
                        labelStyle={{ color: '#fff' }}
                        formatter={(value) => [`${value} kg`, 'Weight']}
                      />
                      <Legend wrapperStyle={{ fontSize: '12px' }} />
                      <Line 
                        type="monotone" 
                        dataKey="weight" 
                        stroke="#10b981" 
                        strokeWidth={3}
                        dot={{ fill: '#10b981', r: 5 }}
                        activeDot={{ r: 7 }}
                        name="Weight (kg)"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                  <div className="mt-2 p-2 bg-success/10 rounded border border-success/20 text-xs">
                    <p className="font-semibold text-success">✓ Good Progress</p>
                    <p className="text-muted-foreground text-xs mt-1">Weight decreased from 82 → 78 kg. Loss of 4kg over 5 months. Excellent!</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* AI Summarizer View */}
      {activeView === 'summarizer' && (
        <div className="space-y-3">
          <div>
            <p className="text-xs font-semibold text-muted-foreground uppercase mb-3">🤖 AI-Powered Patient Summary</p>
            
            {/* Patient Overview - Eye Catchy Design */}
            <div className="relative overflow-hidden rounded-xl mb-3">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-600 via-cyan-500 to-teal-400 opacity-15"></div>
              <div className="relative bg-gradient-to-br from-primary/10 to-blue-500/5 border-2 border-primary/30 rounded-xl p-4 sm:p-5 shadow-lg backdrop-blur-sm">
                <div className="flex items-start gap-3 mb-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-blue-600 flex items-center justify-center flex-shrink-0">
                    <span className="text-white text-lg font-bold">👤</span>
                  </div>
                  <div>
                    <p className="text-sm sm:text-base font-bold text-foreground">Patient Profile Overview</p>
                    <p className="text-xs text-muted-foreground">AI-Generated Summary</p>
                  </div>
                </div>
                <div className="space-y-2">
                  <p className="text-sm sm:text-base text-foreground leading-relaxed font-medium">
                    <span className="text-primary font-bold">52-year-old Male</span> with <span className="text-primary font-bold">Type 2 Diabetes Mellitus</span> and <span className="text-primary font-bold">Hyperlipidemia</span>
                  </p>
                  <p className="text-xs sm:text-sm text-foreground leading-relaxed">
                    Currently managed with <span className="bg-blue-500/20 px-2 py-1 rounded font-semibold">Metformin 500mg BD</span> and <span className="bg-blue-500/20 px-2 py-1 rounded font-semibold">Atorvastatin 10mg</span>. 
                  </p>
                  <div className="grid grid-cols-2 gap-2 pt-2">
                    <div className="bg-white/5 rounded-lg p-2 border border-primary/20">
                      <p className="text-xs text-muted-foreground font-semibold">Glucose Level</p>
                      <p className="text-sm font-bold text-primary">145 mg/dL</p>
                      <p className="text-xs text-destructive">⚠️ HIGH</p>
                    </div>
                    <div className="bg-white/5 rounded-lg p-2 border border-success/20">
                      <p className="text-xs text-muted-foreground font-semibold">HbA1c</p>
                      <p className="text-sm font-bold text-success">7.2%</p>
                      <p className="text-xs text-muted-foreground">Fair control</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Key Clinical Insights - Highlighted */}
            <div className="bg-gradient-to-br from-amber-500/10 to-orange-500/5 border-2 border-amber-500/40 rounded-xl p-4 sm:p-5 shadow-md">
              <div className="flex items-start gap-3 mb-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center flex-shrink-0">
                  <span className="text-white text-lg font-bold">⭐</span>
                </div>
                <div>
                  <p className="text-sm sm:text-base font-bold text-foreground">Critical Insights</p>
                  <p className="text-xs text-muted-foreground">Key findings from latest records</p>
                </div>
              </div>
              <ul className="space-y-2">
                <li className="flex gap-2 items-start">
                  <span className="text-lg flex-shrink-0">📈</span>
                  <span className="text-xs sm:text-sm text-foreground"><span className="font-bold">Blood Sugar Escalation:</span> Rising from 155 → 140 mg/dL. Requires medication adjustment or lifestyle intervention.</span>
                </li>
                <li className="flex gap-2 items-start">
                  <span className="text-lg flex-shrink-0">💪</span>
                  <span className="text-xs sm:text-sm text-foreground"><span className="font-bold">Excellent Compliance:</span> 100% medication adherence demonstrated. Positive patient engagement.</span>
                </li>
                <li className="flex gap-2 items-start">
                  <span className="text-lg flex-shrink-0">⚠️</span>
                  <span className="text-xs sm:text-sm text-foreground"><span className="font-bold">Fatty Liver (Grade 1):</span> Recommend intensive lifestyle modifications - diet and exercise program.</span>
                </li>
                <li className="flex gap-2 items-start">
                  <span className="text-lg flex-shrink-0">✓</span>
                  <span className="text-xs sm:text-sm text-foreground"><span className="font-bold">Positive Trend:</span> Weight loss of 4kg over 5 months. BP well-controlled at 130/80.</span>
                </li>
              </ul>
            </div>

            {/* Recommendations Box */}
            <div className="bg-gradient-to-br from-green-500/10 to-emerald-500/5 border-2 border-green-500/40 rounded-xl p-4 sm:p-5 shadow-md">
              <div className="flex items-start gap-3 mb-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center flex-shrink-0">
                  <span className="text-white text-lg font-bold">💡</span>
                </div>
                <div>
                  <p className="text-sm sm:text-base font-bold text-foreground">AI Recommendations</p>
                  <p className="text-xs text-muted-foreground">Suggested clinical actions</p>
                </div>
              </div>
              <ul className="space-y-1.5">
                <li className="flex gap-2 items-start text-xs sm:text-sm">
                  <span className="text-green-600 font-bold text-lg leading-none">→</span>
                  <span className="text-foreground">Increase Metformin dosage or add second antidiabetic agent</span>
                </li>
                <li className="flex gap-2 items-start text-xs sm:text-sm">
                  <span className="text-green-600 font-bold text-lg leading-none">→</span>
                  <span className="text-foreground">Refer to nutritionist for fatty liver management</span>
                </li>
                <li className="flex gap-2 items-start text-xs sm:text-sm">
                  <span className="text-green-600 font-bold text-lg leading-none">→</span>
                  <span className="text-foreground">Schedule annual preventive health screening</span>
                </li>
                <li className="flex gap-2 items-start text-xs sm:text-sm">
                  <span className="text-green-600 font-bold text-lg leading-none">→</span>
                  <span className="text-foreground">Follow-up appointment in 6 weeks</span>
                </li>
              </ul>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2 pt-2">
              <Button 
                variant="gradient" 
                size="sm" 
                className="flex-1 gap-2 h-10 text-xs sm:text-sm shadow-lg hover:shadow-xl transition-shadow"
                onClick={() => {
                  const reportContent = `
=====================================
AI COMPREHENSIVE PATIENT REPORT
Generated: ${new Date().toLocaleDateString()}
=====================================

PATIENT INFORMATION
Name: ${patient.name}
Age: 52 years
Gender: Male
Blood Group: O+
Health ID: ${patient.healthId}
Allergies: Sulfa drugs

DIAGNOSIS SUMMARY
- Type 2 Diabetes Mellitus (Primary)
- Hyperlipidemia (Secondary)
- Fatty Liver Grade 1 (Tertiary)

CURRENT MEDICATIONS
1. Metformin 500mg - Twice daily (Morning & Evening)
2. Atorvastatin 10mg - At bedtime

VITAL SIGNS & LAB VALUES
Fasting Glucose: 145 mg/dL (High) - Requires attention
HbA1c: 7.2% (Fair control)
Blood Pressure: 130/80 mmHg (Well-controlled)
Weight: 78 kg
Creatinine: 0.9 mg/dL (Normal)
eGFR: >90 mL/min (Normal kidney function)

CLINICAL ASSESSMENT
52-year-old male patient presenting with Type 2 Diabetes Mellitus and Hyperlipidemia, currently managed with Metformin and Atorvastatin. Recent lab work shows fasting glucose at 145 mg/dL with HbA1c at 7.2%, indicating fair glycemic control. Kidney function tests are within normal limits.

KEY FINDINGS
1. Blood Sugar Escalation: Rising from 155 → 140 mg/dL. Requires medication adjustment or lifestyle intervention.
2. Excellent Medication Compliance: 100% medication adherence demonstrated. Positive patient engagement.
3. Fatty Liver Detection: Grade 1 fatty liver noted on imaging. Recommend intensive lifestyle modifications.
4. Positive Weight Trend: Loss of 4kg over 5 months with improved blood pressure control.

CLINICAL RECOMMENDATIONS
1. Increase Metformin dosage or add second antidiabetic agent (GLP-1 agonist or SGLT2 inhibitor)
2. Refer to nutritionist for fatty liver management and dietary counseling
3. Schedule annual preventive health screening
4. Follow-up appointment in 6 weeks for re-evaluation

LIFESTYLE MODIFICATIONS ADVISED
- Monitor blood sugar levels regularly (maintain glucose log)
- Reduce dietary sugar intake, increase fiber consumption
- Perform 30 minutes moderate exercise daily, 5 days per week
- Maintain healthy weight through balanced diet
- Limit alcohol consumption
- Stress management and regular sleep schedule

MEDICATIONS CONTINUATION PLAN
- Continue Metformin 500mg BD for diabetes management
- Continue Atorvastatin 10mg HS for cholesterol control
- Monitor for any adverse effects or drug interactions

FOLLOW-UP SCHEDULE
Next Visit: 6 weeks
Next Lab Tests: 8-12 weeks
Next Imaging: 6-12 months

DOCTOR NOTES
Patient demonstrates good understanding of disease process and medication regimen. Adherence to treatment plan is excellent. Continue current management strategy with close monitoring of glucose levels. Lifestyle modifications including dietary changes and regular exercise are strongly recommended.

Report Generated By: AI Clinical Assistant
Date: ${new Date().toLocaleDateString()}
Time: ${new Date().toLocaleTimeString()}
=====================================`;
                  generatePDF(`AI_Report_${patient.healthId}.txt`, reportContent);
                }}
              >
                <FileTextIcon className="w-4 h-4" />
                Generate AI Report
              </Button>
              <Button 
                variant="outline" 
                size="sm" 
                className="flex-1 gap-2 h-10 text-xs sm:text-sm"
                onClick={() => setShowAnalytics(!showAnalytics)}
              >
                📊 {showAnalytics ? 'Hide' : 'View'} Analytics
              </Button>
            </div>

            {/* Analytics Charts View */}
            {showAnalytics && (
              <div className="mt-4 space-y-4 border-t pt-4">
                <p className="text-xs font-semibold text-muted-foreground uppercase">📈 Advanced Analytics Dashboard</p>
                
                {/* Blood Sugar Analytics */}
                <div className="bg-gradient-to-br from-red-500/5 to-red-500/0 border border-red-500/20 rounded-xl p-3 sm:p-4">
                  <p className="text-xs sm:text-sm font-bold text-foreground mb-3">Blood Sugar Analytics (5-Month Trend)</p>
                  <ResponsiveContainer width="100%" height={250}>
                    <LineChart data={MOCK_MEDICAL_TRENDS}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                      <XAxis dataKey="month" stroke="#666" style={{ fontSize: '11px' }} />
                      <YAxis stroke="#666" style={{ fontSize: '11px' }} domain={[130, 160]} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #ef4444', borderRadius: '6px', fontSize: '12px' }}
                        labelStyle={{ color: '#fff' }}
                        formatter={(value) => [`${value} mg/dL`, 'Blood Sugar']}
                      />
                      <Legend wrapperStyle={{ fontSize: '11px' }} />
                      <Line 
                        type="monotone" 
                        dataKey="bloodSugar" 
                        stroke="#ef4444" 
                        strokeWidth={3}
                        dot={{ fill: '#ef4444', r: 5 }}
                        activeDot={{ r: 7 }}
                        name="Blood Sugar (mg/dL)"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                  <div className="mt-2 text-xs text-muted-foreground">Status: Decreasing but still HIGH • Average: 147.4 mg/dL • Target: {'>'}126 mg/dL</div>
                </div>

                {/* Weight Analytics */}
                <div className="bg-gradient-to-br from-green-500/5 to-green-500/0 border border-green-500/20 rounded-xl p-3 sm:p-4">
                  <p className="text-xs sm:text-sm font-bold text-foreground mb-3">Weight Progress Tracking</p>
                  <ResponsiveContainer width="100%" height={220}>
                    <BarChart data={MOCK_MEDICAL_TRENDS}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                      <XAxis dataKey="month" stroke="#666" style={{ fontSize: '11px' }} />
                      <YAxis stroke="#666" style={{ fontSize: '11px' }} domain={[75, 83]} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #10b981', borderRadius: '6px', fontSize: '12px' }}
                        labelStyle={{ color: '#fff' }}
                        formatter={(value) => [`${value} kg`, 'Weight']}
                      />
                      <Legend wrapperStyle={{ fontSize: '11px' }} />
                      <Bar dataKey="weight" fill="#10b981" name="Weight (kg)" />
                    </BarChart>
                  </ResponsiveContainer>
                  <div className="mt-2 text-xs text-muted-foreground">Progress: 82kg → 78kg (4kg loss) • Rate: 0.8kg/month • Status: Excellent</div>
                </div>

                {/* Health Score Gauge */}
                <div className="bg-gradient-to-br from-blue-500/5 to-blue-500/0 border border-blue-500/20 rounded-xl p-3 sm:p-4">
                  <p className="text-xs sm:text-sm font-bold text-foreground mb-3">Overall Health Score</p>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-semibold w-16">Glucose Control</span>
                      <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div className="h-full bg-yellow-500" style={{ width: '65%' }}></div>
                      </div>
                      <span className="text-xs font-semibold text-yellow-600">65%</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-semibold w-16">BP Control</span>
                      <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div className="h-full bg-green-500" style={{ width: '90%' }}></div>
                      </div>
                      <span className="text-xs font-semibold text-green-600">90%</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-semibold w-16">Medication</span>
                      <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div className="h-full bg-blue-500" style={{ width: '95%' }}></div>
                      </div>
                      <span className="text-xs font-semibold text-blue-600">95%</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-semibold w-16">Weight</span>
                      <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-500" style={{ width: '85%' }}></div>
                      </div>
                      <span className="text-xs font-semibold text-emerald-600">85%</span>
                    </div>
                  </div>
                  <div className="mt-3 p-2 bg-blue-500/10 rounded text-xs text-foreground">
                    <p className="font-semibold">Overall Score: 83.75/100 - Good Health Status</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Full Records View */}
      {activeView === 'records' && (
        <div className="space-y-3">
          {/* Record Type Filter */}
          <div className="flex gap-1 overflow-x-auto pb-1">
            {recordTypes.map(type => (
              <Button
                key={type}
                variant={selectedRecordType === type ? 'soft' : 'outline'}
                size="sm"
                className="whitespace-nowrap text-xs"
                onClick={() => setSelectedRecordType(type)}
              >
                {type}
              </Button>
            ))}
          </div>

          {/* Records List */}
          <div className="space-y-2">
            {filteredRecords.map(record => (
              <Card key={record.id} variant="interactive" className="cursor-pointer transition-all hover:shadow-lg hover:border-primary/50" onClick={() => setExpandedRecord(expandedRecord === record.id ? null : record.id)}>
                <CardContent className="p-3">
                  <div className="flex items-start gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs px-2 py-1 rounded-full font-semibold bg-primary/10 text-primary">{record.type}</span>
                        <span className={`text-xs px-2 py-1 rounded-full whitespace-nowrap font-semibold ${
                          record.trend === 'up' ? 'bg-destructive/10 text-destructive' :
                          record.trend === 'down' ? 'bg-success/10 text-success' :
                          'bg-muted text-muted-foreground'
                        }`}>
                          {record.trend === 'up' ? '📈 Up' : record.trend === 'down' ? '📉 Down' : '➡️ Stable'}
                        </span>
                      </div>
                      <p className="text-sm font-bold text-foreground mt-2">{record.title}</p>
                      <p className="text-xs text-muted-foreground mt-1">📅 {record.date} • 👨‍⚕️ {record.doctor}</p>
                    </div>
                    <span className="text-xl flex-shrink-0">{expandedRecord === record.id ? '▼' : '▶'}</span>
                  </div>
                  
                  {/* Expanded Details */}
                  {expandedRecord === record.id && (
                    <div className="mt-4 pt-4 border-t border-border space-y-3 animate-in fade-in">
                      <div>
                        <p className="text-xs font-semibold text-muted-foreground uppercase mb-2">Summary</p>
                        <p className="text-xs sm:text-sm text-foreground leading-relaxed bg-muted/50 p-3 rounded-lg">{record.summary}</p>
                      </div>
                      <div className="flex gap-2 flex-wrap">
                        <Button 
                          variant="gradient" 
                          size="sm" 
                          className="flex-1 sm:flex-auto h-9 text-xs sm:text-sm gap-2 shadow-md hover:shadow-lg"
                          onClick={(e) => {
                            e.stopPropagation();
                            setFullRecordModal(record);
                          }}
                        >
                          <EyeIcon className="w-4 h-4" />
                          View Full Details
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="flex-1 sm:flex-auto h-9 text-xs sm:text-sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            toast({ title: 'Download started', description: `${record.title} download initiated` });
                          }}
                        >
                          📥 Download
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Full Record Details Modal */}
      {fullRecordModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-end sm:items-center justify-center z-50 p-4 overflow-hidden" onClick={() => setFullRecordModal(null)}>
          <Card className="w-full sm:max-w-2xl max-h-[85vh] sm:max-h-[90vh] rounded-t-2xl sm:rounded-2xl overflow-hidden flex flex-col animate-in slide-in-from-bottom-5 sm:zoom-in-95 shadow-2xl">
            {/* Sticky Header */}
            <div className="bg-gradient-to-r from-primary/5 to-primary/0 border-b border-border p-4 sm:p-6 flex-shrink-0">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap mb-2">
                    <span className="text-xs px-3 py-1 rounded-full font-bold bg-gradient-to-r from-primary/20 to-primary/10 text-primary border border-primary/20">{fullRecordModal.type}</span>
                    <span className={`text-xs px-3 py-1 rounded-full font-bold ${
                      fullRecordModal.trend === 'up' ? 'bg-destructive/10 text-destructive' :
                      fullRecordModal.trend === 'down' ? 'bg-success/10 text-success' :
                      'bg-muted text-muted-foreground'
                    }`}>
                      {fullRecordModal.trend === 'up' ? '📈 INCREASING' : fullRecordModal.trend === 'down' ? '📉 IMPROVING' : '➡️ STABLE'}
                    </span>
                  </div>
                  <h2 className="text-lg sm:text-2xl font-bold text-foreground">{fullRecordModal.title}</h2>
                </div>
                <button 
                  onClick={() => setFullRecordModal(null)}
                  className="text-2xl text-muted-foreground hover:text-foreground transition-colors flex-shrink-0"
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Scrollable Content */}
            <CardContent className="overflow-y-auto flex-1 p-4 sm:p-6 space-y-4">
              {/* Metadata */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-3 sm:p-4 bg-muted/50 rounded-xl border border-border">
                <div>
                  <p className="text-xs text-muted-foreground font-semibold">📅 Date</p>
                  <p className="text-sm font-bold text-foreground">{fullRecordModal.date}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground font-semibold">👨‍⚕️ Doctor</p>
                  <p className="text-sm font-bold text-foreground">{fullRecordModal.doctor}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground font-semibold">📊 Status</p>
                  <p className={`text-sm font-bold ${
                    fullRecordModal.trend === 'up' ? 'text-destructive' :
                    fullRecordModal.trend === 'down' ? 'text-success' :
                    'text-muted-foreground'
                  }`}>
                    {fullRecordModal.trend === 'up' ? 'Attention Needed' : fullRecordModal.trend === 'down' ? 'Improving' : 'Stable'}
                  </p>
                </div>
              </div>

              {/* Full Content */}
              <div className="space-y-4">
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase mb-2">📋 Full Description</p>
                  <div className="bg-gradient-to-br from-primary/5 to-primary/0 border border-primary/20 rounded-xl p-4 space-y-3">
                    <p className="text-sm sm:text-base text-foreground leading-relaxed font-medium">{fullRecordModal.summary}</p>
                    
                    {/* Additional detailed information based on record type */}
                    {fullRecordModal.id === 1 && (
                      <div className="space-y-2 pt-2 border-t border-primary/20">
                        <p className="text-xs font-bold text-primary">🔬 Laboratory Values</p>
                        <ul className="text-xs sm:text-sm text-foreground space-y-1 ml-2">
                          <li>• <span className="font-semibold">Fasting Glucose:</span> 145 mg/dL (High)</li>
                          <li>• <span className="font-semibold">HbA1c:</span> 7.2% (Needs improvement)</li>
                          <li>• <span className="font-semibold">Creatinine:</span> 0.9 mg/dL (Normal)</li>
                          <li>• <span className="font-semibold">eGFR:</span> {'>'}90 mL/min (Normal)</li>
                        </ul>
                      </div>
                    )}
                    
                    {fullRecordModal.id === 2 && (
                      <div className="space-y-2 pt-2 border-t border-primary/20">
                        <p className="text-xs font-bold text-primary">💊 Prescribed Medications</p>
                        <ul className="text-xs sm:text-sm text-foreground space-y-1 ml-2">
                          <li>• <span className="font-semibold">Metformin 500mg</span> - Twice daily (Morning & Evening)</li>
                          <li>• <span className="font-semibold">Atorvastatin 10mg</span> - At bedtime</li>
                          <li>• Duration: 3 months minimum</li>
                          <li>• Follow-up: 6 weeks</li>
                        </ul>
                      </div>
                    )}
                    
                    {fullRecordModal.id === 3 && (
                      <div className="space-y-2 pt-2 border-t border-primary/20">
                        <p className="text-xs font-bold text-primary">🫁 Imaging Findings</p>
                        <ul className="text-xs sm:text-sm text-foreground space-y-1 ml-2">
                          <li>• <span className="font-semibold">Cardiac Silhouette:</span> Within normal limits</li>
                          <li>• <span className="font-semibold">Lungs:</span> Clear, no infiltrates</li>
                          <li>• <span className="font-semibold">Mediastinum:</span> No abnormality</li>
                          <li>• Impression: No acute cardiopulmonary disease</li>
                        </ul>
                      </div>
                    )}
                  </div>
                </div>

                {/* Clinical Notes */}
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase mb-2">📝 Clinical Notes</p>
                  <div className="bg-gradient-to-br from-amber-500/5 to-amber-500/0 border border-amber-500/20 rounded-xl p-4 text-xs sm:text-sm text-foreground leading-relaxed">
                    <p>Patient demonstrates good understanding of disease process and medication regimen. Adherence to treatment plan is excellent. Continue current management strategy with close monitoring of glucose levels. Lifestyle modifications including dietary changes and regular exercise are strongly recommended.</p>
                  </div>
                </div>

                {/* Recommendations */}
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase mb-2">💡 Doctor Recommendations</p>
                  <div className="bg-gradient-to-br from-green-500/5 to-green-500/0 border border-green-500/20 rounded-xl p-4 space-y-2">
                    <ul className="text-xs sm:text-sm text-foreground space-y-2">
                      <li className="flex gap-2">
                        <span className="text-green-600 font-bold">✓</span>
                        <span>Monitor blood sugar levels regularly, maintain a glucose log</span>
                      </li>
                      <li className="flex gap-2">
                        <span className="text-green-600 font-bold">✓</span>
                        <span>Reduce dietary sugar intake, increase fiber consumption</span>
                      </li>
                      <li className="flex gap-2">
                        <span className="text-green-600 font-bold">✓</span>
                        <span>Perform 30 minutes moderate exercise daily, 5 days per week</span>
                      </li>
                      <li className="flex gap-2">
                        <span className="text-green-600 font-bold">✓</span>
                        <span>Schedule follow-up appointment in 6 weeks for re-evaluation</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </CardContent>

            {/* Sticky Footer with Buttons */}
            <div className="border-t border-border bg-gradient-to-r from-muted/50 to-muted/0 p-4 sm:p-6 flex-shrink-0">
              <div className="flex flex-col gap-2">
                <div className="flex gap-2 flex-wrap">
                  <Button 
                    variant="gradient" 
                    className="flex-1 sm:flex-auto gap-2 h-10 shadow-lg hover:shadow-xl text-xs sm:text-sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      const recordContent = `
MEDICAL RECORD DOCUMENT
========================
Date Generated: ${new Date().toLocaleDateString()}
========================

RECORD TITLE: ${fullRecordModal.title}
RECORD TYPE: ${fullRecordModal.type}
DATE OF RECORD: ${fullRecordModal.date}
ATTENDING DOCTOR: ${fullRecordModal.doctor}
RECORD STATUS: ${fullRecordModal.trend === 'up' ? 'Attention Needed' : fullRecordModal.trend === 'down' ? 'Improving' : 'Stable'}

RECORD SUMMARY:
${fullRecordModal.summary}

${fullRecordModal.id === 1 ? `
LABORATORY VALUES:
- Fasting Glucose: 145 mg/dL (High)
- HbA1c: 7.2% (Needs improvement)
- Creatinine: 0.9 mg/dL (Normal)
- eGFR: >90 mL/min (Normal)
` : fullRecordModal.id === 2 ? `
PRESCRIBED MEDICATIONS:
- Metformin 500mg - Twice daily (Morning & Evening)
- Atorvastatin 10mg - At bedtime
Duration: 3 months minimum
Follow-up: 6 weeks
` : fullRecordModal.id === 3 ? `
IMAGING FINDINGS:
- Cardiac Silhouette: Within normal limits
- Lungs: Clear, no infiltrates
- Mediastinum: No abnormality
Impression: No acute cardiopulmonary disease
` : ''}

CLINICAL NOTES:
Patient demonstrates good understanding of disease process. Adherence to treatment plan is excellent.

DOCTOR RECOMMENDATIONS:
✓ Monitor blood sugar levels regularly
✓ Reduce dietary sugar intake, increase fiber
✓ Perform 30 minutes moderate exercise daily
✓ Schedule follow-up appointment in 6 weeks

Generated By: Zenisha Health System
Report Type: Patient Medical Record
Classification: Confidential
========================`;
                      generatePDF(`${fullRecordModal.type}_${fullRecordModal.date}.txt`, recordContent);
                    }}
                  >
                    📥 Download Record
                  </Button>
                  <Button 
                    variant="outline" 
                    className="flex-1 sm:flex-auto gap-2 h-10 text-xs sm:text-sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      const copyText = `${fullRecordModal.title}\n\n${fullRecordModal.summary}`;
                      navigator.clipboard.writeText(copyText);
                      toast({ title: 'Copied to clipboard', description: 'Record details have been copied' });
                    }}
                  >
                    📋 Copy Details
                  </Button>
                </div>
                <Button 
                  variant="soft"
                  className="w-full h-10 text-xs sm:text-sm"
                  onClick={() => setFullRecordModal(null)}
                >
                  Close
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Close Session Button */}
      <Button 
        variant="outline" 
        className="w-full gap-2 h-10 text-sm border-destructive/30 text-destructive hover:bg-destructive/10"
        onClick={onClose}
      >
        <LogOutIcon className="w-4 h-4" />
        End Session
      </Button>
    </div>
  );
};
