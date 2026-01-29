import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import {
  MobileLayout,
  DashboardHeader,
  BottomNav,
  StatCard,
  QuickAction,
  SectionHeader,
} from '@/components/layout/MobileLayout';
import {
  HeartPulseIcon,
  HealthIdIcon,
  ClipboardListIcon,
  BellIcon,
  MapPinIcon,
  SettingsIcon,
  HomeIcon,
  PlusIcon,
  CalendarIcon,
  FileTextIcon,
  ActivityIcon,
  UsersIcon,
  PillIcon,
  ChevronRightIcon,
  QrCodeIcon,
} from '@/components/icons/HealthcareIcons';
import { Inbox, User, AlertTriangle, ChevronLeft as ChevronLeftIcon, Pencil as PencilIcon, Trash2 as TrashIcon, RefreshCw as RefreshIcon, Download as DownloadIcon, Phone as PhoneIcon, Mail as MailIcon, AlertCircle as AlertCircleIcon } from 'lucide-react';
import OverflowMenu from '@/components/patient/OverflowMenu';
import AddRecordModal from '@/components/patient/AddRecordModal';
import Model3DPage from '@/components/patient/Model3DPage';
import EmergencyQRModal from '@/components/patient/EmergencyQRModal';
import OnlineAppointment from '@/components/patient/OnlineAppointment';
import PharmaciesModal from '@/components/patient/PharmaciesModal';
import MedicinesModal from '@/components/patient/MedicinesModal';
import HealthcareSchemesModal from '@/components/patient/HealthcareSchemesModal';
import AccessRequestsPanel, {
  type PatientAccessRequestItem,
  type AccessRequestStatus,
} from '@/components/patient/AccessRequestsPanel';
import ActiveSessionCard from '@/components/patient/ActiveSessionCard';
import AddFamilyMemberModal from '@/components/patient/AddFamilyMemberModal';
import HealthTrendsModal from '@/components/patient/HealthTrendsModal';
import SessionFeedbackModal from '@/components/patient/SessionFeedbackModal';
import { useFamilyMembers } from '@/hooks/useFamilyMembers';
import { useAccessRequests } from '@/hooks/useAccessRequests';

type TabType = 'home' | 'records' | 'reminders' | 'family' | 'profile' | '3d-model' | 'appointment' | 'access-requests';

type EmergencyData = {
  name: string;
  age: number;
  gender: string;
  bloodGroup: string;
  allergies: string[];
  chronicConditions: string[];
  emergencyContact: string;
  criticalNotes?: string;
};

const PatientDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<TabType>('home');
  const [showQRModal, setShowQRModal] = useState(false);
  const [appointmentsOpen, setAppointmentsOpen] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState<any | null>(null);
  const [addRecordOpen, setAddRecordOpen] = useState(false);
  const [pharmaciesOpen, setPharmaciesOpen] = useState(false);
  const [medicinesOpen, setMedicinesOpen] = useState(false);
  const [refreshReminders, setRefreshReminders] = useState(0);
  const [schemesOpen, setSchemesOpen] = useState(false);
  const [selectedRecordFromHome, setSelectedRecordFromHome] = useState<any | null>(null);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [feedbackSession, setFeedbackSession] = useState<{
    doctorName: string;
    hospitalName?: string;
  } | null>(null);

  const [emergencyData, setEmergencyData] = useState<EmergencyData | null>(null);
  const [recordsCount, setRecordsCount] = useState<number | null>(null);
  const [recentRecords, setRecentRecords] = useState<any[]>([]);
  const [healthIdInfo, setHealthIdInfo] = useState({
    healthId: user?.healthId || 'HID-2024-001234',
    issuedDate: '2024-01-15',
    expiryDate: '2025-01-15',
    status: 'Active',
  });

  // Use the new access requests hook
  const { 
    pendingRequests, 
    activeSession, 
    isLoading: requestsLoading,
    approveRequest,
    rejectRequest,
    cancelSession,
  } = useAccessRequests();

  const pendingPanelItems = useMemo<PatientAccessRequestItem[]>(
    () =>
      pendingRequests.map((r) => ({
        id: r.id,
        doctor_id: r.doctor_id,
        patient_id: r.patient_id,
        status: r.status as AccessRequestStatus,
        reason: r.reason,
        created_at: r.created_at,
        is_accepted: r.is_accepted,
        accepted_at: r.accepted_at,
        access_session_id: r.access_session_id,
        doctorName: r.doctorName,
        doctorEmail: r.doctorEmail,
        hospitalName: r.hospitalName,
        specialization: r.specialization,
      })),
    [pendingRequests]
  );

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const resolvedEmergencyData = useMemo<EmergencyData>(() => {
    // Safe defaults when user hasn't filled emergency info.
    return (
      emergencyData ?? {
        name: user?.name || 'Patient',
        age: 0,
        gender: 'Not set',
        bloodGroup: 'Not set',
        allergies: [],
        chronicConditions: [],
        emergencyContact: 'Not set',
        criticalNotes: undefined,
      }
    );
  }, [emergencyData, user?.name]);

  useEffect(() => {
    if (!user?.id) return;

    const fetchEmergency = async () => {
      try {
        // Try to fetch with age and gender columns
        let { data, error } = await supabase
          .from('emergency_data')
          .select('blood_group, allergies, chronic_conditions, emergency_contact, emergency_phone, critical_notes, age, gender')
          .eq('patient_id', user.id)
          .maybeSingle();

        // If error, try without the new columns (fallback)
        if (error && error.message?.includes('column')) {
          const { data: fallbackData, error: fallbackError } = await supabase
            .from('emergency_data')
            .select('blood_group, allergies, chronic_conditions, emergency_contact, emergency_phone, critical_notes')
            .eq('patient_id', user.id)
            .maybeSingle();
          
          if (fallbackError) {
            throw fallbackError;
          }
          data = fallbackData;
          error = null;
        }

        if (error) {
          console.error('Fetch emergency error:', error);
          return;
        }

        setEmergencyData({
          name: user?.name || 'Patient',
          age: data?.age || 0,
          gender: data?.gender || 'Not set',
          bloodGroup: data?.blood_group || 'Not set',
          allergies: data?.allergies || [],
          chronicConditions: data?.chronic_conditions || [],
          emergencyContact: data?.emergency_phone || data?.emergency_contact || 'Not set',
          criticalNotes: data?.critical_notes || undefined,
        });
      } catch (error) {
        console.error('Emergency fetch error:', error);
        // Set defaults on error
        setEmergencyData({
          name: user?.name || 'Patient',
          age: 0,
          gender: 'Not set',
          bloodGroup: 'Not set',
          allergies: [],
          chronicConditions: [],
          emergencyContact: 'Not set',
          criticalNotes: undefined,
        });
      }
    };

    fetchEmergency();
  }, [toast, user?.id, user?.name]);

  // fetch records count
  const fetchRecordsCount = async () => {
    if (!user?.id) return;
    const { count, error } = await supabase
      .from('health_records')
      .select('*', { count: 'exact', head: true })
      .eq('patient_id', user.id);
    if (!error) setRecordsCount(count ?? 0);
  };

  const fetchRecentRecords = async () => {
    if (!user?.id) return;
    const { data, error } = await supabase
      .from('health_records')
      .select('*')
      .eq('patient_id', user.id)
      .order('created_at', { ascending: false })
      .limit(5);

    if (error) return;
    setRecentRecords(data ?? []);
  };

  useEffect(() => {
    fetchRecordsCount();
    fetchRecentRecords();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  useEffect(() => {
    // refresh recent records when count changes (e.g., after adding)
    fetchRecentRecords();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recordsCount]);

  // Demo appointments - replace with real fetch when available
  const demoAppointments = useMemo(() => {
    const now = new Date();
    const make = (daysOffset: number, time: string, doctor: string, hospital: string) => {
      const d = new Date(now.getTime() + daysOffset * 24 * 60 * 60 * 1000);
      return {
        id: `apt-${daysOffset}`,
        doctorName: doctor,
        hospitalName: hospital,
        datetime: d.toISOString(),
        dateLabel: d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }),
        timeLabel: time,
        location: `${hospital} • Building A`,
        notes: 'Bring previous prescriptions and ID',
        status: daysOffset === 0 ? 'today' : 'upcoming',
      };
    };

    return [
      make(0, '10:30 AM', 'Dr. Asha Patel', 'City Hospital'),
      make(3, '2:00 PM', 'Dr. Ravi Kumar', 'Sunrise Clinic'),
      make(12, '11:00 AM', 'Dr. Meera Joshi', 'HealthPlus Centre'),
    ];
  }, []);

  const fetchAccessRequests = async () => {
    // Deprecated: using new useAccessRequests hook instead
  };

  const handleApproveRequest = (requestId: string) => {
    approveRequest(requestId);
  };

  const handleRejectRequest = (requestId: string, reason?: string) => {
    rejectRequest(requestId, reason);
  };

  const handleSessionCancel = async () => {
    // Show feedback modal if there's an active session
    if (activeSession) {
      setFeedbackSession({
        doctorName: activeSession.doctor_name || 'Doctor',
        hospitalName: activeSession.hospital_name,
      });
      setShowFeedbackModal(true);
    }
    
    // Cancel the session
    await cancelSession();
  };

  const handleFeedbackSubmit = (feedback: { rating: number; review: string }) => {
    // Here you would typically send the feedback to your backend
    console.log('Feedback submitted:', feedback, 'for doctor:', feedbackSession?.doctorName);
    
    // In a real app, save to database
    // For now, just show success
    toast({
      title: 'Thank you!',
      description: 'Your feedback has been recorded and will help improve our services.',
    });
  };

  const navItems = [
    { icon: <HomeIcon className="w-5 h-5" />, label: 'Home', isActive: activeTab === 'home', onClick: () => setActiveTab('home') },
    { icon: <FileTextIcon className="w-5 h-5" />, label: 'Records', isActive: activeTab === 'records', onClick: () => setActiveTab('records') },
    { icon: <BellIcon className="w-5 h-5" />, label: 'Reminders', badge: 3, isActive: activeTab === 'reminders', onClick: () => setActiveTab('reminders') },
    { icon: <User className="w-5 h-5" />, label: '3D Model', isActive: activeTab === '3d-model', onClick: () => setActiveTab('3d-model') },
    { icon: <SettingsIcon className="w-5 h-5" />, label: 'Profile', isActive: activeTab === 'profile', onClick: () => setActiveTab('profile') },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'home':
            return (
              <HomeTab
                pendingAccessRequestsCount={pendingRequests.length}
                onReviewAccessRequests={() => setActiveTab('access-requests')}
                onShowQR={() => setShowQRModal(true)}
                onBookAppointment={() => setActiveTab('appointment')}
                onOpenRecords={() => setActiveTab('records')}
                onOpenUpcoming={() => setAppointmentsOpen(true)}
                onAddRecord={() => setAddRecordOpen(true)}
                onOpenPharmacies={() => setPharmaciesOpen(true)}
                onOpenMedicines={() => setMedicinesOpen(true)}
                onSelectRecord={(record) => setSelectedRecordFromHome(record)}
                onOpenSchemes={() => setSchemesOpen(true)}
                recordsCount={recordsCount}
                recentRecords={recentRecords}
                healthId={healthIdInfo.healthId}
              />
            );
      case 'records':
        return <RecordsTab refreshKey={recordsCount} />;
      case 'reminders':
        return <RemindersTab />;
      case 'family':
        return <FamilyTab />;
      case 'profile':
        return <ProfileTab onLogout={handleLogout} setEmergencyData={setEmergencyData} healthIdInfo={healthIdInfo} setHealthIdInfo={setHealthIdInfo} />;
      case '3d-model':
        return <Model3DPage />;
      case 'appointment':
        return <OnlineAppointment onBack={() => setActiveTab('home')} />;
      case 'access-requests':
        return (
          <div className="space-y-4">
            {/* Active Session - shown first if there is one */}
            {activeSession && (
              <ActiveSessionCard 
                session={activeSession}
                isLoading={requestsLoading}
                onCancel={handleSessionCancel}
              />
            )}
            
            {/* Pending Requests */}
            <AccessRequestsPanel
              items={pendingPanelItems}
              loading={requestsLoading}
              onApprove={handleApproveRequest}
              onReject={handleRejectRequest}
            />
          </div>
        );
      default:
        return (
          <HomeTab
            pendingAccessRequestsCount={pendingRequests.length}
            onReviewAccessRequests={() => setActiveTab('access-requests')}
            onShowQR={() => setShowQRModal(true)}
            onBookAppointment={() => setActiveTab('appointment')}
            onOpenRecords={() => setActiveTab('records')}
            onOpenUpcoming={() => setAppointmentsOpen(true)}
            onAddRecord={() => setAddRecordOpen(true)}
            onOpenPharmacies={() => setPharmaciesOpen(true)}
            onOpenMedicines={() => setMedicinesOpen(true)}
            onSelectRecord={(record) => setSelectedRecordFromHome(record)}
            onOpenSchemes={() => setSchemesOpen(true)}
            recordsCount={recordsCount}
            recentRecords={recentRecords}
          />
        );
    }
  };

  const is3DModelTab = activeTab === '3d-model';

  return (
    <>
      <MobileLayout
        header={
          <DashboardHeader
            title={`Hello, ${user?.name?.split(' ')[0] || 'Patient'}`}
            subtitle="How are you feeling today?"
            avatar={
              <div className="w-11 h-11 bg-gradient-primary rounded-full flex items-center justify-center shadow-md">
                <span className="text-primary-foreground font-bold text-lg">
                  {user?.name?.[0] || 'P'}
                </span>
              </div>
            }
            actions={
              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="sm"
                  className="gap-2 relative"
                  onClick={() => setActiveTab('access-requests')}
                >
                  <Inbox className="w-4 h-4" />
                  <span className="text-xs font-semibold">Requests</span>
                  {pendingRequests.length > 0 ? (
                    <span className="ml-1 w-5 h-5 bg-accent text-accent-foreground text-[10px] font-bold rounded-full flex items-center justify-center">
                      {pendingRequests.length > 9 ? '9+' : pendingRequests.length}
                    </span>
                  ) : null}
                </Button>
                <OverflowMenu onNavigate={(tab) => setActiveTab(tab as TabType)} />
              </div>
            }
          />
        }
        footer={<BottomNav items={navItems} />}
      >
        <div className={is3DModelTab ? "h-[calc(100vh-152px)] w-full overflow-hidden" : "px-5 py-4"}>
          {renderContent()}
        </div>
      </MobileLayout>
      
      <EmergencyQRModal
        open={showQRModal}
        onClose={() => setShowQRModal(false)}
        patientData={resolvedEmergencyData}
      />

      {/* RequestsInboxSheet removed - access requests now handled in access-requests tab */}
      {appointmentsOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
          <div className="absolute inset-0 bg-black/40" onClick={() => setAppointmentsOpen(false)} />
          <div className="w-full max-w-xl bg-background rounded-t-2xl sm:rounded-lg shadow-xl p-4 z-10">
            <AppointmentsPanel
              appointments={demoAppointments}
              onClose={() => setAppointmentsOpen(false)}
              onOpen={(apt) => {
                // close the appointments sheet when opening details
                setAppointmentsOpen(false);
                setSelectedAppointment(apt);
              }}
            />
          </div>
        </div>
      )}

      {selectedAppointment ? (
        <div className="fixed inset-0 z-60 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40" onClick={() => setSelectedAppointment(null)} />
          <div className="bg-background rounded-lg shadow-lg p-5 z-10 w-full max-w-md">
            <div className="flex items-start justify-between mb-3">
              <div>
                <h3 className="text-lg font-bold">{selectedAppointment.doctorName}</h3>
                <p className="text-sm text-muted-foreground">{selectedAppointment.hospitalName}</p>
              </div>
              <Button variant="ghost" size="sm" onClick={() => setSelectedAppointment(null)}>Close</Button>
            </div>
            <div className="space-y-2">
              <p className="text-sm"><strong>Date:</strong> {selectedAppointment.dateLabel}</p>
              <p className="text-sm"><strong>Time:</strong> {selectedAppointment.timeLabel}</p>
              <p className="text-sm"><strong>Location:</strong> {selectedAppointment.location}</p>
              <p className="text-sm text-muted-foreground">{selectedAppointment.notes}</p>
            </div>
            <div className="mt-4 flex justify-end">
              <Button onClick={() => { setSelectedAppointment(null); setAppointmentsOpen(false); }}>Done</Button>
            </div>
          </div>
        </div>
      ) : null}

      <AddRecordModal open={addRecordOpen} onClose={() => setAddRecordOpen(false)} onSaved={() => fetchRecordsCount()} />
      
      <PharmaciesModal open={pharmaciesOpen} onClose={() => setPharmaciesOpen(false)} />
      
      <MedicinesModal 
        open={medicinesOpen} 
        onClose={() => setMedicinesOpen(false)}
        onReminderSet={() => setRefreshReminders(prev => prev + 1)}
      />

      <HealthcareSchemesModal 
        isOpen={schemesOpen} 
        onClose={() => setSchemesOpen(false)}
      />

      {/* Record Detail View from Recent Records */}
      {selectedRecordFromHome && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center p-4 animate-fade-in">
          <div className="bg-background rounded-t-2xl sm:rounded-xl w-full sm:max-w-md shadow-lg max-h-[85vh] overflow-y-auto">
            <div className="sticky top-0 bg-background border-b p-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-foreground">{selectedRecordFromHome.title}</h2>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSelectedRecordFromHome(null)}
              >
                ✕
              </Button>
            </div>

            <div className="p-4 space-y-4">
              <div>
                <p className="text-xs text-muted-foreground mb-1">Date</p>
                <p className="text-sm font-medium text-foreground">
                  {new Date(selectedRecordFromHome.date || selectedRecordFromHome.created_at).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </p>
              </div>

              <div>
                <p className="text-xs text-muted-foreground mb-1">Type</p>
                <p className="text-sm font-medium text-foreground">{selectedRecordFromHome.type}</p>
              </div>

              {selectedRecordFromHome.description && (
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Description</p>
                  <p className="text-sm text-foreground">{selectedRecordFromHome.description}</p>
                </div>
              )}

              {selectedRecordFromHome.doctor_name && (
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Doctor</p>
                  <p className="text-sm text-foreground">{selectedRecordFromHome.doctor_name}</p>
                </div>
              )}

              <div className="pt-2 border-t">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs text-muted-foreground">Status</p>
                  <span className={`text-xs px-2 py-1 rounded-full ${selectedRecordFromHome.is_public ? 'bg-success/10 text-success' : 'bg-muted text-muted-foreground'}`}>
                    {selectedRecordFromHome.is_public ? '🌍 Public' : '🔒 Private'}
                  </span>
                </div>
              </div>

              {selectedRecordFromHome.file_url && (
                <Button 
                  className="w-full"
                  onClick={() => {
                    const link = document.createElement('a');
                    link.href = selectedRecordFromHome.file_url;
                    link.download = selectedRecordFromHome.title;
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                  }}
                >
                  Download Record
                </Button>
              )}

              <Button 
                variant="outline"
                className="w-full"
                onClick={() => setSelectedRecordFromHome(null)}
              >
                Close
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Session Feedback Modal */}
      <SessionFeedbackModal
        isOpen={showFeedbackModal}
        doctorName={feedbackSession?.doctorName || 'Doctor'}
        hospitalName={feedbackSession?.hospitalName}
        onSubmit={handleFeedbackSubmit}
        onClose={() => setShowFeedbackModal(false)}
      />
    </>
  );
};

interface HomeTabProps {
  onShowQR: () => void;
  onBookAppointment: () => void;
  pendingAccessRequestsCount: number;
  onReviewAccessRequests: () => void;
  onOpenRecords?: () => void;
  onOpenUpcoming?: () => void;
  onAddRecord?: () => void;
  onOpenPharmacies?: () => void;
  onOpenMedicines?: () => void;
  onSelectRecord?: (record: any) => void;
  onOpenSchemes?: () => void;
  recordsCount?: number | null;
  recentRecords?: any[];
  healthId?: string;
}

const HomeTab: React.FC<HomeTabProps> = ({
  onShowQR,
  onBookAppointment,
  pendingAccessRequestsCount,
  onReviewAccessRequests,
  onOpenRecords,
  onOpenUpcoming,
  onAddRecord,
  onOpenPharmacies,
  onOpenMedicines,
  onSelectRecord,
  onOpenSchemes,
  recordsCount,
  recentRecords,
  healthId = 'HID-2024-001234',
}) => {
  return (
    <div className="space-y-6 animate-fade-in">
      {/* Health ID Card */}
      <Card className="bg-gradient-primary text-primary-foreground overflow-hidden">
        <CardContent className="p-5 relative">
          <div className="absolute top-0 right-0 w-24 h-24 bg-primary-foreground/10 rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-3">
              <HealthIdIcon className="w-5 h-5" />
              <span className="text-sm font-medium text-primary-foreground/80">Digital Health ID</span>
            </div>
            <p className="text-2xl font-bold tracking-wider mb-2">{healthId}</p>
            <div className="flex items-center justify-between">
              <span className="text-sm text-primary-foreground/70">Your unified health identity</span>
              <Button variant="secondary" size="sm" className="gap-1" onClick={onShowQR}>
                <QrCodeIcon className="w-4 h-4" />
                Show QR
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3">
        <StatCard
          title="Records"
          value={recordsCount ?? 0}
          icon={<FileTextIcon className="w-5 h-5" />}
          color="primary"
          onClick={onOpenRecords}
        />
        <StatCard
          title="Upcoming"
          value={2}
          subtitle="Appointments"
          icon={<CalendarIcon className="w-5 h-5" />}
          color="success"
          onClick={onOpenUpcoming}
        />
      </div>

      {/* Quick Actions - Updated */}
      <div>
        <SectionHeader title="Quick Actions" />
        <div className="grid grid-cols-4 gap-2">
          <QuickAction
            icon={<PlusIcon className="w-5 h-5 text-primary" />}
            label="Add Record"
            color="primary"
            onClick={onAddRecord}
          />
          <QuickAction
            icon={<MapPinIcon className="w-5 h-5 text-success" />}
            label="Pharmacies"
            color="success"
            onClick={onOpenPharmacies}
          />
          <QuickAction
            icon={<PillIcon className="w-5 h-5 text-accent" />}
            label="Medicines"
            color="accent"
            onClick={onOpenMedicines}
          />
          <QuickAction
            icon={<CalendarIcon className="w-5 h-5 text-warning" />}
            label="Appointment"
            color="warning"
            onClick={onBookAppointment}
          />
        </div>
      </div>

      {pendingAccessRequestsCount > 0 ? (
        <Card className="bg-accent/10 border-accent/20" variant="interactive" onClick={onReviewAccessRequests}>
          <CardContent className="p-4">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="font-semibold text-foreground text-sm">Doctor access requests</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  You have {pendingAccessRequestsCount} pending request{pendingAccessRequestsCount === 1 ? '' : 's'}.
                </p>
              </div>
              <Button size="sm" className="flex-shrink-0" onClick={(e) => { e.stopPropagation(); onReviewAccessRequests(); }}>
                Review
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : null}

      {/* Health Alert */}
      <Card className="bg-warning/10 border-warning/30">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 bg-warning/20 rounded-xl flex items-center justify-center flex-shrink-0">
              <BellIcon className="w-5 h-5 text-warning" />
            </div>
            <div>
              <h3 className="font-semibold text-foreground text-sm">Health Alert</h3>
              <p className="text-xs text-muted-foreground mt-1">
                Seasonal flu cases increasing in your area. Consider getting vaccinated.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Recent Records */}
      <div>
        <SectionHeader 
          title="Recent Records" 
          action={{ label: 'View All', onClick: () => onOpenRecords && onOpenRecords() }}
        />
        <div className="space-y-2">
          {(recentRecords && recentRecords.length ? recentRecords.slice(0,3) : []).map((record, index) => (
            <Card 
              key={record.id ?? index} 
              variant="interactive" 
              className="p-0 cursor-pointer hover:bg-accent/50 transition-colors"
              onClick={() => onSelectRecord && onSelectRecord(record)}
            >
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center flex-shrink-0">
                      <FileTextIcon className="w-5 h-5 text-primary" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-foreground text-sm truncate">{record.title}</p>
                      <p className="text-xs text-muted-foreground">{record.date ?? record.created_at?.split('T')?.[0]} • {record.type}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0 ml-2">
                    <span className={`text-[10px] px-2 py-0.5 rounded-full whitespace-nowrap ${record.is_public ? 'bg-success/10 text-success' : 'bg-muted text-muted-foreground'}`}>
                      {record.is_public ? 'Public' : 'Private'}
                    </span>
                    <ChevronRightIcon className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
          {(!recentRecords || recentRecords.length === 0) && (
            <div className="text-sm text-muted-foreground">No recent records — add one using Quick Actions.</div>
          )}
        </div>
      </div>

      {/* Government Schemes */}
      <div>
        <SectionHeader 
          title="Healthcare Schemes" 
          action={{ label: 'View All', onClick: () => onOpenSchemes && onOpenSchemes() }}
        />
        <div className="space-y-2">
          <Card 
            variant="elevated" 
            className="bg-success/5 border-success/20 cursor-pointer hover:bg-success/10 transition-colors"
            onClick={() => onOpenSchemes && onOpenSchemes()}
          >
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-success/10 rounded-xl flex items-center justify-center flex-shrink-0">
                  <HeartPulseIcon className="w-6 h-6 text-success" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-foreground text-sm">Ayushman Bharat</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Free healthcare up to ₹5 lakhs per family
                  </p>
                </div>
                <ChevronRightIcon className="w-5 h-5 text-muted-foreground flex-shrink-0" />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

const AppointmentsPanel: React.FC<{
  appointments: any[];
  onClose: () => void;
  onOpen: (apt: any) => void;
}> = ({ appointments, onClose, onOpen }) => {
  const [filter, setFilter] = useState<'week' | 'month'>('week');

  const now = new Date();
  const filtered = appointments.filter((a) => {
    const dt = new Date(a.datetime);
    const diff = (dt.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
    if (filter === 'week') return diff >= 0 && diff <= 7;
    return diff >= 0 && diff <= 31;
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-lg font-bold text-foreground">Upcoming Appointments</h2>
        <Button variant="ghost" size="sm" onClick={onClose}>Close</Button>
      </div>

      <div className="flex gap-2 mb-3">
        <Button variant={filter === 'week' ? 'soft' : 'outline'} size="sm" onClick={() => setFilter('week')}>This Week</Button>
        <Button variant={filter === 'month' ? 'soft' : 'outline'} size="sm" onClick={() => setFilter('month')}>This Month</Button>
      </div>

      <div className="space-y-2">
        {filtered.length === 0 ? (
          <Card variant="elevated">
            <CardContent>No appointments found.</CardContent>
          </Card>
        ) : filtered.map((apt) => (
          <Card key={apt.id} variant="interactive" onClick={() => onOpen(apt)}>
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-foreground">{apt.doctorName}</p>
                  <p className="text-xs text-muted-foreground">{apt.hospitalName} • {apt.dateLabel}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-foreground">{apt.timeLabel}</p>
                  <p className="text-xs text-muted-foreground">{apt.location}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

const RecordsTab: React.FC<{ refreshKey?: number | null }> = ({ refreshKey }) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [records, setRecords] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<any | null>(null);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [filterType, setFilterType] = useState('All');
  const [updatingPublic, setUpdatingPublic] = useState(false);
  const [showTrendsModal, setShowTrendsModal] = useState(false);

  const fetchRecords = async () => {
    if (!user?.id) return;
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('health_records')
        .select('*')
        .eq('patient_id', user.id)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Records fetch error:', error);
        setLoading(false);
        return;
      }

      const recs = (data ?? []) as any[];
      
      // Deduplicate records by ID
      const uniqueRecords = Array.from(new Map(recs.map(r => [r.id, r])).values());

      const ids = uniqueRecords.map((r: any) => r.id).filter(Boolean);
      let files: any[] = [];
      if (ids.length) {
        const fRes = await supabase.from('health_record_files').select('*').in('record_id', ids);
        files = (fRes.data as any[]) ?? [];
      }

      const filesByRecord = new Map<string, any[]>();
      files.forEach((f) => {
        const arr = filesByRecord.get(f.record_id) ?? [];
        arr.push(f);
        filesByRecord.set(f.record_id, arr);
      });

      const mapped = uniqueRecords.map((r: any) => ({
        ...r,
        files: filesByRecord.get(r.id) ?? [],
      }));

      setRecords(mapped);
    } catch (err) {
      console.error('Error fetching records:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecords();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, refreshKey]);

  const typeIcons: Record<string, React.ReactNode> = {
    lab_report: <ActivityIcon className="w-5 h-5 text-primary" />,
    vaccination: <HeartPulseIcon className="w-5 h-5 text-success" />,
    prescription: <ClipboardListIcon className="w-5 h-5 text-accent" />,
    imaging: <FileTextIcon className="w-5 h-5 text-warning" />,
  };

  const typeColors: Record<string, string> = {
    lab_report: 'bg-primary/10',
    vaccination: 'bg-success/10',
    prescription: 'bg-accent/10',
    imaging: 'bg-warning/10',
  };

  const typeLabels: Record<string, string> = {
    lab_report: 'Lab Reports',
    vaccination: 'Vaccinations',
    prescription: 'Prescriptions',
    imaging: 'Imaging',
  };

  const filteredRecords = records.filter(record => {
    if (filterType === 'All') return true;
    const matchingType = Object.entries(typeLabels).find(([_, label]) => label === filterType)?.[0];
    return matchingType ? record.type === matchingType : false;
  });

  const handleDownload = async (file: any) => {
    try {
      if (!file.file_path) {
        toast({ title: 'Error', description: 'File path not available', variant: 'destructive' });
        return;
      }

      // Try to download from storage
      const { data, error } = await supabase.storage
        .from('health_records')
        .download(file.file_path);

      if (error) {
        console.error('Storage error:', error);
        throw new Error('File not found in storage. The file may have been deleted.');
      }

      // Create blob URL and download
      const url = URL.createObjectURL(data);
      const link = document.createElement('a');
      link.href = url;
      link.download = file.file_name || file.file_path.split('/').pop() || 'download';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      toast({ title: 'Success', description: 'File downloaded successfully' });
    } catch (error: any) {
      console.error('Download error:', error);
      toast({ 
        title: 'Download failed', 
        description: error.message || 'Unable to download file. Please try again.', 
        variant: 'destructive' 
      });
    }
  };

  const handleTogglePublic = async (recordId: string, currentPublic: boolean) => {
    if (updatingPublic) return;
    setUpdatingPublic(true);

    try {
      const { error } = await supabase
        .from('health_records')
        .update({ is_public: !currentPublic })
        .eq('id', recordId)
        .eq('patient_id', user?.id);

      if (error) throw error;

      // Update local state
      setRecords(records.map(r => 
        r.id === recordId ? { ...r, is_public: !currentPublic } : r
      ));
      
      // Update selected record if open
      if (selectedRecord?.id === recordId) {
        setSelectedRecord({ ...selectedRecord, is_public: !currentPublic });
      }

      toast({ 
        title: 'Success', 
        description: `Record is now ${!currentPublic ? 'Public' : 'Private'}` 
      });
    } catch (error: any) {
      console.error('Toggle public error:', error);
      toast({ 
        title: 'Error', 
        description: 'Failed to update record visibility', 
        variant: 'destructive' 
      });
    } finally {
      setUpdatingPublic(false);
    }
  };

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <h2 className="text-xl font-bold text-foreground">Health Records</h2>
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            size="sm" 
            className="gap-1"
            onClick={() => setShowTrendsModal(true)}
          >
            <ActivityIcon className="w-4 h-4" />
            <span className="hidden sm:inline">View Trends</span>
            <span className="sm:hidden">Trends</span>
          </Button>
          <Button 
            variant="gradient" 
            size="sm" 
            className="gap-1"
            onClick={() => setShowUploadModal(true)}
          >
            <PlusIcon className="w-4 h-4" />
            Upload
          </Button>
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2 -mx-5 px-5">
        {['All', 'Lab Reports', 'Prescriptions', 'Vaccinations'].map((filter) => (
          <Button
            key={filter}
            variant={filterType === filter ? 'default' : 'outline'}
            size="sm"
            className="flex-shrink-0"
            onClick={() => setFilterType(filter)}
          >
            {filter}
          </Button>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-8">
          <p className="text-muted-foreground">Loading records...</p>
        </div>
      ) : filteredRecords.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center">
            <FileTextIcon className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground">No records found</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {filteredRecords.map((record) => (
            <Card 
              key={record.id} 
              variant="interactive"
              className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => setSelectedRecord(record)}
            >
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className={`w-12 h-12 ${typeColors[record.type] || 'bg-primary/10'} rounded-xl flex items-center justify-center flex-shrink-0`}>
                    {typeIcons[record.type] || typeIcons.lab_report}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-foreground truncate">{record.title}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {new Date(record.date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                    </p>
                    {record.description && (
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-1">{record.description}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    {record.files?.length > 0 && (
                      <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded">
                        {record.files.length} file{record.files.length !== 1 ? 's' : ''}
                      </span>
                    )}
                    <Badge variant={record.is_public ? 'default' : 'secondary'} className="text-[10px]">
                      {record.is_public ? 'Public' : 'Private'}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Record Detail Modal */}
      {selectedRecord && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/40">
          <div className="w-full max-w-2xl bg-background rounded-t-2xl sm:rounded-lg shadow-xl animate-in max-h-[90vh] overflow-y-auto">
            <Card>
              <CardContent className="p-4 sm:p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h2 className="text-xl font-bold text-foreground">{selectedRecord.title}</h2>
                    <p className="text-sm text-muted-foreground mt-1">
                      {new Date(selectedRecord.date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelectedRecord(null)}
                    className="text-muted-foreground"
                  >
                    ✕
                  </Button>
                </div>

                <div className="space-y-4">
                  {/* Public/Private Toggle */}
                  <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-foreground">
                        {selectedRecord.is_public ? '🌍 Public' : '🔒 Private'}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {selectedRecord.is_public 
                          ? 'Doctors can access this record' 
                          : 'Only you can see this record'}
                      </p>
                    </div>
                    <Switch 
                      checked={selectedRecord.is_public} 
                      onCheckedChange={() => handleTogglePublic(selectedRecord.id, selectedRecord.is_public)}
                      disabled={updatingPublic}
                    />
                  </div>

                  {selectedRecord.description && (
                    <div>
                      <p className="text-xs font-medium text-muted-foreground mb-1">Description</p>
                      <p className="text-sm text-foreground">{selectedRecord.description}</p>
                    </div>
                  )}

                  {selectedRecord.doctor_name && (
                    <div>
                      <p className="text-xs font-medium text-muted-foreground mb-1">Doctor</p>
                      <p className="text-sm text-foreground">{selectedRecord.doctor_name}</p>
                    </div>
                  )}

                  <div>
                    <p className="text-xs font-medium text-muted-foreground mb-1">Type</p>
                    <Badge variant="outline">{typeLabels[selectedRecord.type] || selectedRecord.type}</Badge>
                  </div>

                  {selectedRecord.files?.length > 0 && (
                    <div>
                      <p className="text-xs font-medium text-muted-foreground mb-2">Attached Files ({selectedRecord.files.length})</p>
                      <div className="space-y-2 max-h-48 overflow-y-auto">
                        {selectedRecord.files.map((file: any, idx: number) => (
                          <div 
                            key={`${selectedRecord.id}-${idx}`}
                            className="flex items-center justify-between p-3 bg-muted rounded-lg hover:bg-muted/80 transition-colors"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <FileTextIcon className="w-4 h-4 text-primary flex-shrink-0" />
                              <span className="text-sm truncate">{file.file_name || `File ${idx + 1}`}</span>
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDownload(file)}
                              className="flex-shrink-0"
                              title="Download file"
                            >
                              ⬇️
                            </Button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {selectedRecord.data && Object.keys(selectedRecord.data).length > 0 && (
                    <div>
                      <p className="text-xs font-medium text-muted-foreground mb-2">Details</p>
                      <div className="bg-muted p-3 rounded-lg text-xs text-foreground whitespace-pre-wrap break-words max-h-32 overflow-y-auto">
                        {JSON.stringify(selectedRecord.data, null, 2)}
                      </div>
                    </div>
                  )}
                </div>

                <div className="mt-6 flex gap-2 flex-col sm:flex-row">
                  <Button
                    variant="outline"
                    onClick={() => setSelectedRecord(null)}
                    className="flex-1"
                  >
                    Close
                  </Button>
                  <Button
                    variant="gradient"
                    onClick={() => {
                      if (selectedRecord.files?.length > 0) {
                        selectedRecord.files.forEach((file: any) => handleDownload(file));
                      } else {
                        toast({ title: 'No files', description: 'This record has no attached files', variant: 'destructive' });
                      }
                    }}
                    className="flex-1"
                  >
                    📥 Download All
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* Upload Modal Integration */}
      <AddRecordModal 
        open={showUploadModal} 
        onClose={() => setShowUploadModal(false)} 
        onSaved={() => {
          setShowUploadModal(false);
          fetchRecords();
        }} 
      />

      {/* Health Trends Modal */}
      <HealthTrendsModal
        open={showTrendsModal}
        onClose={() => setShowTrendsModal(false)}
        records={records}
        patientName={user?.name || 'Patient'}
      />
    </div>
  );
};

const RemindersTab: React.FC = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [reminders, setReminders] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [addReminderOpen, setAddReminderOpen] = useState(false);

  useEffect(() => {
    if (user?.id) {
      fetchReminders();
    }
  }, [user?.id]);

  const fetchReminders = async () => {
    if (!user?.id) return;
    setLoading(true);
    try {
      // Fetch medicine reminders with medicine details
      const { data, error } = await (supabase
        .from('medicine_reminders' as any)
        .select(`
          id,
          medicine_id,
          reminder_time,
          reminder_days,
          is_enabled,
          medicines:medicine_id(name)
        `)
        .eq('patient_id', user.id) as any);

      if (!error && data) {
        const formattedReminders = data.map((reminder: any) => ({
          id: reminder.id,
          title: `Take ${reminder.medicines?.name || 'Medicine'}`,
          time: reminder.reminder_time,
          type: 'medicine',
          enabled: reminder.is_enabled,
          days: reminder.reminder_days,
          medicineId: reminder.medicine_id,
        }));

        // Combine with static reminders for demo
        const staticReminders = [
          { id: 'apt-1', title: 'Dr. Smith Appointment', time: 'Dec 28, 2:00 PM', type: 'appointment', enabled: true },
          { id: 'vac-1', title: 'Flu vaccination due', time: 'Dec 30', type: 'vaccination', enabled: false },
        ];

        setReminders([...formattedReminders, ...staticReminders]);
      } else {
        // Fallback to demo reminders
        const demoReminders = [
          { id: 1, title: 'Take Metformin', time: '8:00 AM', type: 'medicine', enabled: true, days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] },
          { id: 2, title: 'Blood pressure check', time: '9:00 AM', type: 'medicine', enabled: true, days: ['Monday', 'Wednesday', 'Friday'] },
          { id: 3, title: 'Dr. Smith Appointment', time: 'Dec 28, 2:00 PM', type: 'appointment', enabled: true },
          { id: 4, title: 'Flu vaccination due', time: 'Dec 30', type: 'vaccination', enabled: false },
        ];
        setReminders(demoReminders);
      }
    } catch (error) {
      console.error('Error fetching reminders:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleReminder = async (reminderId: string | number, currentEnabled: boolean) => {
    try {
      // Update local state immediately for UI feedback
      setReminders(prev => 
        prev.map(r => r.id === reminderId ? { ...r, enabled: !currentEnabled } : r)
      );

      // Update in database if it's a database reminder
      if (typeof reminderId === 'string' && !reminderId.startsWith('apt-') && !reminderId.startsWith('vac-')) {
        const { error } = await supabase
          .from('medicine_reminders' as any)
          .update({ is_enabled: !currentEnabled })
          .eq('id', reminderId);

        if (error) {
          console.error('Error updating reminder:', error);
          toast({
            title: 'Error',
            description: 'Failed to update reminder',
            variant: 'destructive',
          });
          // Revert on error
          setReminders(prev => 
            prev.map(r => r.id === reminderId ? { ...r, enabled: currentEnabled } : r)
          );
        } else {
          toast({
            title: 'Success',
            description: `Reminder ${!currentEnabled ? 'enabled' : 'disabled'}`,
          });
        }
      } else {
        // For demo reminders, just show success
        toast({
          title: 'Success',
          description: `Reminder ${!currentEnabled ? 'enabled' : 'disabled'}`,
        });
      }
    } catch (error) {
      console.error('Error toggling reminder:', error);
      toast({
        title: 'Error',
        description: 'Failed to update reminder',
        variant: 'destructive',
      });
    }
  };

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-foreground">Reminders</h2>
        <Button variant="gradient" size="sm" className="gap-1" onClick={() => setAddReminderOpen(true)}>
          <PlusIcon className="w-4 h-4" />
          Add
        </Button>
      </div>

      {loading ? (
        <div className="text-center py-8">
          <p className="text-muted-foreground">Loading reminders...</p>
        </div>
      ) : reminders.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center">
            <BellIcon className="w-12 h-12 text-muted-foreground mx-auto mb-3 opacity-50" />
            <p className="text-foreground font-medium">No reminders set</p>
            <p className="text-sm text-muted-foreground mt-1">Add medicines or set reminders to get started</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {reminders.map((reminder) => (
            <Card key={reminder.id} variant="elevated" className="hover:shadow-md transition-shadow">
              <CardContent className="p-4 sm:p-5">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                      reminder.type === 'medicine' ? 'bg-primary/10' :
                      reminder.type === 'appointment' ? 'bg-success/10' : 'bg-accent/10'
                    }`}>
                      {reminder.type === 'medicine' ? <PillIcon className="w-5 h-5 text-primary" /> :
                       reminder.type === 'appointment' ? <CalendarIcon className="w-5 h-5 text-success" /> :
                       <HeartPulseIcon className="w-5 h-5 text-accent" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-foreground text-sm sm:text-base truncate">{reminder.title}</p>
                      <p className="text-xs sm:text-sm text-muted-foreground mt-1">{reminder.time}</p>
                      {reminder.days && (
                        <p className="text-xs text-muted-foreground mt-1">
                          {reminder.days.slice(0, 3).join(', ')}{reminder.days.length > 3 ? '...' : ''}
                        </p>
                      )}
                    </div>
                  </div>
                  <Switch 
                    checked={reminder.enabled} 
                    onCheckedChange={() => toggleReminder(reminder.id, reminder.enabled)}
                    className="flex-shrink-0" 
                  />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Add Reminder Modal */}
      <MedicinesModal 
        open={addReminderOpen} 
        onClose={() => setAddReminderOpen(false)}
        onReminderSet={() => {
          setAddReminderOpen(false);
          fetchReminders();
        }}
      />
    </div>
  );
};

const FamilyTab: React.FC = () => {
  const { members, isLoading, addFamilyMember, updateFamilyMember, deleteFamilyMember } = useFamilyMembers();
  const [addMemberOpen, setAddMemberOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<any | null>(null);
  const [selectedMember, setSelectedMember] = useState<any | null>(null);

  const handleAddMember = async (memberData: any) => {
    await addFamilyMember(memberData);
  };

  const handleUpdateMember = async (memberId: string, memberData: any) => {
    await updateFamilyMember(memberId, memberData);
    setEditingMember(null);
  };

  const handleDeleteMember = (memberId: string) => {
    if (confirm("Are you sure you want to remove this family member?")) {
      deleteFamilyMember(memberId);
      setSelectedMember(null);
    }
  };

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-foreground">Family Members</h2>
        <Button 
          variant="gradient" 
          size="sm" 
          className="gap-1"
          onClick={() => {
            setEditingMember(null);
            setAddMemberOpen(true);
          }}
        >
          <PlusIcon className="w-4 h-4" />
          Add
        </Button>
      </div>

      {isLoading ? (
        <Card>
          <CardContent className="p-8 text-center">
            <p className="text-muted-foreground">Loading family members...</p>
          </CardContent>
        </Card>
      ) : members.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center">
            <UsersIcon className="w-12 h-12 text-muted-foreground mx-auto mb-3 opacity-50" />
            <p className="text-foreground font-medium">No family members added</p>
            <p className="text-sm text-muted-foreground mt-1">Add family members to your profile</p>
          </CardContent>
        </Card>
      ) : selectedMember ? (
        // Detail View
        <div className="space-y-4">
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => setSelectedMember(null)}
            className="gap-1"
          >
            <ChevronLeftIcon className="w-4 h-4" />
            Back
          </Button>
          
          <Card className="overflow-hidden">
            <CardContent className="p-6">
              <div className="flex items-start gap-4 mb-6">
                <div className="w-16 h-16 bg-gradient-primary rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-primary-foreground font-bold text-2xl">
                    {selectedMember.name[0]}
                  </span>
                </div>
                <div className="flex-1">
                  <p className="font-bold text-lg text-foreground">{selectedMember.name}</p>
                  <p className="text-sm text-muted-foreground capitalize">{selectedMember.relationship}</p>
                </div>
              </div>

              {/* Details Grid */}
              <div className="space-y-4">
                {selectedMember.phone && (
                  <div className="pb-3 border-b">
                    <p className="text-xs font-semibold text-muted-foreground uppercase">Phone</p>
                    <p className="text-sm text-foreground mt-1">{selectedMember.phone}</p>
                  </div>
                )}
                
                {selectedMember.health_id && (
                  <div className="pb-3 border-b">
                    <p className="text-xs font-semibold text-muted-foreground uppercase">Health ID</p>
                    <p className="text-sm text-primary mt-1">{selectedMember.health_id}</p>
                  </div>
                )}
                
                {selectedMember.blood_group && (
                  <div className="pb-3 border-b">
                    <p className="text-xs font-semibold text-muted-foreground uppercase">Blood Group</p>
                    <p className="text-sm text-foreground mt-1">{selectedMember.blood_group}</p>
                  </div>
                )}
                
                {selectedMember.allergies && selectedMember.allergies.length > 0 && (
                  <div className="pb-3 border-b">
                    <p className="text-xs font-semibold text-muted-foreground uppercase">Allergies</p>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {selectedMember.allergies.map((allergy: string, idx: number) => (
                        <span key={idx} className="px-2 py-1 bg-accent/20 text-accent text-xs rounded">
                          {allergy}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                
                {selectedMember.chronic_conditions && selectedMember.chronic_conditions.length > 0 && (
                  <div className="pb-3">
                    <p className="text-xs font-semibold text-muted-foreground uppercase">Chronic Conditions</p>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {selectedMember.chronic_conditions.map((condition: string, idx: number) => (
                        <span key={idx} className="px-2 py-1 bg-warning/20 text-warning text-xs rounded">
                          {condition}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2 mt-6 pt-6 border-t">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1 gap-1"
                  onClick={() => {
                    setEditingMember(selectedMember);
                    setAddMemberOpen(true);
                  }}
                >
                  <PencilIcon className="w-4 h-4" />
                  Edit
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1 gap-1 text-destructive hover:text-destructive"
                  onClick={() => handleDeleteMember(selectedMember.id)}
                >
                  <TrashIcon className="w-4 h-4" />
                  Remove
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      ) : (
        // List View
        <div className="space-y-3">
          {members.map((member) => (
            <Card 
              key={member.id} 
              className="hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => setSelectedMember(member)}
            >
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gradient-primary rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-primary-foreground font-bold text-lg">
                      {member.name[0]}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-foreground">{member.name}</p>
                    <p className="text-sm text-muted-foreground capitalize">{member.relationship}</p>
                    {member.health_id && (
                      <p className="text-xs text-primary mt-1">{member.health_id}</p>
                    )}
                  </div>
                  <ChevronRightIcon className="w-5 h-5 text-muted-foreground flex-shrink-0" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Add/Edit Family Member Modal */}
      <AddFamilyMemberModal
        open={addMemberOpen}
        onClose={() => {
          setAddMemberOpen(false);
          setEditingMember(null);
        }}
        onSave={handleAddMember}
        onUpdate={handleUpdateMember}
        editingMember={editingMember}
      />
    </div>
  );
};

interface ProfileTabProps {
  onLogout: () => void;
  setEmergencyData: (data: EmergencyData | null) => void;
  healthIdInfo: any;
  setHealthIdInfo: (info: any) => void;
}

const ProfileTab: React.FC<ProfileTabProps> = ({ onLogout, setEmergencyData, healthIdInfo, setHealthIdInfo }) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [activeSection, setActiveSection] = useState<'profile' | 'health-id' | 'privacy' | 'notifications'>('profile');
  const [editingEmergency, setEditingEmergency] = useState(false);
  const [emergencyForm, setEmergencyForm] = useState({
    age: '',
    gender: '',
    bloodGroup: '',
    emergencyContact: '',
    allergies: '',
    chronicConditions: '',
    criticalNotes: '',
  });
  
  // Profile Settings State
  const [notificationSettings, setNotificationSettings] = useState({
    phoneNotifications: true,
    emailNotifications: true,
    smsAlerts: true,
  });

  const [privacySettings, setPrivacySettings] = useState({
    shareDataWithDoctors: true,
    shareEmergencyInfo: true,
    allowResearch: false,
    publicProfile: false,
  });

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user?.id) return;
    fetchEmergencyInfo();
  }, [user?.id]);

  const fetchEmergencyInfo = async () => {
    if (!user?.id) return;
    
    try {
      // Try to fetch with age and gender columns
      let { data, error } = await supabase
        .from('emergency_data')
        .select('blood_group, allergies, chronic_conditions, emergency_contact, emergency_phone, critical_notes, age, gender')
        .eq('patient_id', user.id)
        .maybeSingle();
      
      // If error, try without the new columns (fallback)
      if (error && error.message?.includes('column')) {
        const { data: fallbackData, error: fallbackError } = await supabase
          .from('emergency_data')
          .select('blood_group, allergies, chronic_conditions, emergency_contact, emergency_phone, critical_notes')
          .eq('patient_id', user.id)
          .maybeSingle();
        
        if (fallbackError) {
          throw fallbackError;
        }
        data = fallbackData;
        error = null;
      }

      if (error) {
        console.error('Error fetching emergency info:', error);
        return;
      }

      if (data) {
        setEmergencyForm({
          age: data.age?.toString() || '',
          gender: data.gender || '',
          bloodGroup: data.blood_group || '',
          emergencyContact: data.emergency_contact || data.emergency_phone || '',
          allergies: data.allergies?.join(', ') || '',
          chronicConditions: data.chronic_conditions?.join(', ') || '',
          criticalNotes: data.critical_notes || '',
        });
      }
    } catch (error) {
      console.error('Fetch emergency info error:', error);
    }
  };

  const handleSaveEmergencyInfo = async () => {
    if (!user?.id) return;
    setLoading(true);

    try {
      // First check if record exists
      const { data: existingData } = await supabase
        .from('emergency_data')
        .select('id')
        .eq('patient_id', user.id)
        .maybeSingle();

      let result;
      
      if (existingData) {
        // Update existing record - try with age/gender first
        result = await supabase
          .from('emergency_data')
          .update({
            age: emergencyForm.age ? parseInt(emergencyForm.age, 10) : null,
            gender: emergencyForm.gender || null,
            blood_group: emergencyForm.bloodGroup || null,
            emergency_contact: emergencyForm.emergencyContact || null,
            emergency_phone: emergencyForm.emergencyContact || null,
            allergies: emergencyForm.allergies
              ? emergencyForm.allergies.split(',').map(a => a.trim()).filter(a => a)
              : [],
            chronic_conditions: emergencyForm.chronicConditions
              ? emergencyForm.chronicConditions.split(',').map(c => c.trim()).filter(c => c)
              : [],
            critical_notes: emergencyForm.criticalNotes || null,
          })
          .eq('patient_id', user.id);
        
        // If error about columns, try without age/gender
        if (result.error && result.error.message?.includes('column')) {
          result = await supabase
            .from('emergency_data')
            .update({
              blood_group: emergencyForm.bloodGroup || null,
              emergency_contact: emergencyForm.emergencyContact || null,
              emergency_phone: emergencyForm.emergencyContact || null,
              allergies: emergencyForm.allergies
                ? emergencyForm.allergies.split(',').map(a => a.trim()).filter(a => a)
                : [],
              chronic_conditions: emergencyForm.chronicConditions
                ? emergencyForm.chronicConditions.split(',').map(c => c.trim()).filter(c => c)
                : [],
              critical_notes: emergencyForm.criticalNotes || null,
            })
            .eq('patient_id', user.id);
        }
      } else {
        // Insert new record - try with age/gender first
        result = await supabase
          .from('emergency_data')
          .insert({
            patient_id: user.id,
            age: emergencyForm.age ? parseInt(emergencyForm.age, 10) : null,
            gender: emergencyForm.gender || null,
            blood_group: emergencyForm.bloodGroup || null,
            emergency_contact: emergencyForm.emergencyContact || null,
            emergency_phone: emergencyForm.emergencyContact || null,
            allergies: emergencyForm.allergies
              ? emergencyForm.allergies.split(',').map(a => a.trim()).filter(a => a)
              : [],
            chronic_conditions: emergencyForm.chronicConditions
              ? emergencyForm.chronicConditions.split(',').map(c => c.trim()).filter(c => c)
              : [],
            critical_notes: emergencyForm.criticalNotes || null,
          });
        
        // If error about columns, try without age/gender
        if (result.error && result.error.message?.includes('column')) {
          result = await supabase
            .from('emergency_data')
            .insert({
              patient_id: user.id,
              blood_group: emergencyForm.bloodGroup || null,
              emergency_contact: emergencyForm.emergencyContact || null,
              emergency_phone: emergencyForm.emergencyContact || null,
              allergies: emergencyForm.allergies
                ? emergencyForm.allergies.split(',').map(a => a.trim()).filter(a => a)
                : [],
              chronic_conditions: emergencyForm.chronicConditions
                ? emergencyForm.chronicConditions.split(',').map(c => c.trim()).filter(c => c)
                : [],
              critical_notes: emergencyForm.criticalNotes || null,
            });
        }
      }

      if (result.error) {
        console.error('Supabase error:', result.error);
        throw result.error;
      }

      // Update emergencyData state with the newly saved values so QR code reflects changes immediately
      setEmergencyData({
        name: user?.name || 'Patient',
        age: emergencyForm.age ? parseInt(emergencyForm.age, 10) : 0,
        gender: emergencyForm.gender || 'Not set',
        bloodGroup: emergencyForm.bloodGroup || 'Not set',
        allergies: emergencyForm.allergies
          ? emergencyForm.allergies.split(',').map(a => a.trim()).filter(a => a)
          : [],
        chronicConditions: emergencyForm.chronicConditions
          ? emergencyForm.chronicConditions.split(',').map(c => c.trim()).filter(c => c)
          : [],
        emergencyContact: emergencyForm.emergencyContact || 'Not set',
        criticalNotes: emergencyForm.criticalNotes || undefined,
      });

      toast({
        title: 'Success',
        description: 'Emergency information saved successfully',
      });
      setEditingEmergency(false);
    } catch (error: any) {
      console.error('Save error:', error);
      toast({
        title: 'Error',
        description: error?.message || 'Failed to save emergency information',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const menuItems = [
    { icon: <HealthIdIcon className="w-5 h-5" />, label: 'Health ID Settings', id: 'health-id', color: 'text-primary' },
    { icon: <FileTextIcon className="w-5 h-5" />, label: 'Privacy Controls', id: 'privacy', color: 'text-success' },
    { icon: <BellIcon className="w-5 h-5" />, label: 'Notifications', id: 'notifications', color: 'text-accent' },
  ];

  const handleRegenerateHealthId = () => {
    if (confirm('Are you sure you want to regenerate your Health ID? Your current ID will be replaced.')) {
      const newHealthId = `HID-2024-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
      setHealthIdInfo({ ...healthIdInfo, healthId: newHealthId });
      toast({
        title: 'Success',
        description: 'Health ID has been regenerated',
      });
    }
  };

  const handleDownloadCertificate = () => {
    // Create a detailed certificate report
    const certificate = `
═══════════════════════════════════════════════════════════════════════════════
                       HEALTH ID CERTIFICATE
                  AarogyaSaarthi - Digital Health Platform
═══════════════════════════════════════════════════════════════════════════════

                       CERTIFICATE OF REGISTRATION

This is to certify that

┌─────────────────────────────────────────────────────────────────────────────┐
│ Name: ${user?.name || 'Not Set'}
│ Email: ${user?.email || 'Not Set'}
└─────────────────────────────────────────────────────────────────────────────┘

Has been registered with the following Health ID:

┌─────────────────────────────────────────────────────────────────────────────┐
│ HEALTH ID: ${healthIdInfo.healthId}
└─────────────────────────────────────────────────────────────────────────────┘

CERTIFICATE DETAILS:
───────────────────────────────────────────────────────────────────────────────
Issued Date:        ${healthIdInfo.issuedDate}
Status:             ${healthIdInfo.status}
Validity:           Lifetime (No Expiration)
───────────────────────────────────────────────────────────────────────────────

HEALTH ID PURPOSE:
───────────────────────────────────────────────────────────────────────────────
This Health ID serves as your unified digital health identity for accessing
health services across the AarogyaSaarthi ecosystem. It enables seamless 
sharing of your health records with healthcare providers while maintaining
data privacy and security.

Key Features:
• Unified digital health identity
• Secure record sharing with doctors and hospitals
• QR code based emergency access
• Privacy-preserving data management
• Lifetime validity with no renewal required

───────────────────────────────────────────────────────────────────────────────

IMPORTANT INFORMATION:
───────────────────────────────────────────────────────────────────────────────
✓ Keep your Health ID confidential
✓ This ID is unique and cannot be transferred
✓ Use this ID for all health-related services
✓ In case of loss or compromise, contact support immediately
✓ You can regenerate this ID anytime from your profile settings

═══════════════════════════════════════════════════════════════════════════════

CONTACT & SUPPORT:
For more information, visit: https://www.aarogyasaarthi.com
Support Email: support@aarogyasaarthi.com
Emergency Support: +91-1800-HEALTH-1

Certificate Generated: ${new Date().toLocaleDateString('en-IN', { 
  weekday: 'long', 
  year: 'numeric', 
  month: 'long', 
  day: 'numeric',
  hour: '2-digit',
  minute: '2-digit'
})}

═══════════════════════════════════════════════════════════════════════════════
This is an electronically generated certificate. No signature is required.
═══════════════════════════════════════════════════════════════════════════════
    `;

    // Create blob and download as text file
    const element = document.createElement('a');
    element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(certificate));
    element.setAttribute('download', `Health_ID_Certificate_${healthIdInfo.healthId}_${new Date().toISOString().split('T')[0]}.txt`);
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);

    toast({
      title: 'Success',
      description: 'Certificate downloaded successfully',
    });
  };

  const handleSaveNotifications = () => {
    toast({
      title: 'Success',
      description: 'Notification preferences saved',
    });
  };

  const handleSavePrivacy = () => {
    toast({
      title: 'Success',
      description: 'Privacy settings updated',
    });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Profile Header Card */}
      {activeSection === 'profile' && (
        <Card variant="elevated" className="text-center">
          <CardContent className="pt-6 pb-5">
            <div className="w-20 h-20 bg-gradient-primary rounded-full flex items-center justify-center mx-auto mb-4 shadow-glow">
              <span className="text-primary-foreground font-bold text-3xl">
                {user?.name?.[0] || 'P'}
              </span>
            </div>
            <h2 className="text-xl font-bold text-foreground">{user?.name || 'Patient'}</h2>
            <p className="text-sm text-muted-foreground mt-1">{user?.email}</p>
            <div className="inline-flex items-center gap-2 bg-primary/10 px-3 py-1.5 rounded-full mt-3">
              <HealthIdIcon className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium text-primary">{healthIdInfo.healthId}</span>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Menu Navigation */}
      {activeSection === 'profile' && (
        <div className="space-y-2">
          {menuItems.map((item) => (
            <Card 
              key={item.id} 
              variant="interactive" 
              className="p-0 cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => setActiveSection(item.id as any)}
            >
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 bg-muted rounded-xl flex items-center justify-center ${item.color}`}>
                    {item.icon}
                  </div>
                  <span className="flex-1 font-medium text-foreground">{item.label}</span>
                  <ChevronRightIcon className="w-5 h-5 text-muted-foreground" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Emergency Information Section - Always show when on profile */}
      {activeSection === 'profile' && (
        <Card variant="elevated" className="border-warning/30 bg-warning/5">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-warning" />
                <h3 className="font-semibold text-foreground">Emergency Information</h3>
              </div>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setEditingEmergency(!editingEmergency)}
              >
                {editingEmergency ? 'Cancel' : 'Edit'}
              </Button>
            </div>

            {!editingEmergency ? (
              <div className="space-y-3 text-sm">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-muted-foreground text-xs">Age</p>
                    <p className="font-medium">{emergencyForm.age || 'Not set'}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs">Gender</p>
                    <p className="font-medium">{emergencyForm.gender || 'Not set'}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-muted-foreground text-xs">Blood Group</p>
                    <p className="font-medium text-warning">{emergencyForm.bloodGroup || 'Not set'}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs">Emergency Contact</p>
                    <p className="font-medium">{emergencyForm.emergencyContact || 'Not set'}</p>
                  </div>
                </div>
                {emergencyForm.allergies && (
                  <div>
                    <p className="text-muted-foreground text-xs">Allergies</p>
                    <p className="font-medium">{emergencyForm.allergies}</p>
                  </div>
                )}
                {emergencyForm.chronicConditions && (
                  <div>
                    <p className="text-muted-foreground text-xs">Chronic Conditions</p>
                    <p className="font-medium">{emergencyForm.chronicConditions}</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-medium text-muted-foreground">Age</label>
                    <input
                      type="number"
                      className="w-full px-2 py-1.5 border rounded text-sm"
                      value={emergencyForm.age}
                      onChange={(e) => setEmergencyForm({ ...emergencyForm, age: e.target.value })}
                      placeholder="Enter age"
                      min="0"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-muted-foreground">Gender</label>
                    <select
                      className="w-full px-2 py-1.5 border rounded text-sm"
                      value={emergencyForm.gender}
                      onChange={(e) => setEmergencyForm({ ...emergencyForm, gender: e.target.value })}
                    >
                      <option value="">Select gender</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                      <option value="Prefer not to say">Prefer not to say</option>
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-medium text-muted-foreground">Blood Group</label>
                    <select
                      className="w-full px-2 py-1.5 border rounded text-sm"
                      value={emergencyForm.bloodGroup}
                      onChange={(e) => setEmergencyForm({ ...emergencyForm, bloodGroup: e.target.value })}
                    >
                      <option value="">Select blood group</option>
                      <option value="O+">O+</option>
                      <option value="O-">O-</option>
                      <option value="A+">A+</option>
                      <option value="A-">A-</option>
                      <option value="B+">B+</option>
                      <option value="B-">B-</option>
                      <option value="AB+">AB+</option>
                      <option value="AB-">AB-</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-muted-foreground">Emergency Contact</label>
                    <input
                      type="tel"
                      className="w-full px-2 py-1.5 border rounded text-sm"
                      value={emergencyForm.emergencyContact}
                      onChange={(e) => setEmergencyForm({ ...emergencyForm, emergencyContact: e.target.value })}
                      placeholder="Phone number"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground">Allergies (comma-separated)</label>
                  <input
                    type="text"
                    className="w-full px-2 py-1.5 border rounded text-sm"
                    value={emergencyForm.allergies}
                    onChange={(e) => setEmergencyForm({ ...emergencyForm, allergies: e.target.value })}
                    placeholder="e.g., Penicillin, Shellfish"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground">Chronic Conditions (comma-separated)</label>
                  <input
                    type="text"
                    className="w-full px-2 py-1.5 border rounded text-sm"
                    value={emergencyForm.chronicConditions}
                    onChange={(e) => setEmergencyForm({ ...emergencyForm, chronicConditions: e.target.value })}
                    placeholder="e.g., Diabetes, Asthma"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground">Critical Notes</label>
                  <textarea
                    className="w-full px-2 py-1.5 border rounded text-sm"
                    rows={2}
                    value={emergencyForm.criticalNotes}
                    onChange={(e) => setEmergencyForm({ ...emergencyForm, criticalNotes: e.target.value })}
                    placeholder="Any critical medical information"
                  />
                </div>
                <Button
                  className="w-full"
                  onClick={handleSaveEmergencyInfo}
                  disabled={loading}
                >
                  {loading ? 'Saving...' : 'Save Information'}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Health ID Settings Section */}
      {activeSection === 'health-id' && (
        <div className="space-y-4">
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => setActiveSection('profile')}
            className="gap-1 mb-4"
          >
            <ChevronLeftIcon className="w-4 h-4" />
            Back
          </Button>

          <Card variant="elevated" className="border-primary/30 bg-primary/5">
            <CardContent className="p-6">
              <h3 className="font-bold text-lg mb-4 text-foreground">Health ID Information</h3>
              
              <div className="space-y-4">
                <div className="bg-background p-4 rounded-lg border">
                  <p className="text-xs text-muted-foreground uppercase mb-1">Health ID</p>
                  <p className="text-2xl font-bold text-primary">{healthIdInfo.healthId}</p>
                </div>

                <div className="bg-background p-3 rounded-lg border">
                  <p className="text-xs text-muted-foreground uppercase mb-1">Issued Date</p>
                  <p className="font-semibold text-foreground">{healthIdInfo.issuedDate}</p>
                </div>

                <div className="bg-background p-3 rounded-lg border">
                  <p className="text-xs text-muted-foreground uppercase mb-1">Status</p>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-success rounded-full"></div>
                    <p className="font-semibold text-success">{healthIdInfo.status}</p>
                  </div>
                </div>

                <div className="pt-4 space-y-2">
                  <p className="text-sm text-muted-foreground">Health ID Actions:</p>
                  <Button 
                    variant="outline" 
                    className="w-full gap-2"
                    onClick={handleRegenerateHealthId}
                  >
                    <RefreshIcon className="w-4 h-4" />
                    Regenerate Health ID
                  </Button>
                  <Button 
                    variant="outline" 
                    className="w-full gap-2"
                    onClick={handleDownloadCertificate}
                  >
                    <DownloadIcon className="w-4 h-4" />
                    Download Certificate
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Privacy Controls Section */}
      {activeSection === 'privacy' && (
        <div className="space-y-4">
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => setActiveSection('profile')}
            className="gap-1 mb-4"
          >
            <ChevronLeftIcon className="w-4 h-4" />
            Back
          </Button>

          <Card variant="elevated">
            <CardContent className="p-6">
              <h3 className="font-bold text-lg mb-4 text-foreground">Privacy Controls</h3>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-background rounded-lg border">
                  <div className="flex-1">
                    <p className="font-medium text-foreground">Share Data with Doctors</p>
                    <p className="text-sm text-muted-foreground mt-1">Allow doctors to access your health records</p>
                  </div>
                  <Switch 
                    checked={privacySettings.shareDataWithDoctors}
                    onCheckedChange={(checked) => 
                      setPrivacySettings({ ...privacySettings, shareDataWithDoctors: checked })
                    }
                  />
                </div>

                <div className="flex items-center justify-between p-4 bg-background rounded-lg border">
                  <div className="flex-1">
                    <p className="font-medium text-foreground">Share Emergency Information</p>
                    <p className="text-sm text-muted-foreground mt-1">Emergency contacts can view critical info</p>
                  </div>
                  <Switch 
                    checked={privacySettings.shareEmergencyInfo}
                    onCheckedChange={(checked) => 
                      setPrivacySettings({ ...privacySettings, shareEmergencyInfo: checked })
                    }
                  />
                </div>

                <div className="flex items-center justify-between p-4 bg-background rounded-lg border">
                  <div className="flex-1">
                    <p className="font-medium text-foreground">Allow Medical Research</p>
                    <p className="text-sm text-muted-foreground mt-1">Help improve healthcare through anonymized data</p>
                  </div>
                  <Switch 
                    checked={privacySettings.allowResearch}
                    onCheckedChange={(checked) => 
                      setPrivacySettings({ ...privacySettings, allowResearch: checked })
                    }
                  />
                </div>

                <div className="flex items-center justify-between p-4 bg-background rounded-lg border">
                  <div className="flex-1">
                    <p className="font-medium text-foreground">Public Profile</p>
                    <p className="text-sm text-muted-foreground mt-1">Make your profile visible to other users</p>
                  </div>
                  <Switch 
                    checked={privacySettings.publicProfile}
                    onCheckedChange={(checked) => 
                      setPrivacySettings({ ...privacySettings, publicProfile: checked })
                    }
                  />
                </div>

                <Button 
                  className="w-full mt-6" 
                  onClick={handleSavePrivacy}
                >
                  Save Privacy Settings
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Notifications Section */}
      {activeSection === 'notifications' && (
        <div className="space-y-4">
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => setActiveSection('profile')}
            className="gap-1 mb-4"
          >
            <ChevronLeftIcon className="w-4 h-4" />
            Back
          </Button>

          <Card variant="elevated">
            <CardContent className="p-6">
              <h3 className="font-bold text-lg mb-4 text-foreground">Notification Preferences</h3>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-background rounded-lg border">
                  <div className="flex-1">
                    <p className="font-medium text-foreground flex items-center gap-2">
                      <PhoneIcon className="w-4 h-4 text-primary" />
                      Phone Notifications
                    </p>
                    <p className="text-sm text-muted-foreground mt-1">Receive SMS alerts and calls</p>
                  </div>
                  <Switch 
                    checked={notificationSettings.phoneNotifications}
                    onCheckedChange={(checked) => 
                      setNotificationSettings({ ...notificationSettings, phoneNotifications: checked })
                    }
                  />
                </div>

                <div className="flex items-center justify-between p-4 bg-background rounded-lg border">
                  <div className="flex-1">
                    <p className="font-medium text-foreground flex items-center gap-2">
                      <MailIcon className="w-4 h-4 text-success" />
                      Email Notifications
                    </p>
                    <p className="text-sm text-muted-foreground mt-1">Receive email updates and reports</p>
                  </div>
                  <Switch 
                    checked={notificationSettings.emailNotifications}
                    onCheckedChange={(checked) => 
                      setNotificationSettings({ ...notificationSettings, emailNotifications: checked })
                    }
                  />
                </div>

                <div className="flex items-center justify-between p-4 bg-background rounded-lg border">
                  <div className="flex-1">
                    <p className="font-medium text-foreground flex items-center gap-2">
                      <AlertCircleIcon className="w-4 h-4 text-warning" />
                      SMS Alerts
                    </p>
                    <p className="text-sm text-muted-foreground mt-1">Critical health alerts via SMS</p>
                  </div>
                  <Switch 
                    checked={notificationSettings.smsAlerts}
                    onCheckedChange={(checked) => 
                      setNotificationSettings({ ...notificationSettings, smsAlerts: checked })
                    }
                  />
                </div>

                <Button 
                  className="w-full mt-6" 
                  onClick={handleSaveNotifications}
                >
                  Save Notification Settings
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Logout Button - Always visible */}
      <Button variant="destructive" className="w-full gap-2" onClick={onLogout}>
        Logout
      </Button>
    </div>
  );
};

export default PatientDashboard;
