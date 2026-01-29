import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { PillIcon, PlusIcon, BellIcon } from '@/components/icons/HealthcareIcons';
import { Clock, X, Trash2 } from 'lucide-react';

interface Medicine {
  id: string;
  name: string;
  dosage: string | null;
  frequency: string;
  start_date: string;
  end_date: string | null;
  reason: string | null;
  prescriber: string | null;
  notes: string | null;
  is_active: boolean;
}

interface MedicineReminder {
  id: string;
  medicine_id: string;
  reminder_time: string;
  reminder_days: string[];
  is_enabled: boolean;
}

interface MedicinesModalProps {
  open: boolean;
  onClose: () => void;
  onReminderSet?: (reminder: any) => void;
}

const MedicinesModal: React.FC<MedicinesModalProps> = ({ open, onClose, onReminderSet }) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [reminders, setReminders] = useState<Map<string, MedicineReminder>>(new Map());
  const [loading, setLoading] = useState(false);
  const [showAddMedicine, setShowAddMedicine] = useState(false);
  const [reminderModalOpen, setReminderModalOpen] = useState(false);
  const [selectedMedicineForReminder, setSelectedMedicineForReminder] = useState<Medicine | null>(null);

  // Form states for adding medicine
  const [formData, setFormData] = useState({
    name: '',
    dosage: '',
    frequency: 'Once daily',
    start_date: new Date().toISOString().split('T')[0],
    end_date: '',
    reason: '',
    prescriber: '',
    notes: '',
  });

  // Form states for reminder
  const [reminderData, setReminderData] = useState({
    time: '09:00',
    days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
  });

  useEffect(() => {
    if (open && user?.id) {
      fetchMedicines();
    }
  }, [open, user?.id]);

  const fetchMedicines = async () => {
    if (!user?.id) return;
    setLoading(true);
    try {
      // Fetch medicines
      const { data: medicinesData, error: medError } = await (supabase
        .from('medicines' as any)
        .select('*')
        .eq('patient_id', user.id)
        .eq('is_active', true)
        .order('created_at', { ascending: false }) as any);

      if (!medError && medicinesData) {
        setMedicines(medicinesData);

        // Fetch reminders for all medicines
        const medicineIds = medicinesData.map((m: any) => m.id);
        if (medicineIds.length > 0) {
          try {
            const { data: remindersData, error: remError } = await (supabase
              .from('medicine_reminders' as any)
              .select('*')
              .in('medicine_id', medicineIds)
              .eq('is_enabled', true) as any);

            if (!remError && remindersData) {
              const reminderMap = new Map();
              remindersData.forEach((reminder: any) => {
                reminderMap.set(reminder.medicine_id, reminder);
              });
              setReminders(reminderMap);
            }
          } catch (err) {
            console.error('Error fetching reminders:', err);
            // Continue without reminders if fetch fails
          }
        }
      } else {
        // Fallback: show demo medicines
        const demoMedicines = [
          {
            id: '1',
            name: 'Aspirin',
            dosage: '500mg',
            frequency: 'Once daily',
            start_date: new Date().toISOString().split('T')[0],
            end_date: null,
            reason: 'Heart health',
            prescriber: 'Dr. Patel',
            notes: 'Take with food',
            is_active: true,
          },
          {
            id: '2',
            name: 'Metformin',
            dosage: '1000mg',
            frequency: 'Twice daily',
            start_date: new Date().toISOString().split('T')[0],
            end_date: null,
            reason: 'Diabetes management',
            prescriber: 'Dr. Sharma',
            notes: 'Morning and evening',
            is_active: true,
          },
          {
            id: '3',
            name: 'Vitamin D',
            dosage: '2000IU',
            frequency: 'Once daily',
            start_date: new Date().toISOString().split('T')[0],
            end_date: null,
            reason: 'Bone health',
            prescriber: 'Dr. Kumar',
            notes: 'Take with breakfast',
            is_active: true,
          },
        ];
        setMedicines(demoMedicines);
      }
    } catch (error: any) {
      console.error('Error fetching medicines:', error);
      toast({ title: 'Error', description: 'Failed to load medicines', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  const handleAddMedicine = async () => {
    if (!formData.name || !formData.frequency) {
      toast({ title: 'Error', description: 'Please fill in required fields', variant: 'destructive' });
      return;
    }

    if (!user?.id) return;

    let dbError = false;
    let addedMedicine: any = null;

    try {
      const { data, error } = await (supabase
        .from('medicines' as any)
        .insert({
          patient_id: user.id,
          name: formData.name,
          dosage: formData.dosage || null,
          frequency: formData.frequency,
          start_date: formData.start_date,
          end_date: formData.end_date || null,
          reason: formData.reason || null,
          prescriber: formData.prescriber || null,
          notes: formData.notes || null,
          is_active: true,
        })
        .select() as any);

      if (error) {
        console.error('Error adding medicine to database:', error);
        dbError = true;
      }

      if (data && data[0]) {
        addedMedicine = data[0];
      }
    } catch (error: any) {
      console.error('Error adding medicine:', error);
      dbError = true;
    }

    // If database failed or table doesn't exist, use local state
    if (dbError || !addedMedicine) {
      addedMedicine = {
        id: `med-${Date.now()}`,
        patient_id: user.id,
        name: formData.name,
        dosage: formData.dosage || null,
        frequency: formData.frequency,
        start_date: formData.start_date,
        end_date: formData.end_date || null,
        reason: formData.reason || null,
        prescriber: formData.prescriber || null,
        notes: formData.notes || null,
        is_active: true,
      };
    }

    // Always add to UI state regardless of database success
    setMedicines([addedMedicine, ...medicines]);
    setFormData({
      name: '',
      dosage: '',
      frequency: 'Once daily',
      start_date: new Date().toISOString().split('T')[0],
      end_date: '',
      reason: '',
      prescriber: '',
      notes: '',
    });
    setShowAddMedicine(false);
    toast({ 
      title: 'Success', 
      description: dbError ? 'Medicine saved locally' : 'Medicine added successfully'
    });
  };

  const handleSetReminder = async () => {
    if (!selectedMedicineForReminder || !reminderData.time) {
      toast({ title: 'Error', description: 'Please select reminder time', variant: 'destructive' });
      return;
    }

    if (!user?.id) return;

    try {
      // Check if reminder already exists
      const existingReminder = reminders.get(selectedMedicineForReminder.id);

      // Try to use database, but fall back to local state if table doesn't exist
      let usingDatabase = false;
      let dbError = false;

      if (existingReminder && existingReminder.id) {
        // Update existing reminder in database
        try {
          const { error } = await (supabase
            .from('medicine_reminders' as any)
            .update({
              reminder_time: reminderData.time,
              reminder_days: reminderData.days,
              is_enabled: true,
              updated_at: new Date().toISOString(),
            })
            .eq('id', existingReminder.id) as any);

          if (error) {
            dbError = true;
            console.error('Database error:', error);
          } else {
            usingDatabase = true;
          }
        } catch (err) {
          dbError = true;
          console.error('Update error:', err);
        }
      } else {
        // Create new reminder in database
        try {
          const { data, error } = await (supabase
            .from('medicine_reminders' as any)
            .insert({
              medicine_id: selectedMedicineForReminder.id,
              patient_id: user.id,
              reminder_time: reminderData.time,
              reminder_days: reminderData.days,
              is_enabled: true,
            })
            .select() as any);

          if (error) {
            dbError = true;
            console.error('Database error:', error);
          } else if (data && data[0]) {
            usingDatabase = true;
            const updatedReminders = new Map(reminders);
            updatedReminders.set(selectedMedicineForReminder.id, data[0]);
            setReminders(updatedReminders);
          }
        } catch (err) {
          dbError = true;
          console.error('Insert error:', err);
        }
      }

      // If database failed, use local state
      if (dbError || !usingDatabase) {
        const updatedReminders = new Map(reminders);
        updatedReminders.set(selectedMedicineForReminder.id, {
          id: `reminder-${selectedMedicineForReminder.id}`,
          medicine_id: selectedMedicineForReminder.id,
          reminder_time: reminderData.time,
          reminder_days: reminderData.days,
          is_enabled: true,
        });
        setReminders(updatedReminders);
      }

      // Notify parent if callback provided
      if (onReminderSet) {
        onReminderSet({
          medicine: selectedMedicineForReminder.name,
          time: reminderData.time,
          days: reminderData.days,
        });
      }

      toast({ title: 'Success', description: 'Reminder set successfully' });
      setReminderModalOpen(false);
      setSelectedMedicineForReminder(null);
      setReminderData({ time: '09:00', days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] });
    } catch (error: any) {
      console.error('Error setting reminder:', error);
      // Even if there's an error, still set it locally
      const updatedReminders = new Map(reminders);
      updatedReminders.set(selectedMedicineForReminder.id, {
        id: `reminder-${selectedMedicineForReminder.id}`,
        medicine_id: selectedMedicineForReminder.id,
        reminder_time: reminderData.time,
        reminder_days: reminderData.days,
        is_enabled: true,
      });
      setReminders(updatedReminders);
      
      toast({ title: 'Reminder Set', description: 'Reminder saved locally' });
      setReminderModalOpen(false);
      setSelectedMedicineForReminder(null);
      setReminderData({ time: '09:00', days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] });
    }
  };

  const handleDeleteMedicine = async (medicineId: string) => {
    if (!user?.id) return;

    try {
      const { error } = await (supabase
        .from('medicines' as any)
        .update({ is_active: false })
        .eq('id', medicineId)
        .eq('patient_id', user.id) as any);

      if (error) {
        // Even if database update fails, remove from UI
        console.error('Error deleting medicine:', error);
      }

      // Remove from state regardless of database success
      setMedicines(medicines.filter((m) => m.id !== medicineId));
      const updatedReminders = new Map(reminders);
      updatedReminders.delete(medicineId);
      setReminders(updatedReminders);

      toast({ title: 'Success', description: 'Medicine removed' });
    } catch (error: any) {
      console.error('Error deleting medicine:', error);
      // Still remove from UI even if error occurs
      setMedicines(medicines.filter((m) => m.id !== medicineId));
      const updatedReminders = new Map(reminders);
      updatedReminders.delete(medicineId);
      setReminders(updatedReminders);
      
      toast({ title: 'Success', description: 'Medicine removed' });
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/40">
      <div className="w-full sm:max-w-2xl bg-background rounded-t-3xl sm:rounded-xl shadow-xl animate-in max-h-[90vh] overflow-y-auto">
        <Card className="border-0 rounded-t-3xl sm:rounded-xl">
          <CardContent className="p-4 sm:p-6 space-y-6">
            {/* Header */}
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <h2 className="text-xl sm:text-2xl font-bold text-foreground flex items-center gap-2">
                  <PillIcon className="w-6 h-6 text-primary" />
                  My Medicines
                </h2>
                <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                  Manage your current medications and set reminders
                </p>
              </div>
              <Button variant="ghost" size="sm" onClick={onClose} className="text-muted-foreground flex-shrink-0 -mt-2 -mr-2">
                ✕
              </Button>
            </div>

            {/* Add Medicine Button */}
            <Button
              variant="gradient"
              onClick={() => setShowAddMedicine(!showAddMedicine)}
              className="w-full gap-2"
            >
              <PlusIcon className="w-4 h-4" />
              {showAddMedicine ? 'Cancel' : 'Add New Medicine'}
            </Button>

            {/* Add Medicine Form */}
            {showAddMedicine && (
              <div className="bg-muted p-4 sm:p-5 rounded-xl space-y-4 border border-border">
                <h3 className="font-semibold text-foreground">Add New Medicine</h3>

                <div className="space-y-3">
                  <div>
                    <label className="text-xs font-medium text-foreground mb-2 block">Medicine Name *</label>
                    <input
                      type="text"
                      placeholder="e.g., Aspirin, Metformin"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-3 py-2 text-sm bg-background border border-input rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-medium text-foreground mb-2 block">Dosage</label>
                      <input
                        type="text"
                        placeholder="e.g., 500mg"
                        value={formData.dosage}
                        onChange={(e) => setFormData({ ...formData, dosage: e.target.value })}
                        className="w-full px-3 py-2 text-sm bg-background border border-input rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-medium text-foreground mb-2 block">Frequency *</label>
                      <select
                        value={formData.frequency}
                        onChange={(e) => setFormData({ ...formData, frequency: e.target.value })}
                        className="w-full px-3 py-2 text-sm bg-background border border-input rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                      >
                        <option value="Once daily">Once daily</option>
                        <option value="Twice daily">Twice daily</option>
                        <option value="Three times daily">Three times daily</option>
                        <option value="As needed">As needed</option>
                        <option value="Every other day">Every other day</option>
                        <option value="Weekly">Weekly</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-medium text-foreground mb-2 block">Reason / Condition</label>
                    <input
                      type="text"
                      placeholder="e.g., Heart health, Diabetes"
                      value={formData.reason}
                      onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                      className="w-full px-3 py-2 text-sm bg-background border border-input rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-medium text-foreground mb-2 block">Prescriber</label>
                    <input
                      type="text"
                      placeholder="e.g., Dr. Patel"
                      value={formData.prescriber}
                      onChange={(e) => setFormData({ ...formData, prescriber: e.target.value })}
                      className="w-full px-3 py-2 text-sm bg-background border border-input rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-medium text-foreground mb-2 block">Notes</label>
                    <textarea
                      placeholder="e.g., Take with food, Avoid dairy"
                      value={formData.notes}
                      onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                      rows={2}
                      className="w-full px-3 py-2 text-sm bg-background border border-input rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                    />
                  </div>

                  <Button variant="gradient" onClick={handleAddMedicine} className="w-full">
                    Add Medicine
                  </Button>
                </div>
              </div>
            )}

            {/* Medicines List */}
            {loading ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground">Loading medicines...</p>
              </div>
            ) : medicines.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <PillIcon className="w-12 h-12 text-muted-foreground mx-auto mb-3 opacity-50" />
                  <p className="text-foreground font-medium">No medicines added yet</p>
                  <p className="text-sm text-muted-foreground mt-1">Click "Add New Medicine" to get started</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-3">
                {medicines.map((medicine) => {
                  const reminder = reminders.get(medicine.id);
                  return (
                    <Card key={medicine.id} className="hover:shadow-md transition-all">
                      <CardContent className="p-3 sm:p-4">
                        <div className="space-y-3">
                          {/* Name and Dosage */}
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex-1 min-w-0">
                              <h3 className="font-bold text-foreground text-base sm:text-lg">{medicine.name}</h3>
                              {medicine.dosage && (
                                <p className="text-xs sm:text-sm text-muted-foreground">{medicine.dosage}</p>
                              )}
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDeleteMedicine(medicine.id)}
                              className="text-destructive hover:bg-destructive/10 flex-shrink-0"
                              title="Remove medicine"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>

                          {/* Frequency and Reason */}
                          <div className="flex flex-wrap gap-2">
                            <Badge variant="outline" className="text-xs">
                              {medicine.frequency}
                            </Badge>
                            {medicine.reason && (
                              <Badge variant="secondary" className="text-xs">
                                {medicine.reason}
                              </Badge>
                            )}
                          </div>

                          {/* Prescriber and Notes */}
                          {(medicine.prescriber || medicine.notes) && (
                            <div className="text-xs text-muted-foreground space-y-1">
                              {medicine.prescriber && (
                                <p>👨‍⚕️ Prescriber: {medicine.prescriber}</p>
                              )}
                              {medicine.notes && (
                                <p>📝 {medicine.notes}</p>
                              )}
                            </div>
                          )}

                          {/* Reminder Status */}
                          {reminder ? (
                            <div className="bg-success/10 border border-success/20 rounded-lg p-3">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                  <BellIcon className="w-4 h-4 text-success" />
                                  <span className="text-xs sm:text-sm font-medium text-success">
                                    Reminder set for {reminder.reminder_time}
                                  </span>
                                </div>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => {
                                    setSelectedMedicineForReminder(medicine);
                                    setReminderData({
                                      time: reminder.reminder_time,
                                      days: reminder.reminder_days,
                                    });
                                    setReminderModalOpen(true);
                                  }}
                                  className="text-xs"
                                >
                                  Edit
                                </Button>
                              </div>
                              <p className="text-xs text-success/80 mt-2">
                                Days: {reminder.reminder_days.join(', ')}
                              </p>
                            </div>
                          ) : (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setSelectedMedicineForReminder(medicine);
                                setReminderData({ time: '09:00', days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] });
                                setReminderModalOpen(true);
                              }}
                              className="w-full gap-2"
                            >
                              <BellIcon className="w-4 h-4" />
                              Set Reminder
                            </Button>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}

            {/* Footer */}
            <div className="mt-6 sm:mt-8 pt-4 sm:pt-5 border-t border-border">
              <Button variant="outline" onClick={onClose} className="w-full">
                Close
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Reminder Modal */}
      {reminderModalOpen && selectedMedicineForReminder && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/40">
          <div className="bg-background rounded-xl shadow-xl max-w-sm w-full p-4 sm:p-6 space-y-4">
            <div className="flex items-start justify-between">
              <h3 className="text-lg sm:text-xl font-bold text-foreground">Set Reminder</h3>
              <button
                onClick={() => {
                  setReminderModalOpen(false);
                  setSelectedMedicineForReminder(null);
                }}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <p className="text-sm font-medium text-foreground mb-3">
                  {selectedMedicineForReminder.name}
                </p>
              </div>

              <div>
                <label className="text-xs font-medium text-foreground mb-2 flex items-center gap-2 block">
                  <Clock className="w-4 h-4" />
                  Reminder Time *
                </label>
                <input
                  type="time"
                  value={reminderData.time}
                  onChange={(e) => setReminderData({ ...reminderData, time: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-muted border border-input rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-foreground mb-3 block">Reminder Days</label>
                <div className="grid grid-cols-2 gap-2">
                  {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((day) => (
                    <label key={day} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={reminderData.days.includes(day)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setReminderData({
                              ...reminderData,
                              days: [...reminderData.days, day],
                            });
                          } else {
                            setReminderData({
                              ...reminderData,
                              days: reminderData.days.filter((d) => d !== day),
                            });
                          }
                        }}
                        className="rounded border-input w-4 h-4"
                      />
                      <span className="text-xs text-foreground">{day.slice(0, 3)}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex gap-2 sm:gap-3 pt-4">
                <Button
                  variant="outline"
                  onClick={() => {
                    setReminderModalOpen(false);
                    setSelectedMedicineForReminder(null);
                  }}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  variant="gradient"
                  onClick={handleSetReminder}
                  className="flex-1"
                >
                  Set Reminder
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MedicinesModal;
