import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/contexts/AuthContext';
import { searchQuerySchema } from '@/lib/validations';
import { useToast } from '@/hooks/use-toast';
import { PatientProfileView } from '@/components/doctor/PatientProfileView';
import { usePatientAccessSession } from '@/hooks/usePatientAccessSession';
import { PatientSessionView } from './PatientSessionComponent';
import { DEMO_PATIENT_IDS, isDemoPatientId } from '@/demo/doctorDemoData';
import {
  MobileLayout,
  DashboardHeader,
  BottomNav,
  StatCard,
  SectionHeader,
} from '@/components/layout/MobileLayout';
import {
  StethoscopeIcon,
  HomeIcon,
  UsersIcon,
  ClipboardListIcon,
  SettingsIcon,
  SearchIcon,
  BellIcon,
  LogOutIcon,
  ChevronRightIcon,
  FileTextIcon,
  CalendarIcon,
  CheckCircleIcon,
  ClockIcon,
  ActivityIcon,
  EyeIcon,
  PlusIcon,
} from '@/components/icons/HealthcareIcons';
import { Download as DownloadIcon, X as XIcon, Lock as LockIcon, Mail as MailIcon } from 'lucide-react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

const APPROVAL_POLL_INTERVAL_MS = 4000;
const APPROVAL_POLL_TIMEOUT_MS = 10 * 60 * 1000;

// Demo data for Doctor Dashboard
const DEMO_TODAY_PATIENTS = [
  { id: 1, time: '10:00 AM', timeSlot: '10:00 - 11:00 AM', name: 'Rahul Sharma', type: 'Follow-up', status: 'completed' as const, healthId: 'HID-2024-001234' },
  { id: 2, time: '11:00 AM', timeSlot: '11:00 AM - 12:00 PM', name: 'Priya Patel', type: 'Consultation', status: 'pending' as const, healthId: 'HID-2024-001235' },
  { id: 3, time: '12:00 PM', timeSlot: '12:00 - 1:00 PM', name: 'Amit Kumar', type: 'Check-up', status: 'pending' as const, healthId: 'HID-2024-001236' },
  { id: 4, time: '1:00 PM', timeSlot: '1:00 - 2:00 PM', name: 'Sneha Reddy', type: 'Review', status: 'pending' as const, healthId: 'HID-2024-001237' },
  { id: 5, time: '2:00 PM', timeSlot: '2:00 - 3:00 PM', name: 'Vikram Singh', type: 'Follow-up', status: 'completed' as const, healthId: 'HID-2024-001238' },
  { id: 6, time: '3:00 PM', timeSlot: '3:00 - 4:00 PM', name: 'Anita Desai', type: 'Consultation', status: 'pending' as const, healthId: 'HID-2024-001239' },
  { id: 7, time: '4:00 PM', timeSlot: '4:00 - 5:00 PM', name: 'Rajesh Gupta', type: 'Check-up', status: 'pending' as const, healthId: 'HID-2024-001240' },
  { id: 8, time: '5:00 PM', timeSlot: '5:00 - 6:00 PM', name: 'Meera Joshi', type: 'Review', status: 'pending' as const, healthId: 'HID-2024-001241' },
];

const DEMO_PRESCRIPTIONS = [
  { id: 1, patient: 'Rahul Sharma', date: 'Jan 25, 2026', medicines: ['Metformin 500mg', 'Atorvastatin 10mg'], status: 'active' as const, healthId: 'HID-2024-001234', diagnosis: 'Type 2 Diabetes with high cholesterol. Requires blood sugar and lipid management.' },
  { id: 2, patient: 'Priya Patel', date: 'Jan 24, 2026', medicines: ['Amlodipine 5mg'], status: 'active' as const, healthId: 'HID-2024-001235', diagnosis: 'Hypertension. Needs calcium channel blocker for blood pressure control.' },
  { id: 3, patient: 'Amit Kumar', date: 'Jan 23, 2026', medicines: ['Omeprazole 20mg', 'Vitamin D3'], status: 'active' as const, healthId: 'HID-2024-001236', diagnosis: 'Acid reflux with vitamin D deficiency. PPI for GERD relief and supplementation.' },
  { id: 4, patient: 'Sneha Reddy', date: 'Jan 22, 2026', medicines: ['Paracetamol 500mg', 'Cetirizine 10mg', 'Amoxicillin 500mg'], status: 'completed' as const, healthId: 'HID-2024-001237', diagnosis: 'Acute respiratory infection with fever and allergic symptoms. Antibacterial and symptom relief.' },
  { id: 5, patient: 'Vikram Singh', date: 'Jan 21, 2026', medicines: ['Losartan 50mg'], status: 'active' as const, healthId: 'HID-2024-001238', diagnosis: 'Essential hypertension. ARB medication for sustained blood pressure control.' },
  { id: 6, patient: 'Anita Desai', date: 'Jan 20, 2026', medicines: ['Levothyroxine 50mcg'], status: 'active' as const, healthId: 'HID-2024-001239', diagnosis: 'Hypothyroidism. Thyroid hormone replacement therapy for metabolic balance.' },
  { id: 7, patient: 'Rajesh Gupta', date: 'Jan 19, 2026', medicines: ['Aspirin 75mg', 'Clopidogrel 75mg'], status: 'completed' as const, healthId: 'HID-2024-001240', diagnosis: 'Post-acute coronary syndrome. Dual antiplatelet therapy for heart protection.' },
  { id: 8, patient: 'Meera Joshi', date: 'Jan 25, 2026', medicines: ['Metoprolol 25mg'], status: 'active' as const, healthId: 'HID-2024-001241', diagnosis: 'Arrhythmia and hypertension. Beta-blocker for heart rate and pressure management.' },
  { id: 9, patient: 'Suresh Nair', date: 'Jan 24, 2026', medicines: ['Gabapentin 300mg'], status: 'active' as const, healthId: 'HID-2024-001242', diagnosis: 'Neuropathic pain condition. Nerve pain relief medication for chronic discomfort.' },
  { id: 10, patient: 'Kavita Mehta', date: 'Jan 23, 2026', medicines: ['Pantoprazole 40mg', 'Domperidone 10mg'], status: 'active' as const, healthId: 'HID-2024-001243', diagnosis: 'GERD with gastroparesis. Acid suppression and motility enhancement therapy.' },
  { id: 11, patient: 'Arjun Rao', date: 'Jan 22, 2026', medicines: ['Atorvastatin 20mg'], status: 'completed' as const, healthId: 'HID-2024-001244', diagnosis: 'Elevated cholesterol levels. Statin therapy for cardiovascular risk reduction.' },
  { id: 12, patient: 'Lakshmi Iyer', date: 'Jan 21, 2026', medicines: ['Montelukast 10mg', 'Salbutamol inhaler'], status: 'active' as const, healthId: 'HID-2024-001245', diagnosis: 'Asthma with seasonal allergies. Leukotriene inhibitor and rescue inhaler therapy.' },
];

const DEMO_COMPLETED = Array.from({ length: 45 }, (_, i) => ({
  id: i + 1,
  patient: ['Rahul Sharma', 'Priya Patel', 'Amit Kumar', 'Sneha Reddy', 'Vikram Singh', 'Anita Desai', 'Rajesh Gupta', 'Meera Joshi'][i % 8],
  date: `Jan ${25 - Math.floor(i / 2)}, 2026`,
  type: ['Consultation', 'Follow-up', 'Check-up', 'Review'][i % 4],
  outcome: ['Prescribed medication', 'Referred to specialist', 'Tests ordered', 'Treatment completed'][i % 4],
  healthId: `HID-2024-00${1234 + (i % 12)}`,
}));

const DEMO_PATIENTS_LIST = [
  { id: 1, name: 'Rahul Sharma', healthId: 'HID-2024-001234', lastVisit: 'Jan 25, 2026', condition: 'Diabetes Type 2', status: 'active' as const, timeSlot: '10:00 - 11:00 AM' },
  { id: 2, name: 'Priya Patel', healthId: 'HID-2024-001235', lastVisit: 'Jan 24, 2026', condition: 'Hypertension', status: 'active' as const, timeSlot: '11:00 AM - 12:00 PM' },
  { id: 3, name: 'Amit Kumar', healthId: 'HID-2024-001236', lastVisit: 'Jan 23, 2026', condition: 'Annual Checkup', status: 'pending' as const, timeSlot: '12:00 - 1:00 PM' },
  { id: 4, name: 'Sneha Reddy', healthId: 'HID-2024-001237', lastVisit: 'Jan 22, 2026', condition: 'Thyroid disorder', status: 'approved' as const, timeSlot: '1:00 - 2:00 PM' },
  { id: 5, name: 'Vikram Singh', healthId: 'HID-2024-001238', lastVisit: 'Jan 21, 2026', condition: 'Cardiac follow-up', status: 'active' as const, timeSlot: '2:00 - 3:00 PM' },
  { id: 6, name: 'Anita Desai', healthId: 'HID-2024-001239', lastVisit: 'Jan 20, 2026', condition: 'Hypothyroidism', status: 'expired' as const, timeSlot: '3:00 - 4:00 PM' },
  { id: 7, name: 'Rajesh Gupta', healthId: 'HID-2024-001240', lastVisit: 'Jan 19, 2026', condition: 'Post-surgery review', status: 'pending' as const, timeSlot: '4:00 - 5:00 PM' },
  { id: 8, name: 'Meera Joshi', healthId: 'HID-2024-001241', lastVisit: 'Jan 18, 2026', condition: 'Blood pressure control', status: 'active' as const, timeSlot: '5:00 - 6:00 PM' },
];

const DEMO_SCHEDULE = [
  { id: 1, time: '9:00 - 9:30 AM', name: 'Rahul Sharma', type: 'Follow-up', date: 'Today', status: 'completed' as const, healthId: 'HID-2024-001234', concern: 'Follow-up consultation for diabetes management. Blood sugar levels need monitoring after medication change.' },
  { id: 2, time: '10:00 - 10:45 AM', name: 'Priya Patel', type: 'Consultation', date: 'Today', status: 'completed' as const, healthId: 'HID-2024-001235', concern: 'Persistent headaches and migraines for past 2 weeks. Need diagnostic evaluation and treatment plan.' },
  { id: 3, time: '11:00 - 11:30 AM', name: 'Amit Kumar', type: 'Check-up', date: 'Today', status: 'pending' as const, healthId: 'HID-2024-001236', concern: 'Routine checkup and blood pressure monitoring. Preventive health assessment.' },
  { id: 4, time: '2:00 - 2:30 PM', name: 'Sneha Reddy', type: 'Review', date: 'Today', status: 'upcoming' as const, healthId: 'HID-2024-001237', concern: 'Review of hypertension medication. Patient reports occasional dizziness.' },
  { id: 5, time: '3:00 - 3:30 PM', name: 'Vikram Singh', type: 'Follow-up', date: 'Today', status: 'upcoming' as const, healthId: 'HID-2024-001238', concern: 'Post-surgery follow-up. Check surgical wound healing and pain management.' },
  { id: 6, time: '4:00 - 4:45 PM', name: 'Anita Desai', type: 'Consultation', date: 'Today', status: 'upcoming' as const, healthId: 'HID-2024-001239', concern: 'Thyroid function test results discussion and medication adjustment needed.' },
  { id: 7, time: '5:00 - 5:30 PM', name: 'Rajesh Gupta', type: 'Check-up', date: 'Today', status: 'upcoming' as const, healthId: 'HID-2024-001240', concern: 'Annual health checkup. Cholesterol and liver function tests review.' },
  { id: 8, time: '5:30 - 6:00 PM', name: 'Meera Joshi', type: 'Review', date: 'Today', status: 'upcoming' as const, healthId: 'HID-2024-001241', concern: 'Asthma medication review and inhaler technique correction.' },
  { id: 9, time: '10:00 - 10:30 AM', name: 'Suresh Nair', type: 'Consultation', date: 'Tomorrow', status: 'upcoming' as const, healthId: 'HID-2024-001242', concern: 'Diabetes management consultation. Need diet and exercise plan adjustment.' },
  { id: 10, time: '11:00 - 11:30 AM', name: 'Kavita Mehta', type: 'Follow-up', date: 'Tomorrow', status: 'upcoming' as const, healthId: 'HID-2024-001243', concern: 'Gastric issues follow-up. Medication effectiveness assessment needed.' },
  { id: 11, time: '2:00 - 2:45 PM', name: 'Arjun Rao', type: 'Review', date: 'Tomorrow', status: 'upcoming' as const, healthId: 'HID-2024-001244', concern: 'Cardiac checkup and echo report discussion. Assess heart condition.' },
  { id: 12, time: '3:00 - 3:30 PM', name: 'Lakshmi Iyer', type: 'Check-up', date: 'Tomorrow', status: 'upcoming' as const, healthId: 'HID-2024-001245', concern: 'Asthma medication review and immunization status check.' },
];

const DEMO_APPOINTMENT_REQUESTS = [
  { id: 'req-1', patientName: 'Suresh Nair', healthId: 'HID-2024-001242', requestedTimeSlot: '6:00 - 7:00 PM', reason: 'Diabetes management consultation', phoneNumber: '9876543210', requestedDate: 'Today' },
  { id: 'req-2', patientName: 'Kavita Mehta', healthId: 'HID-2024-001243', requestedTimeSlot: '9:00 - 10:00 AM', reason: 'Gastric issues follow-up', phoneNumber: '9876543211', requestedDate: 'Tomorrow' },
  { id: 'req-3', patientName: 'Arjun Rao', healthId: 'HID-2024-001244', requestedTimeSlot: '2:00 - 3:00 PM', reason: 'Cardiac checkup', phoneNumber: '9876543212', requestedDate: 'Tomorrow' },
  { id: 'req-4', patientName: 'Lakshmi Iyer', healthId: 'HID-2024-001245', requestedTimeSlot: '11:00 AM - 12:00 PM', reason: 'Asthma medication review', phoneNumber: '9876543213', requestedDate: 'Tomorrow' },
  { id: 'req-5', patientName: 'Deepak Verma', healthId: 'HID-2024-001246', requestedTimeSlot: '4:00 - 5:00 PM', reason: 'General checkup', phoneNumber: '9876543214', requestedDate: 'Today' },
];

const DEMO_FEEDBACKS = [
  { 
    id: 'fb-1', 
    patientName: 'Rahul Sharma', 
    healthId: 'HID-2024-001234',
    rating: 5, 
    date: 'Jan 25, 2026',
    feedback: 'Excellent doctor! Very professional and caring. Explained everything clearly.',
    category: 'consultation',
    avatar: 'R',
    sentiment: 'positive' as const
  },
  { 
    id: 'fb-2', 
    patientName: 'Priya Patel', 
    healthId: 'HID-2024-001235',
    rating: 4, 
    date: 'Jan 24, 2026',
    feedback: 'Good consultation. Doctor was punctual and listened to all my concerns.',
    category: 'follow-up',
    avatar: 'P',
    sentiment: 'positive' as const
  },
  { 
    id: 'fb-3', 
    patientName: 'Amit Kumar', 
    healthId: 'HID-2024-001236',
    rating: 5, 
    date: 'Jan 23, 2026',
    feedback: 'Dr. provided excellent treatment recommendations. Very knowledgeable!',
    category: 'check-up',
    avatar: 'A',
    sentiment: 'positive' as const
  },
  { 
    id: 'fb-4', 
    patientName: 'Sneha Reddy', 
    healthId: 'HID-2024-001237',
    rating: 4, 
    date: 'Jan 22, 2026',
    feedback: 'Good experience overall. Would appreciate more follow-up communication.',
    category: 'consultation',
    avatar: 'S',
    sentiment: 'positive' as const
  },
  { 
    id: 'fb-5', 
    patientName: 'Vikram Singh', 
    healthId: 'HID-2024-001238',
    rating: 5, 
    date: 'Jan 21, 2026',
    feedback: 'Outstanding care and attention to detail. Highly recommend!',
    category: 'follow-up',
    avatar: 'V',
    sentiment: 'positive' as const
  },
];

const DEMO_NOTIFICATIONS = [
  { id: 'notif-1', type: 'policy', title: 'Updated Hospital Infection Control Protocol', description: 'New guidelines for COVID-19 safety measures effective from Jan 30, 2026. All staff must complete the training module.', date: 'Jan 28, 2026', priority: 'high' as const, icon: '📋' },
  { id: 'notif-2', type: 'policy', title: 'Mandatory Staff Meeting Scheduled', description: 'Hospital-wide meeting on February 5, 2026 at 4:00 PM. Topics: Patient Safety Standards and New EMR System Updates.', date: 'Jan 27, 2026', priority: 'high' as const, icon: '📅' },
  { id: 'notif-3', type: 'hospital', title: 'New Equipment Installation in Emergency Department', description: 'Advanced diagnostic equipment will be installed on Jan 29-30. Emergency department may have limited services during installation.', date: 'Jan 27, 2026', priority: 'medium' as const, icon: '🏥' },
  { id: 'notif-4', type: 'policy', title: 'Updated Time-off Request Procedure', description: 'New online portal for leave requests launched. Please use the hospital portal instead of email. Deadline for March requests: Feb 15.', date: 'Jan 26, 2026', priority: 'medium' as const, icon: '📝' },
  { id: 'notif-5', type: 'hospital', title: 'Continuing Medical Education (CME) Credits Available', description: 'Register for upcoming workshops: Advanced Cardiology (Feb 2), Emergency Medicine Updates (Feb 9), and Pediatrics Refresher (Feb 15).', date: 'Jan 25, 2026', priority: 'low' as const, icon: '🎓' },
  { id: 'notif-6', type: 'policy', title: 'Hospital Billing and Insurance Policy Update', description: 'Changes to insurance claim filing procedures. New documentation requirements for third-party insurance. Detailed guide available in hospital portal.', date: 'Jan 24, 2026', priority: 'medium' as const, icon: '💼' },
  { id: 'notif-7', type: 'hospital', title: 'Hospital Annual Accreditation Review', description: 'External accreditation team will visit on Feb 1-3. Departments should ensure compliance with all standards. Review checklist posted on intranet.', date: 'Jan 23, 2026', priority: 'high' as const, icon: '✓' },
  { id: 'notif-8', type: 'policy', title: 'Updated Patient Confidentiality Guidelines', description: 'HIPAA compliance refresher training now available. All clinical staff must complete within 30 days. Access via hospital learning management system.', date: 'Jan 22, 2026', priority: 'high' as const, icon: '🔒' },
];

const DoctorDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<'home' | 'patients' | 'prescriptions' | 'schedule' | 'notifications' | 'profile'>('home');
  const [showNotificationsDropdown, setShowNotificationsDropdown] = useState(false);
  const [appointmentRequests, setAppointmentRequests] = useState(DEMO_APPOINTMENT_REQUESTS);
  const [todaysPatients, setTodaysPatients] = useState(DEMO_TODAY_PATIENTS);

  const {
    session,
    patientProfile,
    healthRecords,
    isLoading: accessLoading,
    error: accessError,
    requestAccess,
    checkApprovedAccess,
    endSession,
  } = usePatientAccessSession();

  const [pendingApproval, setPendingApproval] = useState<null | { healthId: string; requestedAt: Date }>(null);
  const pollRef = useRef<number | null>(null);

  const pendingRequestsStat = useMemo(() => appointmentRequests.length, [appointmentRequests]);

  // Stop polling once the session becomes active
  useEffect(() => {
    if (!pendingApproval) return;
    if (session?.isActive) {
      setPendingApproval(null);
      if (pollRef.current) {
        window.clearInterval(pollRef.current);
        pollRef.current = null;
      }
    }
  }, [pendingApproval, session?.isActive]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navItems = [
    { icon: <HomeIcon className="w-5 h-5" />, label: 'Home', isActive: activeTab === 'home', onClick: () => setActiveTab('home') },
    { icon: <UsersIcon className="w-5 h-5" />, label: 'Patients', isActive: activeTab === 'patients', onClick: () => setActiveTab('patients') },
    { icon: <ClipboardListIcon className="w-5 h-5" />, label: 'Prescriptions', isActive: activeTab === 'prescriptions', onClick: () => setActiveTab('prescriptions') },
    { icon: <CalendarIcon className="w-5 h-5" />, label: 'Schedule', isActive: activeTab === 'schedule', onClick: () => setActiveTab('schedule') },
    { icon: <SettingsIcon className="w-5 h-5" />, label: 'Profile', isActive: activeTab === 'profile', onClick: () => setActiveTab('profile') },
  ];

  const renderContent = () => {
    // When access is active (or expired but still visible), show patient profile view.
    if (session && patientProfile) {
      return (
        <PatientProfileView
          session={session}
          patient={patientProfile}
          records={healthRecords}
          onEndSession={endSession}
          onBack={endSession}
        />
      );
    }

    switch (activeTab) {
      case 'home':
        return (
          <DoctorHomeTab
            pendingApproval={pendingApproval}
            pendingRequestsStat={pendingRequestsStat}
            accessLoading={accessLoading}
            accessError={accessError}
            onCancelPending={() => {
              setPendingApproval(null);
              if (pollRef.current) {
                window.clearInterval(pollRef.current);
                pollRef.current = null;
              }
            }}
            onRequestAccess={async (healthId) => {
              const requestedAt = new Date();
              const ok = await requestAccess(healthId);
              if (!ok) return;

              setPendingApproval({ healthId, requestedAt });

              // clear any previous poll
              if (pollRef.current) {
                window.clearInterval(pollRef.current);
                pollRef.current = null;
              }

              pollRef.current = window.setInterval(async () => {
                const elapsed = Date.now() - requestedAt.getTime();
                if (elapsed > APPROVAL_POLL_TIMEOUT_MS) {
                  if (pollRef.current) {
                    window.clearInterval(pollRef.current);
                    pollRef.current = null;
                  }
                  toast({
                    title: 'Still waiting for approval',
                    description: 'Patient approval can take time. You can keep waiting or request again later.',
                  });
                  return;
                }
                await checkApprovedAccess(healthId);
              }, APPROVAL_POLL_INTERVAL_MS);

              // fast-path check in case already approved
              await checkApprovedAccess(healthId);
            }}
            onNavigateToTab={setActiveTab}
            todaysPatients={todaysPatients}
            weekPrescriptions={DEMO_PRESCRIPTIONS}
            monthCompleted={DEMO_COMPLETED}
          />
        );
      case 'patients':
        // Transform todaysPatients to DEMO_PATIENTS_LIST format for display
        const todaysPatientsList = todaysPatients.map(p => ({
          id: p.id,
          name: p.name,
          healthId: p.healthId,
          lastVisit: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }),
          condition: p.type,
          status: p.status === 'completed' ? 'active' as const : 'pending' as const,
          timeSlot: p.timeSlot,
        }));
        return <PatientsTab patients={todaysPatientsList} onNavigateToTab={setActiveTab} />;
      case 'prescriptions':
        return <PrescriptionsTab prescriptions={DEMO_PRESCRIPTIONS} />;
      case 'appointments':
        return <AppointmentRequestsTab appointments={appointmentRequests} onAppointmentAccept={(id) => {
          const request = appointmentRequests.find(r => r.id === id);
          if (request) {
            // Add to today's patients
            const newPatient = {
              id: Math.max(...todaysPatients.map(p => p.id), 0) + 1,
              time: request.requestedTimeSlot.split(' - ')[0],
              timeSlot: request.requestedTimeSlot,
              name: request.patientName,
              type: request.reason,
              status: 'pending' as const,
              healthId: request.healthId,
            };
            setTodaysPatients([...todaysPatients, newPatient]);
            // Remove from requests
            setAppointmentRequests(appointmentRequests.filter(r => r.id !== id));
            toast({
              title: 'Appointment Accepted',
              description: `${request.patientName} has been added to today's patient list.`,
            });
          }
        }} onAppointmentDecline={(id) => {
          const request = appointmentRequests.find(r => r.id === id);
          setAppointmentRequests(appointmentRequests.filter(r => r.id !== id));
          if (request) {
            toast({
              title: 'Appointment Declined',
              description: `Request from ${request.patientName} has been declined.`,
              variant: 'destructive',
            });
          }
        }} />;
      case 'schedule':
        return <ScheduleTab schedule={DEMO_SCHEDULE} todaysPatients={todaysPatients} />;
      case 'notifications':
        return <NotificationsTab notifications={DEMO_NOTIFICATIONS} />;
      case 'feedbacks':
        return <FeedbacksTab feedbacks={DEMO_FEEDBACKS} />;
      case 'profile':
        return <DoctorProfileTab onLogout={handleLogout} />;
      default:
        return (
          <DoctorHomeTab
            pendingApproval={pendingApproval}
            pendingRequestsStat={pendingRequestsStat}
            accessLoading={accessLoading}
            accessError={accessError}
            onCancelPending={() => {
              setPendingApproval(null);
              if (pollRef.current) {
                window.clearInterval(pollRef.current);
                pollRef.current = null;
              }
            }}
            onRequestAccess={async (healthId) => {
              const requestedAt = new Date();
              const ok = await requestAccess(healthId);
              if (!ok) return;

              setPendingApproval({ healthId, requestedAt });
              if (pollRef.current) {
                window.clearInterval(pollRef.current);
                pollRef.current = null;
              }
              pollRef.current = window.setInterval(async () => {
                const elapsed = Date.now() - requestedAt.getTime();
                if (elapsed > APPROVAL_POLL_TIMEOUT_MS) {
                  if (pollRef.current) {
                    window.clearInterval(pollRef.current);
                    pollRef.current = null;
                  }
                  toast({
                    title: 'Still waiting for approval',
                    description: 'Patient approval can take time. You can keep waiting or request again later.',
                  });
                  return;
                }
                await checkApprovedAccess(healthId);
              }, APPROVAL_POLL_INTERVAL_MS);
              await checkApprovedAccess(healthId);
            }}
            onNavigateToTab={setActiveTab}
            todaysPatients={todaysPatients}
            weekPrescriptions={DEMO_PRESCRIPTIONS}
            monthCompleted={DEMO_COMPLETED}
          />
        );
    }
  };

  return (
    <MobileLayout
      header={
        <DashboardHeader
          title={`Dr. ${user?.name?.split(' ').slice(-1)[0] || 'Doctor'}`}
          subtitle="Verified Healthcare Provider"
          avatar={
            <div className="w-11 h-11 bg-gradient-success rounded-full flex items-center justify-center shadow-md">
              <StethoscopeIcon className="w-6 h-6 text-success-foreground" />
            </div>
          }
          actions={
            <Button variant="ghost" size="icon-sm" className="relative" onClick={() => setActiveTab('notifications')}>
              <BellIcon className="w-5 h-5" />
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-accent text-accent-foreground text-[10px] font-bold rounded-full flex items-center justify-center">
                {DEMO_NOTIFICATIONS.length}
              </span>
            </Button>
          }
        />
      }
      footer={<BottomNav items={navItems} />}
    >
      <div className="px-5 py-4">
        {renderContent()}
      </div>
    </MobileLayout>
  );
};

const DoctorHomeTab: React.FC<{
  pendingApproval: { healthId: string; requestedAt: Date } | null;
  pendingRequestsStat: number;
  accessLoading: boolean;
  accessError: string | null;
  onRequestAccess: (healthId: string) => Promise<void>;
  onCancelPending: () => void;
  onNavigateToTab: (tab: 'patients' | 'prescriptions' | 'appointments' | 'feedbacks') => void;
  todaysPatients: typeof DEMO_TODAY_PATIENTS;
  weekPrescriptions: typeof DEMO_PRESCRIPTIONS;
  monthCompleted: typeof DEMO_COMPLETED;
}> = ({
  pendingApproval,
  pendingRequestsStat,
  accessLoading,
  accessError,
  onRequestAccess,
  onCancelPending,
  onNavigateToTab,
  todaysPatients,
  weekPrescriptions,
  monthCompleted,
}) => {
  const [healthIdInput, setHealthIdInput] = useState('');
  const [healthIdError, setHealthIdError] = useState('');
  const { toast } = useToast();

  const handleHealthIdChange = (value: string) => {
    setHealthIdInput(value);
    if (value.length === 0) {
      setHealthIdError('');
      return;
    }
    if (isDemoPatientId(value)) {
      setHealthIdError('');
      return;
    }
    setHealthIdError('');
  };

  const handleRequestAccess = async () => {
    const trimmed = healthIdInput.trim();
    if (isDemoPatientId(trimmed)) {
      await onRequestAccess(trimmed.toUpperCase());
      return;
    }

    toast({
      title: 'For demo, please use valid Patient Demo IDs',
      description: `Demo Patient IDs: ${DEMO_PATIENT_IDS.join(', ')}`,
      variant: 'destructive',
    });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Stats Grid - Now Clickable */}
      <div className="grid grid-cols-2 gap-3">
        <StatCard
          title="Today's Patients"
          value={todaysPatients.length}
          icon={<UsersIcon className="w-5 h-5" />}
          color="primary"
          onClick={() => onNavigateToTab('patients')}
        />
        <StatCard
          title="Appointments"
          value={pendingRequestsStat}
          icon={<CalendarIcon className="w-5 h-5" />}
          color="accent"
          onClick={() => onNavigateToTab('appointments')}
        />
      </div>

      {/* Patient Feedbacks Section */}
      <div>
        <SectionHeader 
          title="Patient Feedbacks" 
          action={{ label: 'View All', onClick: () => onNavigateToTab('feedbacks') }}
        />
        <FeedbacksPreview feedbacks={DEMO_FEEDBACKS.slice(0, 3)} />
      </div>
    </div>
  );
};

interface PatientsTabProps {
  patients: typeof DEMO_PATIENTS_LIST;
  onNavigateToTab: (tab: 'home' | 'patients' | 'prescriptions' | 'appointments' | 'feedbacks' | 'profile') => void;
}

const PatientsTab: React.FC<PatientsTabProps> = ({ patients }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPatient, setSelectedPatient] = useState<any | null>(null);
  const [sessionActive, setSessionActive] = useState(false);
  const [requestingAccess, setRequestingAccess] = useState(false);
  const [completedSessions, setCompletedSessions] = useState<number[]>([]);
  const { toast } = useToast();

  const filteredPatients = patients.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.healthId.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleRequestAccess = async () => {
    setRequestingAccess(true);
    toast({ title: 'Requesting patient records', description: 'Sending access request...' });

    await new Promise(resolve => setTimeout(resolve, 2000));

    toast({ title: 'Request approved!', description: 'Patient has approved your access request. Session starting...', variant: 'default' });
    setSessionActive(true);
    setRequestingAccess(false);
  };

  const handleEndSession = () => {
    if (selectedPatient) {
      setCompletedSessions([...completedSessions, selectedPatient.id]);
    }
    setSessionActive(false);
    setSelectedPatient(null);
    toast({ title: 'Session completed', description: 'Session marked as completed' });
  };

  // Session View
  if (sessionActive && selectedPatient) {
    return <PatientSessionView patient={selectedPatient} onClose={handleEndSession} />;
  }

  // Patient Details View - Simplified
  if (selectedPatient) {
    return (
      <div className="space-y-4 animate-fade-in">
        <div className="flex items-center gap-2 mb-2">
          <Button variant="ghost" size="sm" onClick={() => setSelectedPatient(null)}>
            ← Back
          </Button>
          <h2 className="text-lg font-bold text-foreground">Patient Details</h2>
        </div>

        <Card variant="elevated">
          <CardContent className="p-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-gradient-to-br from-primary/20 to-primary/10 rounded-full flex items-center justify-center shadow-sm flex-shrink-0">
                <span className="text-primary font-bold text-xl">{selectedPatient.name[0]}</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-foreground text-base">{selectedPatient.name}</p>
                <p className="text-xs text-primary font-mono font-semibold">{selectedPatient.healthId}</p>
                <p className="text-xs text-muted-foreground mt-1">{selectedPatient.condition}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Button 
          variant="gradient"
          className="w-full gap-2 h-11 text-base font-semibold"
          onClick={handleRequestAccess}
          disabled={requestingAccess}
        >
          {requestingAccess ? (
            <>
              <span className="animate-spin">⟳</span>
              Requesting Access...
            </>
          ) : (
            <>
              <FileTextIcon className="w-5 h-5" />
              Request Access to Records
            </>
          )}
        </Button>

        <Card variant="elevated" className="bg-primary/5 border-primary/20">
          <CardContent className="p-3 text-center">
            <p className="text-xs sm:text-sm text-muted-foreground">
              Request access to view patient records, medical history, and manage prescriptions during active session.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Patient List View
  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-lg sm:text-xl font-bold text-foreground">Today's Patient Appointment</h2>
      </div>

      <div className="relative">
        <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground pointer-events-none" />
        <Input 
          placeholder="Search by name or Health ID..." 
          className="pl-10 text-sm"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      <p className="text-xs sm:text-sm text-muted-foreground">{filteredPatients.length} patient{filteredPatients.length !== 1 ? 's' : ''}</p>

      <div className="space-y-2">
        {filteredPatients.length > 0 && (
          <div className="flex gap-3 mb-3 text-xs px-1">
            <div className="flex items-center gap-1.5">
              <span className="inline-block w-2.5 h-2.5 rounded-full bg-success"></span>
              <span className="text-muted-foreground">Completed</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="inline-block w-2.5 h-2.5 rounded-full bg-warning"></span>
              <span className="text-muted-foreground">Pending</span>
            </div>
          </div>
        )}
        {filteredPatients.map((patient: any) => {
          const isCompleted = completedSessions.includes(patient.id);
          return (
            <Card 
              key={patient.id} 
              variant="interactive" 
              onClick={() => setSelectedPatient(patient)} 
              className={`cursor-pointer transition-all hover:shadow-md active:scale-95 ${
                isCompleted ? 'opacity-75 bg-muted/30' : ''
              }`}
            >
              <CardContent className="p-3 sm:p-4">
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-11 h-11 sm:w-12 sm:h-12 bg-gradient-to-br from-primary/30 to-primary/10 rounded-full flex items-center justify-center flex-shrink-0 shadow-sm">
                    <span className="text-primary font-bold text-lg">{patient.name[0]}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-2">
                      <p className="font-semibold text-foreground text-sm">{patient.name}</p>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-bold whitespace-nowrap ${
                        isCompleted 
                          ? 'bg-success/20 text-success border border-success/40' 
                          : 'bg-warning/20 text-warning border border-warning/40'
                      }`}>
                        {isCompleted ? '✓ Completed' : '⏱ Pending'}
                      </span>
                    </div>
                    <p className="text-xs text-primary font-mono font-medium mb-1">{patient.healthId}</p>
                    <p className="text-xs font-semibold text-foreground bg-primary/15 rounded px-2.5 py-1.5 inline-block">📅 {patient.timeSlot}</p>
                  </div>
                  <ChevronRightIcon className="w-5 h-5 text-muted-foreground flex-shrink-0 mt-1" />
                </div>
              </CardContent>
            </Card>
          );
        })}
        {filteredPatients.length === 0 && (
          <div className="text-center py-8">
            <p className="text-sm text-muted-foreground">No patients found matching your search</p>
          </div>
        )}
      </div>
    </div>
  );
};

// Hospital Details for Prescription Header
const HOSPITAL_INFO = {
  name: 'City Medical Hospital',
  address: '123 Medical Plaza, Healthcare City, State 12345',
  phone: '+91-9876543210',
  email: 'info@citymedical.com',
  website: 'www.citymedical.com',
  registrationNo: 'REG-2020-001234',
  licenseNo: 'LIC-STATE-98765',
};

// Prescription PDF Download Function
const downloadPrescriptionPDF = async (prescription: typeof DEMO_PRESCRIPTIONS[0]) => {
  try {
    const container = document.createElement('div');
    container.style.position = 'absolute';
    container.style.left = '-9999px';
    container.style.width = '850px';
    container.style.backgroundColor = 'white';

    const meds = prescription.medicines.map((m, i) => `<div style="margin: 10px 0;"><span style="color: #2563eb; font-weight: bold;">${i + 1}.</span> ${m}</div>`).join('');
    const diagnosis = (prescription as any).diagnosis || 'No diagnosis information available';
    const html = `<div style="border: 2px solid #2563eb; padding: 20px; font-family: Arial;"><div style="background: linear-gradient(135deg, #2563eb 0%, #1e40af 100%); color: white; padding: 20px;"><h1 style="margin: 0; font-size: 20px;">${HOSPITAL_INFO.name}</h1><p style="margin: 5px 0 0 0; font-size: 10px;">${HOSPITAL_INFO.address}</p><p style="margin: 3px 0 0 0; font-size: 10px;">Phone: ${HOSPITAL_INFO.phone}</p></div><div style="padding: 20px;"><h2 style="text-align: center; color: #2563eb; margin: 0 0 15px 0;">PRESCRIPTION</h2><p style="text-align: center; margin: 0 0 15px 0; color: #666; font-size: 12px;">Prescription ID: RX-${String(prescription.id).padStart(4, '0')}</p><div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin-bottom: 20px;"><div><p style="margin: 0; color: #666; font-size: 10px; font-weight: bold;">PATIENT NAME</p><p style="margin: 5px 0 0 0; font-size: 13px; font-weight: bold;">${prescription.patient}</p></div><div><p style="margin: 0; color: #666; font-size: 10px; font-weight: bold;">HEALTH ID</p><p style="margin: 5px 0 0 0; color: #2563eb; font-size: 12px; font-family: monospace; font-weight: bold;">${prescription.healthId}</p></div><div><p style="margin: 0; color: #666; font-size: 10px; font-weight: bold;">DATE</p><p style="margin: 5px 0 0 0; font-size: 12px;">${prescription.date}</p></div><div><p style="margin: 0; color: #666; font-size: 10px; font-weight: bold;">STATUS</p><p style="margin: 5px 0 0 0; font-size: 12px; font-weight: bold; color: ${prescription.status === 'active' ? '#16a34a' : '#999'};">${prescription.status === 'active' ? 'ACTIVE' : 'COMPLETED'}</p></div></div><div style="background-color: #f0f9ff; border-left: 4px solid #2563eb; padding: 12px; margin-bottom: 15px; border-radius: 4px;"><p style="margin: 0; color: #2563eb; font-size: 10px; font-weight: bold; text-transform: uppercase;">Health Issue / Diagnosis</p><p style="margin: 5px 0 0 0; color: #333; font-size: 12px; line-height: 1.5;">${diagnosis}</p></div><div style="border-top: 2px solid #2563eb; border-bottom: 2px solid #2563eb; padding: 15px 0; margin: 15px 0;"><h3 style="margin: 0 0 10px 0; color: #2563eb; font-size: 11px; font-weight: bold; text-transform: uppercase;">Medications</h3><div style="font-size: 12px;">${meds}</div></div><p style="text-align: center; margin: 10px 0 0 0; font-size: 10px; color: #666;">Generated: ${new Date().toLocaleDateString()}</p></div></div>`;

    container.innerHTML = html;
    document.body.appendChild(container);

    await new Promise(r => setTimeout(r, 100));

    const canvas = await html2canvas(container, { scale: 2, backgroundColor: '#ffffff', logging: false, useCORS: true, allowTaint: true });
    const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const imgData = canvas.toDataURL('image/png');
    const imgWidth = 210;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;

    pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
    pdf.save(`Prescription_${prescription.patient.replace(/\\s+/g, '_')}_${prescription.date.replace(/\\s+/g, '_')}.pdf`);

    setTimeout(() => document.body.removeChild(container), 100);
  } catch (error) {
    console.error('Error:', error);
  }
};

interface PrescriptionsTabProps {
  prescriptions: typeof DEMO_PRESCRIPTIONS;
}

const PrescriptionsTab: React.FC<PrescriptionsTabProps> = ({ prescriptions }) => {
  const [selectedPrescription, setSelectedPrescription] = useState<typeof prescriptions[0] | null>(null);
  const [dateFilter, setDateFilter] = useState<'all' | 'today' | 'yesterday' | 'thisweek' | 'lastweek'>('all');
  const [diagnosisFilter, setDiagnosisFilter] = useState<string>('all');
  const { toast } = useToast();

  // Get unique diagnoses for filter dropdown
  const uniqueDiagnoses = Array.from(new Set((prescriptions as any[]).map(p => p.diagnosis?.split('.')[0]).filter(Boolean)));

  // Helper function to get date ranges
  const getDateRange = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    const weekStart = new Date(today);
    weekStart.setDate(today.getDate() - today.getDay());
    
    const lastWeekStart = new Date(weekStart);
    lastWeekStart.setDate(lastWeekStart.getDate() - 7);
    const lastWeekEnd = new Date(weekStart);
    lastWeekEnd.setDate(lastWeekEnd.getDate() - 1);

    return { today, yesterday, weekStart, lastWeekStart, lastWeekEnd };
  };

  // Parse date string in format "Jan 25, 2026"
  const parseDate = (dateStr: string) => {
    const date = new Date(dateStr);
    date.setHours(0, 0, 0, 0);
    return date;
  };

  // Filter prescriptions
  const filteredPrescriptions = prescriptions.filter(p => {
    // Date filter
    if (dateFilter !== 'all') {
      const { today, yesterday, weekStart, lastWeekStart, lastWeekEnd } = getDateRange();
      const pDate = parseDate(p.date);

      if (dateFilter === 'today' && pDate.getTime() !== today.getTime()) return false;
      if (dateFilter === 'yesterday' && pDate.getTime() !== yesterday.getTime()) return false;
      if (dateFilter === 'thisweek' && (pDate < weekStart || pDate >= today)) return false;
      if (dateFilter === 'lastweek' && (pDate < lastWeekStart || pDate > lastWeekEnd)) return false;
    }

    // Diagnosis filter
    if (diagnosisFilter !== 'all') {
      const pDiagnosis = (p as any).diagnosis?.split('.')[0];
      if (pDiagnosis !== diagnosisFilter) return false;
    }

    return true;
  });

  if (selectedPrescription) {
    return (
      <div className="space-y-4 animate-fade-in">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={() => setSelectedPrescription(null)}>
            ← Back
          </Button>
          <h2 className="text-lg font-bold text-foreground">Prescription</h2>
        </div>

        {/* Hospital Header - Prescription Format */}
        <div className="bg-white border-2 border-primary rounded-lg overflow-hidden">
          {/* Hospital Info Banner */}
          <div className="bg-gradient-to-r from-primary to-primary/80 text-white p-4">
            <h2 className="text-xl font-bold mb-1">{HOSPITAL_INFO.name}</h2>
            <p className="text-xs opacity-90">{HOSPITAL_INFO.address}</p>
            <p className="text-xs opacity-90">📞 {HOSPITAL_INFO.phone} | Email: {HOSPITAL_INFO.email}</p>
            <p className="text-xs opacity-90 mt-1">Registration: {HOSPITAL_INFO.registrationNo} | License: {HOSPITAL_INFO.licenseNo}</p>
          </div>

          {/* Prescription Content */}
          <div className="p-6">
            {/* Title */}
            <div className="text-center border-b-2 border-dashed border-primary pb-4 mb-4">
              <h3 className="text-2xl font-bold text-primary">℞ PRESCRIPTION</h3>
              <p className="text-xs text-muted-foreground mt-1">Prescription ID: RX-{String(selectedPrescription.id).padStart(4, '0')}</p>
            </div>

            {/* Patient Details - Two Column Layout */}
            <div className="grid grid-cols-2 gap-6 mb-6">
              <div>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">Patient Name</p>
                <p className="text-lg font-bold text-foreground">{selectedPrescription.patient}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">Health ID</p>
                <p className="text-sm font-mono font-bold text-primary">{selectedPrescription.healthId}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">Prescription Date</p>
                <p className="text-sm text-foreground font-medium">{selectedPrescription.date}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">Status</p>
                <p className={`text-sm font-bold ${
                  selectedPrescription.status === 'active' 
                    ? 'text-success' 
                    : 'text-muted-foreground'
                }`}>
                  {selectedPrescription.status === 'active' ? '✓ ACTIVE' : 'COMPLETED'}
                </p>
              </div>
            </div>

            {/* Diagnosis/Health Issue */}
            <div className="bg-blue-50 border-l-4 border-primary p-4 mb-6 rounded">
              <p className="text-xs font-bold text-primary uppercase tracking-wider mb-2">Health Issue / Diagnosis</p>
              <p className="text-sm text-foreground leading-relaxed">{(selectedPrescription as any).diagnosis || 'No diagnosis information available'}</p>
            </div>

            {/* Medications Section */}
            <div className="border-t-2 border-b-2 border-primary py-4 mb-6">
              <h4 className="text-xs font-bold text-primary uppercase tracking-wider mb-3">Medications Prescribed</h4>
              <div className="space-y-3">
                {selectedPrescription.medicines.map((medicine, index) => (
                  <div key={index} className="flex gap-3 items-start">
                    <span className="text-sm font-bold text-primary min-w-fit">{index + 1}.</span>
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-foreground">{medicine}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Footer */}
            <div className="text-center text-xs text-muted-foreground space-y-1">
              <p>Generated: {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
              <p className="text-xs opacity-75">This prescription is valid for 30 days from the date of issue.</p>
            </div>
          </div>
        </div>

        {/* Download Button */}
        <Button variant="gradient" className="w-full gap-2 h-10" onClick={() => downloadPrescriptionPDF(selectedPrescription)}>
          <DownloadIcon className="w-4 h-4" />
          Download as PDF
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4 animate-fade-in">
      <h2 className="text-xl font-bold text-foreground">Prescriptions</h2>

      {/* Filters Section */}
      <div className="space-y-3">
        {/* Date Filter Buttons */}
        <div>
          <p className="text-xs font-semibold text-muted-foreground mb-2 uppercase">Filter by Date</p>
          <div className="flex flex-wrap gap-2">
            {[
              { key: 'all', label: 'All' },
              { key: 'today', label: 'Today' },
              { key: 'yesterday', label: 'Yesterday' },
              { key: 'thisweek', label: 'This Week' },
              { key: 'lastweek', label: 'Last Week' },
            ].map(filter => (
              <Button
                key={filter.key}
                variant={dateFilter === filter.key ? 'gradient' : 'outline'}
                size="sm"
                onClick={() => setDateFilter(filter.key as any)}
                className="text-xs"
              >
                {filter.label}
              </Button>
            ))}
          </div>
        </div>

        {/* Diagnosis Filter Dropdown */}
        <div>
          <p className="text-xs font-semibold text-muted-foreground mb-2 uppercase">Filter by Health Issue</p>
          <select
            value={diagnosisFilter}
            onChange={(e) => setDiagnosisFilter(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-input rounded-md bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="all">All Health Issues</option>
            {uniqueDiagnoses.map((diagnosis) => (
              <option key={diagnosis} value={diagnosis}>
                {diagnosis}
              </option>
            ))}
          </select>
        </div>
      </div>

      <p className="text-sm text-muted-foreground">{filteredPrescriptions.length} prescriptions found</p>

      <div className="space-y-3">
        {filteredPrescriptions.length > 0 ? (
          filteredPrescriptions.map((prescription) => (
            <Card key={prescription.id} variant="interactive" onClick={() => setSelectedPrescription(prescription)}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 flex-1">
                    <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center flex-shrink-0">
                      <ClipboardListIcon className="w-5 h-5 text-primary" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-foreground text-sm">{prescription.patient}</p>
                      <p className="text-xs text-muted-foreground">{prescription.date} • {prescription.medicines.length} medicines</p>
                      <p className="text-xs text-primary font-mono mt-1">{prescription.healthId}</p>
                    </div>
                  </div>
                  <ChevronRightIcon className="w-5 h-5 text-muted-foreground flex-shrink-0 ml-2" />
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <div className="text-center py-8">
            <p className="text-sm text-muted-foreground">No prescriptions found matching your filters</p>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setDateFilter('all');
                setDiagnosisFilter('all');
              }}
              className="mt-3"
            >
              Clear Filters
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

interface ScheduleTabProps {
  schedule: typeof DEMO_SCHEDULE;
  todaysPatients: typeof DEMO_TODAY_PATIENTS;
}

const ScheduleTab: React.FC<ScheduleTabProps> = ({ schedule, todaysPatients }) => {
  const [selectedDate, setSelectedDate] = useState<'today' | 'tomorrow' | 'week'>('today');
  const [selectedAppointment, setSelectedAppointment] = useState<typeof schedule[0] | null>(null);
  const [showAddUnavailable, setShowAddUnavailable] = useState(false);
  const [showRescheduleTime, setShowRescheduleTime] = useState(false);
  const [rescheduleTime, setRescheduleTime] = useState('10:00');
  const [appointmentActions, setAppointmentActions] = useState<Record<number, { action: 'rescheduled' | 'cancelled'; time?: string }>>({});
  const [unavailableSlots, setUnavailableSlots] = useState<Array<{ id: string; date: 'today' | 'tomorrow' | 'week'; startTime: string; endTime: string; reason: string }>>([]);
  const [newUnavailable, setNewUnavailable] = useState({
    startTime: '09:00',
    endTime: '10:00',
    reason: 'Personal Time',
  });
  const { toast } = useToast();

  const filteredSchedule = schedule.filter(apt => {
    if (selectedDate === 'today') return apt.date === 'Today';
    if (selectedDate === 'tomorrow') return apt.date === 'Tomorrow';
    return true;
  });

  const filteredUnavailable = unavailableSlots.filter(slot => slot.date === selectedDate);

  const completedCount = todaysPatients.filter(p => p.status === 'completed').length;
  const pendingCount = todaysPatients.filter(p => p.status === 'pending').length;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-muted';
      case 'pending': return 'bg-muted';
      default: return 'bg-muted';
    }
  };

  const handleAddUnavailable = () => {
    if (!newUnavailable.startTime || !newUnavailable.endTime || !newUnavailable.reason) {
      toast({
        title: 'Missing Information',
        description: 'Please fill in all fields',
        variant: 'destructive',
      });
      return;
    }

    const slot = {
      id: Date.now().toString(),
      date: selectedDate,
      startTime: newUnavailable.startTime,
      endTime: newUnavailable.endTime,
      reason: newUnavailable.reason,
    };

    setUnavailableSlots([...unavailableSlots, slot]);
    setNewUnavailable({
      startTime: '09:00',
      endTime: '10:00',
      reason: 'Personal Time',
    });
    setShowAddUnavailable(false);
    toast({
      title: 'Unavailable Time Added',
      description: `You are now unavailable from ${newUnavailable.startTime} to ${newUnavailable.endTime}`,
    });
  };

  const handleDeleteUnavailable = (id: string) => {
    setUnavailableSlots(unavailableSlots.filter(slot => slot.id !== id));
    toast({
      title: 'Unavailable Time Removed',
      description: 'Time slot is now available for appointments',
    });
  };

  const getSummaryTitle = () => {
    if (selectedDate === 'today') return "Today's Summary";
    if (selectedDate === 'tomorrow') return "Tomorrow's Summary";
    return "This Week's Summary";
  };

  if (selectedAppointment) {
    return (
      <div className="space-y-4 animate-fade-in">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={() => setSelectedAppointment(null)}>
            ← Back
          </Button>
          <h2 className="text-lg font-bold text-foreground">Appointment Details</h2>
        </div>

        <Card variant="elevated">
          <CardContent className="p-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
                <span className="text-primary font-bold text-2xl">{selectedAppointment.name[0]}</span>
              </div>
              <div className="flex-1">
                <p className="font-bold text-foreground text-lg">{selectedAppointment.name}</p>
                <p className="text-xs text-primary font-mono font-semibold">{(selectedAppointment as any).healthId}</p>
                <p className="text-sm text-muted-foreground mt-1">{selectedAppointment.type}</p>
                <p className="text-sm text-primary mt-1">{selectedAppointment.time}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Patient Concern */}
        {(selectedAppointment as any).concern && (
          <Card variant="elevated" className="bg-amber-50 border-amber-200">
            <CardContent className="p-4">
              <p className="text-xs font-semibold text-amber-900 mb-2">PATIENT CONCERN</p>
              <p className="text-sm text-amber-900 leading-relaxed">{(selectedAppointment as any).concern}</p>
            </CardContent>
          </Card>
        )}

        {/* Reschedule Time Selection */}
        {showRescheduleTime && (
          <Card variant="elevated" className="bg-primary/5 border border-primary/30">
            <CardContent className="p-4 space-y-3">
              <h3 className="font-bold text-foreground text-sm">Select Reschedule Time</h3>
              <div className="space-y-2">
                <label className="text-xs font-semibold text-muted-foreground">TIME</label>
                <Input
                  type="time"
                  value={rescheduleTime}
                  onChange={e => setRescheduleTime(e.target.value)}
                  className="h-9 text-sm"
                />
              </div>
              <div className="flex gap-2">
                <Button
                  variant="default"
                  size="sm"
                  onClick={() => {
                    setAppointmentActions({
                      ...appointmentActions,
                      [selectedAppointment.id]: { action: 'rescheduled', time: rescheduleTime }
                    });
                    toast({
                      title: 'Appointment Rescheduled',
                      description: `Appointment for ${selectedAppointment.name} rescheduled to ${rescheduleTime}`,
                    });
                    setShowRescheduleTime(false);
                    setSelectedAppointment(null);
                  }}
                  className="flex-1 h-9"
                >
                  Confirm
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowRescheduleTime(false)}
                  className="flex-1 h-9"
                >
                  Cancel
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-foreground">Schedule</h2>
        <Button 
          variant="default" 
          size="sm" 
          onClick={() => setShowAddUnavailable(!showAddUnavailable)}
          className="gap-2"
        >
          <PlusIcon className="w-4 h-4" />
          Mark Unavailable
        </Button>
      </div>

      {/* Add Unavailable Form */}
      {showAddUnavailable && (
        <Card variant="elevated" className="bg-gradient-to-r from-warning/10 to-primary/10">
          <CardContent className="p-4 space-y-3">
            <h3 className="font-bold text-foreground text-sm">Mark Time as Unavailable</h3>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <label className="text-xs font-semibold text-muted-foreground">FROM TIME</label>
                <Input
                  type="time"
                  value={newUnavailable.startTime}
                  onChange={e => setNewUnavailable({ ...newUnavailable, startTime: e.target.value })}
                  className="h-9 text-sm"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-semibold text-muted-foreground">TO TIME</label>
                <Input
                  type="time"
                  value={newUnavailable.endTime}
                  onChange={e => setNewUnavailable({ ...newUnavailable, endTime: e.target.value })}
                  className="h-9 text-sm"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-muted-foreground">REASON / PERSONAL PLAN</label>
              <Input
                type="text"
                placeholder="e.g., Personal Time, Meeting, Break"
                value={newUnavailable.reason}
                onChange={e => setNewUnavailable({ ...newUnavailable, reason: e.target.value })}
                className="h-9 text-sm"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <Button
                variant="default"
                size="sm"
                onClick={handleAddUnavailable}
                className="flex-1 h-9"
              >
                Add
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowAddUnavailable(false)}
                className="flex-1 h-9"
              >
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <Card variant="elevated" className="bg-gradient-success text-success-foreground">
        <CardContent className="p-4">
          <p className="text-sm text-success-foreground/80">{getSummaryTitle()}</p>
          <p className="text-2xl font-bold mt-1">{todaysPatients.length} Appointments</p>
          <p className="text-sm text-success-foreground/80 mt-1">
            {completedCount} completed, {pendingCount} pending
          </p>
        </CardContent>
      </Card>

      {/* Date Filter */}
      <div className="flex gap-2">
        {[
          { label: 'Today', value: 'today' as const },
          { label: 'Tomorrow', value: 'tomorrow' as const },
          { label: 'This Week', value: 'week' as const },
        ].map((tab) => (
          <Button
            key={tab.value}
            variant={selectedDate === tab.value ? 'soft' : 'outline'}
            size="sm"
            onClick={() => setSelectedDate(tab.value)}
          >
            {tab.label}
          </Button>
        ))}
      </div>

      {/* Unavailable Slots Section */}
      {filteredUnavailable.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-sm font-bold text-foreground">Unavailable Times</h3>
          {filteredUnavailable.map(slot => (
            <Card key={slot.id} variant="elevated" className="bg-destructive/10 border border-destructive/30">
              <CardContent className="p-3 flex items-center justify-between">
                <div>
                  <p className="font-semibold text-foreground text-sm">{slot.reason}</p>
                  <p className="text-xs text-muted-foreground mt-1">{slot.startTime} - {slot.endTime}</p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleDeleteUnavailable(slot.id)}
                  className="text-destructive hover:bg-destructive/10"
                >
                  ✕
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <div className="space-y-2">
        {filteredSchedule.map((apt) => {
          const action = appointmentActions[apt.id];
          return (
            <Card 
              key={apt.id} 
              variant="elevated"
              onClick={() => setSelectedAppointment(apt)}
            >
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className={`w-2 h-12 rounded-full ${getStatusColor(apt.status)}`} />
                  <div className="text-center min-w-[70px]">
                    <p className="text-xs font-medium text-foreground">{apt.time.split(' - ')[0]}</p>
                    <p className="text-[10px] text-muted-foreground">{apt.time.split(' ').slice(-1)[0]}</p>
                  </div>
                  <div className="w-px h-10 bg-border" />
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-foreground text-sm">{apt.name}</p>
                      {action && (
                        <span className={`inline-flex items-center text-xs font-semibold px-2 py-0.5 rounded-full ${
                          action.action === 'rescheduled' 
                            ? 'bg-blue-100 text-blue-700'
                            : 'bg-red-100 text-red-700'
                        }`}>
                          {action.action === 'rescheduled' 
                            ? `Rescheduled to ${action.time}`
                            : 'Cancelled'
                          }
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-primary font-mono font-semibold">{(apt as any).healthId}</p>
                    <p className="text-xs text-muted-foreground mt-1">{apt.type}</p>
                    <span className={`inline-block text-xs font-semibold mt-1 px-2 py-0.5 rounded-full ${
                      apt.status === 'completed' ? 'bg-success/10 text-success' : 
                      'bg-primary/10 text-primary'
                    }`}>
                      {apt.status === 'completed' ? 'Completed' : 'Pending'}
                    </span>
                  </div>
                  {apt.status === 'pending' && (
                    <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); setSelectedAppointment(apt); }}>
                      <ChevronRightIcon className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

interface AppointmentRequestsTabProps {
  appointments: typeof DEMO_APPOINTMENT_REQUESTS;
  onAppointmentAccept: (id: string) => void;
  onAppointmentDecline: (id: string) => void;
}

const AppointmentRequestsTab: React.FC<AppointmentRequestsTabProps> = ({ appointments, onAppointmentAccept, onAppointmentDecline }) => {
  return (
    <div className="space-y-4 animate-fade-in">
      <SectionHeader title="Appointment Requests" />
      
      {appointments.length === 0 ? (
        <Card variant="elevated">
          <CardContent className="p-8 text-center">
            <CalendarIcon className="w-12 h-12 text-muted-foreground mx-auto mb-3 opacity-50" />
            <p className="text-foreground font-semibold">No Pending Requests</p>
            <p className="text-sm text-muted-foreground mt-1">All appointment requests have been processed</p>
          </CardContent>
        </Card>
      ) : (
        appointments.map((request) => (
          <Card key={request.id} variant="elevated">
            <CardContent className="p-4 space-y-3">
              {/* Header with Patient Name and Health ID */}
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-foreground text-base">{request.patientName}</h3>
                  <p className="text-xs text-primary font-mono font-semibold">{request.healthId}</p>
                </div>
                <span className="inline-flex items-center gap-1 bg-warning/10 px-2.5 py-1 rounded-full text-xs font-semibold text-warning flex-shrink-0">
                  <ClockIcon className="w-3 h-3" />
                  Pending
                </span>
              </div>

              {/* Phone Number */}
              <div className="bg-muted/50 rounded-lg p-2.5">
                <p className="text-xs text-muted-foreground mb-1">Phone</p>
                <p className="text-sm font-semibold text-foreground">{request.phoneNumber}</p>
              </div>

              {/* Requested Time Slot */}
              <div className="bg-muted/50 rounded-lg p-2.5">
                <p className="text-xs text-muted-foreground mb-1">Requested Time ({request.requestedDate})</p>
                <p className="text-sm font-semibold text-foreground">{request.requestedTimeSlot}</p>
              </div>

              {/* Reason for Appointment */}
              <div className="bg-muted/50 rounded-lg p-2.5">
                <p className="text-xs text-muted-foreground mb-1">Reason for Appointment</p>
                <p className="text-sm font-semibold text-foreground">{request.reason}</p>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2 pt-2">
                <Button
                  variant="outline"
                  className="flex-1 text-destructive border-destructive/30 hover:bg-destructive/10"
                  onClick={() => onAppointmentDecline(request.id)}
                >
                  Decline
                </Button>
                <Button
                  variant="gradient"
                  className="flex-1"
                  onClick={() => onAppointmentAccept(request.id)}
                >
                  Accept
                </Button>
              </div>
            </CardContent>
          </Card>
        ))
      )}
    </div>
  );
};

const FeedbacksPreview: React.FC<{ feedbacks: typeof DEMO_FEEDBACKS }> = ({ feedbacks }) => {
  return (
    <div className="space-y-2">
      {feedbacks.map((feedback) => (
        <Card key={feedback.id} variant="elevated" className="bg-gradient-to-r from-success/5 to-accent/5 border-success/20">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-success/30 to-accent/30 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-success font-bold text-sm">{feedback.avatar}</span>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <p className="font-semibold text-foreground text-sm">{feedback.patientName}</p>
                  <div className="flex gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <span
                        key={i}
                        className={`text-xs ${i < feedback.rating ? 'text-warning' : 'text-muted-foreground/30'}`}
                      >
                        ★
                      </span>
                    ))}
                  </div>
                </div>
                <p className="text-xs text-muted-foreground mb-2">{feedback.date}</p>
                <p className="text-sm text-foreground line-clamp-2">{feedback.feedback}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

interface FeedbacksTabProps {
  feedbacks: typeof DEMO_FEEDBACKS;
}

const FeedbacksTab: React.FC<FeedbacksTabProps> = ({ feedbacks }) => {
  const [selectedFeedback, setSelectedFeedback] = useState<typeof DEMO_FEEDBACKS[0] | null>(null);
  const [filterRating, setFilterRating] = useState<'all' | 1 | 2 | 3 | 4 | 5>('all');
  const [filterCategory, setFilterCategory] = useState<'all' | 'consultation' | 'follow-up' | 'check-up'>('all');

  const filteredFeedbacks = feedbacks.filter(fb => {
    const ratingMatch = filterRating === 'all' || fb.rating === filterRating;
    const categoryMatch = filterCategory === 'all' || fb.category === filterCategory;
    return ratingMatch && categoryMatch;
  });

  const avgRating = (feedbacks.reduce((sum, fb) => sum + fb.rating, 0) / feedbacks.length).toFixed(1);
  const totalFeedbacks = feedbacks.length;

  if (selectedFeedback) {
    return (
      <div className="space-y-4 animate-fade-in">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={() => setSelectedFeedback(null)}>
            ← Back
          </Button>
          <h2 className="text-lg font-bold text-foreground">Feedback Details</h2>
        </div>

        <Card variant="elevated" className="bg-gradient-to-r from-success/10 to-accent/10">
          <CardContent className="p-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-gradient-to-br from-success/40 to-accent/40 rounded-full flex items-center justify-center">
                <span className="text-success font-bold text-2xl">{selectedFeedback.avatar}</span>
              </div>
              <div className="flex-1">
                <p className="font-bold text-foreground text-lg">{selectedFeedback.patientName}</p>
                <p className="text-xs text-primary font-mono font-semibold">{selectedFeedback.healthId}</p>
                <div className="flex items-center gap-2 mt-2">
                  <div className="flex gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <span
                        key={i}
                        className={`text-lg ${i < selectedFeedback.rating ? 'text-warning' : 'text-muted-foreground/30'}`}
                      >
                        ★
                      </span>
                    ))}
                  </div>
                  <span className="text-sm font-bold text-warning">{selectedFeedback.rating}/5</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="bg-muted/40 rounded-lg p-4 border border-border">
          <p className="text-xs text-muted-foreground font-semibold mb-2">FEEDBACK</p>
          <p className="text-foreground text-sm leading-relaxed">{selectedFeedback.feedback}</p>
        </div>

        <div className="grid grid-cols-2 gap-2 text-center">
          <div className="bg-primary/10 rounded-lg p-3">
            <p className="text-xs text-muted-foreground">Category</p>
            <p className="text-sm font-bold text-primary mt-1 capitalize">{selectedFeedback.category}</p>
          </div>
          <div className="bg-success/10 rounded-lg p-3">
            <p className="text-xs text-muted-foreground">Date</p>
            <p className="text-sm font-bold text-success mt-1">{selectedFeedback.date}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 animate-fade-in">
      <h2 className="text-xl font-bold text-foreground">Patient Feedbacks</h2>

      {/* Rating Overview */}
      <Card variant="elevated" className="bg-gradient-to-r from-warning/10 to-success/10">
        <CardContent className="p-4">
          <div className="grid grid-cols-2 gap-4 text-center">
            <div>
              <p className="text-3xl font-bold text-warning">{avgRating}</p>
              <div className="flex justify-center gap-0.5 mt-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <span
                    key={i}
                    className={`text-sm ${i < Math.round(parseFloat(avgRating)) ? 'text-warning' : 'text-muted-foreground/30'}`}
                  >
                    ★
                  </span>
                ))}
              </div>
              <p className="text-xs text-muted-foreground mt-1">Average Rating</p>
            </div>
            <div>
              <p className="text-3xl font-bold text-success">{totalFeedbacks}</p>
              <p className="text-xs text-muted-foreground mt-3">Total Feedbacks</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Filter Tabs - Rating */}
      <div>
        <p className="text-xs text-muted-foreground font-semibold mb-2">FILTER BY RATING</p>
        <div className="flex gap-2 overflow-x-auto pb-2">
          <Button
            variant={filterRating === 'all' ? 'soft' : 'outline'}
            size="sm"
            onClick={() => setFilterRating('all')}
          >
            All
          </Button>
          {[5, 4, 3, 2, 1].map((rating) => (
            <Button
              key={rating}
              variant={filterRating === rating ? 'soft' : 'outline'}
              size="sm"
              onClick={() => setFilterRating(rating as any)}
              className="gap-1 whitespace-nowrap"
            >
              {rating}★
            </Button>
          ))}
        </div>
      </div>

      {/* Filter Tabs - Category */}
      <div>
        <p className="text-xs text-muted-foreground font-semibold mb-2">FILTER BY TYPE</p>
        <div className="flex gap-2 overflow-x-auto pb-2">
          {[
            { label: 'All', value: 'all' as const },
            { label: 'Consultation', value: 'consultation' as const },
            { label: 'Follow-up', value: 'follow-up' as const },
            { label: 'Check-up', value: 'check-up' as const },
          ].map((cat) => (
            <Button
              key={cat.value}
              variant={filterCategory === cat.value ? 'soft' : 'outline'}
              size="sm"
              onClick={() => setFilterCategory(cat.value)}
              className="whitespace-nowrap"
            >
              {cat.label}
            </Button>
          ))}
        </div>
      </div>

      {/* Feedbacks List */}
      <div className="space-y-3">
        {filteredFeedbacks.length > 0 ? (
          filteredFeedbacks.map((feedback) => (
            <Card
              key={feedback.id}
              variant="interactive"
              onClick={() => setSelectedFeedback(feedback)}
              className="cursor-pointer transition-all hover:shadow-md active:scale-95 bg-gradient-to-r from-success/5 to-accent/5 border-success/20"
            >
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-success/40 to-accent/40 rounded-full flex items-center justify-center flex-shrink-0 shadow-sm">
                    <span className="text-success font-bold">{feedback.avatar}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <p className="font-semibold text-foreground">{feedback.patientName}</p>
                      <div className="flex gap-0.5 flex-shrink-0">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <span
                            key={i}
                            className={`text-xs ${i < feedback.rating ? 'text-warning' : 'text-muted-foreground/30'}`}
                          >
                            ★
                          </span>
                        ))}
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground mb-2">{feedback.date} • {feedback.category}</p>
                    <p className="text-sm text-foreground line-clamp-2">{feedback.feedback}</p>
                  </div>
                  <ChevronRightIcon className="w-5 h-5 text-muted-foreground flex-shrink-0" />
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <Card variant="elevated">
            <CardContent className="p-8 text-center">
              <BellIcon className="w-12 h-12 text-muted-foreground mx-auto mb-3 opacity-50" />
              <p className="text-foreground font-semibold">No Feedbacks Found</p>
              <p className="text-sm text-muted-foreground mt-1">No feedbacks match your filters</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

interface NotificationsTabProps {
  notifications: typeof DEMO_NOTIFICATIONS;
}

const NotificationsTab: React.FC<NotificationsTabProps> = ({ notifications }) => {
  return (
    <div className="space-y-4 animate-fade-in">
      <h2 className="text-lg font-bold text-foreground">Notifications</h2>
      <div className="space-y-3">
        {notifications.length > 0 ? (
          notifications.map((notif) => (
            <Card key={notif.id} variant="elevated" className={`${
              notif.priority === 'high' ? 'border-destructive/30 bg-destructive/5' :
              notif.priority === 'medium' ? 'border-warning/30 bg-warning/5' :
              'border-primary/30 bg-primary/5'
            }`}>
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <div className="text-2xl mt-0.5">{notif.icon}</div>
                  <div className="flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1">
                        <p className="font-bold text-foreground text-sm">{notif.title}</p>
                        <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{notif.description}</p>
                      </div>
                      {notif.priority === 'high' && (
                        <span className="bg-destructive/20 text-destructive text-[10px] font-bold px-2 py-1 rounded-full whitespace-nowrap">URGENT</span>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">{notif.date}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <Card variant="elevated">
            <CardContent className="p-8 text-center">
              <BellIcon className="w-12 h-12 text-muted-foreground mx-auto mb-3 opacity-50" />
              <p className="text-foreground font-semibold">No Notifications</p>
              <p className="text-sm text-muted-foreground mt-1">You're all caught up!</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

interface DoctorProfileTabProps {
  onLogout: () => void;
}

const DoctorProfileTab: React.FC<DoctorProfileTabProps> = ({ onLogout }) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [editDoctorInfo, setEditDoctorInfo] = useState(false);
  const [editHospitalInfo, setEditHospitalInfo] = useState(false);
  const [activeSettingModal, setActiveSettingModal] = useState<string | null>(null);
  
  // Doctor Information State
  const [doctorInfo, setDoctorInfo] = useState({
    licenseNumber: 'MH/2025/123456',
    registrationYear: '2018',
    specialization: 'Cardiology & Cardiac Surgery',
    phone: '+91-98765-43210',
  });

  // Hospital Information State
  const [hospitalInfo, setHospitalInfo] = useState({
    name: 'City Heart Hospital',
    address: '123 Medical Avenue, Healthcare District, Metro City 560001',
    department: 'Cardiology',
    workingHours: '9:00 AM - 6:00 PM',
    contact: '+91-80-12345678',
  });

  const handleSaveDoctorInfo = () => {
    setEditDoctorInfo(false);
    toast({
      title: 'Saved Successfully',
      description: 'Doctor information has been updated.',
    });
  };

  const handleSaveHospitalInfo = () => {
    setEditHospitalInfo(false);
    toast({
      title: 'Saved Successfully',
      description: 'Hospital information has been updated.',
    });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Profile Header Card */}
      <Card variant="elevated" className="bg-gradient-to-br from-primary/10 to-success/10">
        <CardContent className="pt-6 pb-6">
          <div className="flex items-start gap-4">
            <div className="w-24 h-24 bg-gradient-success rounded-2xl flex items-center justify-center shadow-glow flex-shrink-0">
              <StethoscopeIcon className="w-12 h-12 text-success-foreground" />
            </div>
            <div className="flex-1">
              <h2 className="text-2xl font-bold text-foreground">Dr. {user?.name || 'Doctor'}</h2>
              <p className="text-sm text-primary font-semibold mt-1">{doctorInfo.specialization}</p>
              <div className="flex items-center gap-2 mt-2">
                <div className="inline-flex items-center gap-2 bg-success/20 px-3 py-1 rounded-full">
                  <CheckCircleIcon className="w-4 h-4 text-success" />
                  <span className="text-xs font-semibold text-success">Verified Provider</span>
                </div>
              </div>
              <p className="text-xs text-muted-foreground mt-2">{hospitalInfo.name} • 8+ years experience</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Doctor Information */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-lg font-bold text-foreground">Doctor Information</h3>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setEditDoctorInfo(!editDoctorInfo)}
            className="text-primary"
          >
            {editDoctorInfo ? 'Cancel' : 'Edit'}
          </Button>
        </div>
        <Card variant="elevated">
          <CardContent className={`p-4 space-y-4 ${editDoctorInfo ? 'bg-primary/5' : ''}`}>
            {editDoctorInfo ? (
              <>
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-muted-foreground">License Number</label>
                  <Input
                    value={doctorInfo.licenseNumber}
                    onChange={(e) => setDoctorInfo({ ...doctorInfo, licenseNumber: e.target.value })}
                    className="h-9"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-muted-foreground">Registration Year</label>
                  <Input
                    value={doctorInfo.registrationYear}
                    onChange={(e) => setDoctorInfo({ ...doctorInfo, registrationYear: e.target.value })}
                    className="h-9"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-muted-foreground">Specialization</label>
                  <Input
                    value={doctorInfo.specialization}
                    onChange={(e) => setDoctorInfo({ ...doctorInfo, specialization: e.target.value })}
                    className="h-9"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-muted-foreground">Phone Number</label>
                  <Input
                    value={doctorInfo.phone}
                    onChange={(e) => setDoctorInfo({ ...doctorInfo, phone: e.target.value })}
                    className="h-9"
                  />
                </div>
                <Button
                  className="w-full"
                  onClick={handleSaveDoctorInfo}
                >
                  Save Changes
                </Button>
              </>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-muted-foreground">License Number</p>
                    <p className="text-sm font-medium text-foreground">{doctorInfo.licenseNumber}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-muted-foreground">Registration Year</p>
                    <p className="text-sm font-medium text-foreground">{doctorInfo.registrationYear}</p>
                  </div>
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-muted-foreground">Specialization</p>
                  <p className="text-sm font-medium text-foreground">{doctorInfo.specialization}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-muted-foreground">Email Address</p>
                  <p className="text-sm font-medium text-foreground">{user?.email || 'doctor@hospital.com'}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-muted-foreground">Phone Number</p>
                  <p className="text-sm font-medium text-foreground">{doctorInfo.phone}</p>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Hospital Information */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-lg font-bold text-foreground">Hospital Information</h3>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setEditHospitalInfo(!editHospitalInfo)}
            className="text-primary"
          >
            {editHospitalInfo ? 'Cancel' : 'Edit'}
          </Button>
        </div>
        <Card variant="elevated" className={`border-primary/30 ${editHospitalInfo ? 'bg-primary/10' : 'bg-primary/5'}`}>
          <CardContent className="p-4 space-y-4">
            {editHospitalInfo ? (
              <>
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-muted-foreground">Hospital Name</label>
                  <Input
                    value={hospitalInfo.name}
                    onChange={(e) => setHospitalInfo({ ...hospitalInfo, name: e.target.value })}
                    className="h-9"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-muted-foreground">Address</label>
                  <Input
                    value={hospitalInfo.address}
                    onChange={(e) => setHospitalInfo({ ...hospitalInfo, address: e.target.value })}
                    className="h-9"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-muted-foreground">Department</label>
                    <Input
                      value={hospitalInfo.department}
                      onChange={(e) => setHospitalInfo({ ...hospitalInfo, department: e.target.value })}
                      className="h-9"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-muted-foreground">Working Hours</label>
                    <Input
                      value={hospitalInfo.workingHours}
                      onChange={(e) => setHospitalInfo({ ...hospitalInfo, workingHours: e.target.value })}
                      className="h-9"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-muted-foreground">Hospital Contact</label>
                  <Input
                    value={hospitalInfo.contact}
                    onChange={(e) => setHospitalInfo({ ...hospitalInfo, contact: e.target.value })}
                    className="h-9"
                  />
                </div>
                <Button
                  className="w-full"
                  onClick={handleSaveHospitalInfo}
                >
                  Save Changes
                </Button>
              </>
            ) : (
              <>
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-muted-foreground">Hospital Name</p>
                  <p className="text-sm font-bold text-primary">{hospitalInfo.name}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-muted-foreground">Address</p>
                  <p className="text-sm text-foreground">{hospitalInfo.address}</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-muted-foreground">Department</p>
                    <p className="text-sm font-medium text-foreground">{hospitalInfo.department}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-muted-foreground">Working Hours</p>
                    <p className="text-sm font-medium text-foreground">{hospitalInfo.workingHours}</p>
                  </div>
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-muted-foreground">Hospital Contact</p>
                  <p className="text-sm text-foreground">{hospitalInfo.contact}</p>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Professional Statistics */}
      <div className="space-y-3">
        <h3 className="text-lg font-bold text-foreground px-1">Professional Stats</h3>
        <div className="grid grid-cols-2 gap-3">
          <Card variant="elevated">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-primary">1,245</p>
              <p className="text-xs text-muted-foreground mt-1">Patients Treated</p>
            </CardContent>
          </Card>
          <Card variant="elevated">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-success">4.8</p>
              <p className="text-xs text-muted-foreground mt-1">Average Rating</p>
            </CardContent>
          </Card>
          <Card variant="elevated">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-accent">156</p>
              <p className="text-xs text-muted-foreground mt-1">Positive Reviews</p>
            </CardContent>
          </Card>
          <Card variant="elevated">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-warning">8+</p>
              <p className="text-xs text-muted-foreground mt-1">Years Experience</p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Quick Settings */}
      <div className="space-y-3">
        <h3 className="text-lg font-bold text-foreground px-1">Settings & Preferences</h3>
        <div className="space-y-2">
          <Card
            variant="interactive"
            className="p-0 cursor-pointer active:scale-95 transition-transform"
            onClick={() => setActiveSettingModal('license')}
          >
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
                  <FileTextIcon className="w-5 h-5" />
                </div>
                <span className="flex-1 font-medium text-foreground">Medical License</span>
                <ChevronRightIcon className="w-5 h-5 text-muted-foreground" />
              </div>
            </CardContent>
          </Card>
          <Card
            variant="interactive"
            className="p-0 cursor-pointer active:scale-95 transition-transform"
            onClick={() => setActiveSettingModal('practice')}
          >
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-success/10 rounded-xl flex items-center justify-center text-success">
                  <ActivityIcon className="w-5 h-5" />
                </div>
                <span className="flex-1 font-medium text-foreground">Practice Settings</span>
                <ChevronRightIcon className="w-5 h-5 text-muted-foreground" />
              </div>
            </CardContent>
          </Card>
          <Card
            variant="interactive"
            className="p-0 cursor-pointer active:scale-95 transition-transform"
            onClick={() => setActiveSettingModal('app')}
          >
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-warning/10 rounded-xl flex items-center justify-center text-warning">
                  <SettingsIcon className="w-5 h-5" />
                </div>
                <span className="flex-1 font-medium text-foreground">App Settings</span>
                <ChevronRightIcon className="w-5 h-5 text-muted-foreground" />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Settings Modal */}
      {activeSettingModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center p-4 animate-fade-in">
          <Card className="w-full sm:max-w-md rounded-3xl sm:rounded-2xl shadow-2xl border-0 overflow-hidden">
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-primary/20 to-primary/10 p-6 flex items-center justify-between border-b border-primary/10">
              <div className="flex items-center gap-3">
                {activeSettingModal === 'license' && (
                  <>
                    <div className="w-10 h-10 bg-primary/20 rounded-lg flex items-center justify-center">
                      <FileTextIcon className="w-5 h-5 text-primary" />
                    </div>
                    <h2 className="text-lg font-bold text-foreground">Medical License</h2>
                  </>
                )}
                {activeSettingModal === 'practice' && (
                  <>
                    <div className="w-10 h-10 bg-success/20 rounded-lg flex items-center justify-center">
                      <ActivityIcon className="w-5 h-5 text-success" />
                    </div>
                    <h2 className="text-lg font-bold text-foreground">Practice Settings</h2>
                  </>
                )}
                {activeSettingModal === 'app' && (
                  <>
                    <div className="w-10 h-10 bg-warning/20 rounded-lg flex items-center justify-center">
                      <SettingsIcon className="w-5 h-5 text-warning" />
                    </div>
                    <h2 className="text-lg font-bold text-foreground">App Settings</h2>
                  </>
                )}
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setActiveSettingModal(null)}
                className="h-8 w-8 p-0"
              >
                <XIcon className="w-5 h-5" />
              </Button>
            </div>

            {/* Modal Content */}
            <CardContent className="p-6 space-y-4">
              {activeSettingModal === 'license' && (
                <div className="space-y-4">
                  <div className="bg-success/10 rounded-xl p-4 border border-success/20">
                    <div className="flex items-start gap-3">
                      <CheckCircleIcon className="w-6 h-6 text-success mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="font-bold text-success">License Verified</p>
                        <p className="text-sm text-foreground/70 mt-1">Your medical license is active and in good standing.</p>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <div className="space-y-1">
                      <p className="text-xs font-semibold text-muted-foreground">License Number</p>
                      <p className="text-sm font-mono bg-muted/50 p-2 rounded">{doctorInfo.licenseNumber}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs font-semibold text-muted-foreground">Registration Year</p>
                      <p className="text-sm font-mono bg-muted/50 p-2 rounded">{doctorInfo.registrationYear}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs font-semibold text-muted-foreground">Last Verified</p>
                      <p className="text-sm font-mono bg-muted/50 p-2 rounded">January 28, 2026</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs font-semibold text-muted-foreground">Renewal Date</p>
                      <p className="text-sm font-mono bg-muted/50 p-2 rounded">December 31, 2027</p>
                    </div>
                  </div>
                  <Button className="w-full" onClick={() => setActiveSettingModal(null)}>
                    Done
                  </Button>
                </div>
              )}

              {activeSettingModal === 'practice' && (
                <div className="space-y-4">
                  <div className="space-y-3">
                    <div className="space-y-2">
                      <label className="text-xs font-semibold text-muted-foreground">Consultation Fee (₹)</label>
                      <Input type="number" defaultValue="500" className="h-10" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-semibold text-muted-foreground">Appointment Duration (minutes)</label>
                      <Input type="number" defaultValue="30" className="h-10" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-semibold text-muted-foreground">Break Time between Appointments</label>
                      <Input type="number" defaultValue="10" className="h-10" placeholder="minutes" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-semibold text-muted-foreground">Max Appointments per Day</label>
                      <Input type="number" defaultValue="20" className="h-10" />
                    </div>
                  </div>
                  <div className="pt-2 space-y-2 flex gap-2">
                    <Button variant="outline" className="flex-1" onClick={() => setActiveSettingModal(null)}>
                      Cancel
                    </Button>
                    <Button className="flex-1" onClick={() => {
                      toast({
                        title: 'Settings Saved',
                        description: 'Your practice settings have been updated.',
                      });
                      setActiveSettingModal(null);
                    }}>
                      Save
                    </Button>
                  </div>
                </div>
              )}

              {activeSettingModal === 'app' && (
                <div className="space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                      <div className="flex items-center gap-2">
                        <BellIcon className="w-5 h-5 text-primary" />
                        <span className="font-medium text-foreground">Push Notifications</span>
                      </div>
                      <input type="checkbox" defaultChecked className="w-5 h-5" />
                    </div>
                    <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                      <div className="flex items-center gap-2">
                        <MailIcon className="w-5 h-5 text-primary" />
                        <span className="font-medium text-foreground">Email Notifications</span>
                      </div>
                      <input type="checkbox" defaultChecked className="w-5 h-5" />
                    </div>
                    <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                      <div className="flex items-center gap-2">
                        <LockIcon className="w-5 h-5 text-primary" />
                        <span className="font-medium text-foreground">Two-Factor Authentication</span>
                      </div>
                      <input type="checkbox" defaultChecked className="w-5 h-5" />
                    </div>
                  </div>
                  <Button className="w-full" onClick={() => {
                    toast({
                      title: 'Settings Saved',
                      description: 'Your app preferences have been updated.',
                    });
                    setActiveSettingModal(null);
                  }}>
                    Save Preferences
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Sign Out Button */}
      <Button
        variant="outline"
        className="w-full gap-2 text-destructive border-destructive/30 hover:bg-destructive/10 h-11"
        onClick={onLogout}
      >
        <LogOutIcon className="w-5 h-5" />
        Sign Out
      </Button>
    </div>
  );
};

export default DoctorDashboard;
