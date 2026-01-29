import type { HealthRecord, PatientProfile } from "@/hooks/usePatientAccessSession";

export const DEMO_PATIENT_IDS = ["PATIENT_DEMO_001", "PATIENT_DEMO_002"] as const;
export type DemoPatientId = (typeof DEMO_PATIENT_IDS)[number];

export function isDemoPatientId(value: string): value is DemoPatientId {
  return (DEMO_PATIENT_IDS as readonly string[]).includes(value.trim().toUpperCase());
}

function isoDate(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString();
}

export function getDemoPatientBundle(healthIdRaw: string): {
  patient: PatientProfile;
  records: HealthRecord[];
} {
  const id = healthIdRaw.trim().toUpperCase() as DemoPatientId;

  if (id === "PATIENT_DEMO_002") {
    const patient: PatientProfile = {
      id: "demo-patient-002",
      name: "Aisha Khan",
      email: "aisha.demo@demo.local",
      phone: "+1 (555) 013-0202",
      healthId: "PATIENT_DEMO_002",
      age: 34,
      gender: "Female",
      bloodGroup: "B+",
      allergies: ["Penicillin"],
      chronicConditions: ["Hypertension"],
      ongoingMedications: ["Amlodipine 5mg OD", "Lifestyle: low-salt diet"],
    };

    const records: HealthRecord[] = [
      {
        id: "demo-002-lab-1",
        type: "lab_report",
        title: "Vitals & Metabolic Panel",
        description: "BP elevated; fasting glucose borderline.",
        date: isoDate(180),
        doctorName: "R. Mehta",
        isPublic: true,
        data: {
          systolic_bp: 148,
          diastolic_bp: 94,
          blood_sugar: 6.2,
        },
      },
      {
        id: "demo-002-lab-1b",
        type: "lab_report",
        title: "Follow-up BP Check",
        description: "BP still elevated after lifestyle advice.",
        date: isoDate(160),
        doctorName: "R. Mehta",
        isPublic: true,
        data: {
          systolic_bp: 152,
          diastolic_bp: 96,
          blood_sugar: 6.4,
        },
      },
      {
        id: "demo-002-note-1",
        type: "clinical_note",
        title: "Follow-up: BP review",
        description: "Reports headache and dizziness; advised home BP log.",
        date: isoDate(140),
        doctorName: "R. Mehta",
        isPublic: true,
        data: {
          systolic_bp: 144,
          diastolic_bp: 90,
        },
      },
      {
        id: "demo-002-lab-2",
        type: "lab_report",
        title: "Home BP Snapshot",
        description: "Multiple readings above target.",
        date: isoDate(120),
        doctorName: "R. Mehta",
        isPublic: true,
        data: {
          systolic_bp: 138,
          diastolic_bp: 88,
          blood_sugar: 5.9,
        },
      },
      {
        id: "demo-002-lab-2b",
        type: "lab_report",
        title: "Weekly BP Log",
        description: "Slight improvement noted.",
        date: isoDate(100),
        doctorName: "R. Mehta",
        isPublic: true,
        data: {
          systolic_bp: 142,
          diastolic_bp: 91,
          blood_sugar: 6.1,
        },
      },
      {
        id: "demo-002-rx-1",
        type: "prescription",
        title: "Prescription: BP control",
        description: "Amlodipine started; follow-up in 4 weeks.",
        date: isoDate(80),
        doctorName: "R. Mehta",
        isPublic: true,
        data: {
          medications: [
            { name: "Amlodipine", dose: "5mg", frequency: "OD", duration: "30 days" },
          ],
          systolic_bp: 140,
          diastolic_bp: 89,
        },
      },
      {
        id: "demo-002-lab-3",
        type: "lab_report",
        title: "2-Week Med Check",
        description: "Response to medication being evaluated.",
        date: isoDate(60),
        doctorName: "R. Mehta",
        isPublic: true,
        data: {
          systolic_bp: 132,
          diastolic_bp: 84,
          blood_sugar: 5.6,
        },
      },
      {
        id: "demo-002-lab-4",
        type: "lab_report",
        title: "Monthly Review",
        description: "BP coming under control.",
        date: isoDate(40),
        doctorName: "R. Mehta",
        isPublic: true,
        data: {
          systolic_bp: 128,
          diastolic_bp: 82,
          blood_sugar: 5.4,
        },
      },
      {
        id: "demo-002-lab-5",
        type: "lab_report",
        title: "Clinic Vitals",
        description: "Improving but monitoring continues.",
        date: isoDate(18),
        doctorName: "R. Mehta",
        isPublic: true,
        data: {
          systolic_bp: 124,
          diastolic_bp: 80,
          blood_sugar: 5.8,
        },
      },
      {
        id: "demo-002-lab-6",
        type: "lab_report",
        title: "Latest Checkup",
        description: "Good progress, continue current regimen.",
        date: isoDate(5),
        doctorName: "R. Mehta",
        isPublic: true,
        data: {
          systolic_bp: 118,
          diastolic_bp: 78,
          blood_sugar: 5.2,
        },
      },
    ];

    return { patient, records };
  }

  // PATIENT_DEMO_001
  const patient: PatientProfile = {
    id: "demo-patient-001",
    name: "Rahul Verma",
    email: "rahul.demo@demo.local",
    phone: "+1 (555) 013-0101",
    healthId: "PATIENT_DEMO_001",
    age: 52,
    gender: "Male",
    bloodGroup: "O+",
    allergies: ["Sulfa drugs"],
    chronicConditions: ["Type 2 Diabetes"],
    ongoingMedications: ["Metformin 500mg BD", "Atorvastatin 10mg HS"],
  };

  const records: HealthRecord[] = [
    {
      id: "demo-001-lab-1",
      type: "lab_report",
      title: "HbA1c & Lipid Panel",
      description: "HbA1c above target; LDL mildly elevated.",
      date: isoDate(240),
      doctorName: "S. Iyer",
      isPublic: true,
      data: {
        hba1c: 8.2,
        blood_sugar: 9.4,
        systolic_bp: 134,
        diastolic_bp: 86,
      },
    },
    {
      id: "demo-001-lab-1b",
      type: "lab_report",
      title: "Fasting Glucose Check",
      description: "Glucose remains elevated, dietary counseling advised.",
      date: isoDate(210),
      doctorName: "S. Iyer",
      isPublic: true,
      data: {
        blood_sugar: 8.8,
        systolic_bp: 130,
        diastolic_bp: 84,
      },
    },
    {
      id: "demo-001-note-1",
      type: "clinical_note",
      title: "Diabetes review",
      description: "Reports fatigue and headache; discussed diet and activity targets.",
      date: isoDate(180),
      doctorName: "S. Iyer",
      isPublic: true,
      data: {
        blood_sugar: 8.1,
        systolic_bp: 128,
        diastolic_bp: 82,
      },
    },
    {
      id: "demo-001-rx-1",
      type: "prescription",
      title: "Prescription: Glycemic control",
      description: "Metformin continued; adherence counseling.",
      date: isoDate(160),
      doctorName: "S. Iyer",
      isPublic: true,
      data: {
        medications: [
          { name: "Metformin", dose: "500mg", frequency: "BD", duration: "90 days" },
        ],
        blood_sugar: 7.6,
        systolic_bp: 126,
        diastolic_bp: 80,
      },
    },
    {
      id: "demo-001-lab-2",
      type: "lab_report",
      title: "Monthly Glucose Check",
      description: "Showing some improvement with medication.",
      date: isoDate(130),
      doctorName: "S. Iyer",
      isPublic: true,
      data: {
        blood_sugar: 7.2,
        systolic_bp: 132,
        diastolic_bp: 85,
      },
    },
    {
      id: "demo-001-lab-2b",
      type: "lab_report",
      title: "Bi-weekly Review",
      description: "Slight spike noted after holiday period.",
      date: isoDate(100),
      doctorName: "S. Iyer",
      isPublic: true,
      data: {
        blood_sugar: 8.4,
        systolic_bp: 138,
        diastolic_bp: 88,
      },
    },
    {
      id: "demo-001-lab-3",
      type: "lab_report",
      title: "Fasting Glucose",
      description: "Back on track after dietary adjustments.",
      date: isoDate(70),
      doctorName: "S. Iyer",
      isPublic: true,
      data: {
        glucose: 7.0,
        systolic_bp: 124,
        diastolic_bp: 80,
      },
    },
    {
      id: "demo-001-lab-4",
      type: "lab_report",
      title: "Progress Check",
      description: "Continued improvement in glucose control.",
      date: isoDate(45),
      doctorName: "S. Iyer",
      isPublic: true,
      data: {
        blood_sugar: 6.8,
        systolic_bp: 122,
        diastolic_bp: 78,
      },
    },
    {
      id: "demo-001-rx-2",
      type: "prescription",
      title: "Prescription: Refill",
      description: "Refill after interval; follow-up suggested.",
      date: isoDate(30),
      doctorName: "S. Iyer",
      isPublic: true,
      data: {
        medications: [
          { name: "Metformin", dose: "500mg", frequency: "BD", duration: "30 days" },
          { name: "Atorvastatin", dose: "10mg", frequency: "HS", duration: "30 days" },
        ],
        blood_sugar: 6.5,
        systolic_bp: 120,
        diastolic_bp: 78,
      },
    },
    {
      id: "demo-001-med-1",
      type: "medication",
      title: "Medication List Update",
      description: "Ongoing meds confirmed; no side effects reported.",
      date: isoDate(10),
      doctorName: "S. Iyer",
      isPublic: true,
      data: {
        blood_sugar: 6.2,
        systolic_bp: 118,
        diastolic_bp: 76,
      },
    },
    {
      id: "demo-001-lab-5",
      type: "lab_report",
      title: "Latest Lab Results",
      description: "Excellent control achieved, continue current plan.",
      date: isoDate(3),
      doctorName: "S. Iyer",
      isPublic: true,
      data: {
        blood_sugar: 5.9,
        systolic_bp: 116,
        diastolic_bp: 74,
      },
    },
  ];

  return { patient, records };
}
