import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Calendar } from '@/components/ui/calendar';
import { ArrowLeft, MapPin, Building2, Clock, CheckCircle } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

// Mock data
const states = ['Maharashtra', 'Delhi', 'Karnataka', 'Tamil Nadu', 'Gujarat'];
const cities: Record<string, string[]> = {
  Maharashtra: ['Mumbai', 'Pune', 'Nagpur'],
  Delhi: ['New Delhi', 'Noida', 'Gurgaon'],
  Karnataka: ['Bangalore', 'Mysore', 'Mangalore'],
  'Tamil Nadu': ['Chennai', 'Coimbatore', 'Madurai'],
  Gujarat: ['Ahmedabad', 'Surat', 'Vadodara'],
};
const areas: Record<string, string[]> = {
  Mumbai: ['Andheri', 'Bandra', 'Dadar', 'Churchgate'],
  Pune: ['Kothrud', 'Hadapsar', 'Shivaji Nagar'],
  Bangalore: ['Koramangala', 'Indiranagar', 'Whitefield'],
  Chennai: ['T Nagar', 'Adyar', 'Anna Nagar'],
  'New Delhi': ['Connaught Place', 'Karol Bagh', 'Saket'],
};

const hospitals: Record<string, { id: string; name: string; address: string; specialties: string[]; description: string }[]> = {
  Andheri: [
    { id: 'h1', name: 'City Care Hospital', address: 'Andheri West, Mumbai', specialties: ['Cardiology', 'Orthopedics', 'General Medicine'], description: 'A multi-specialty hospital with state-of-the-art facilities and experienced doctors.' },
    { id: 'h2', name: 'LifeLine Medical Center', address: 'Andheri East, Mumbai', specialties: ['Neurology', 'Pediatrics', 'ENT'], description: 'Trusted healthcare provider with 24/7 emergency services.' },
  ],
  Koramangala: [
    { id: 'h3', name: 'Apollo Spectra', address: 'Koramangala, Bangalore', specialties: ['Gastroenterology', 'Urology', 'Dermatology'], description: 'World-class medical care with advanced diagnostic facilities.' },
  ],
  'T Nagar': [
    { id: 'h4', name: 'MIOT International', address: 'T Nagar, Chennai', specialties: ['Oncology', 'Cardiology', 'Transplant'], description: 'Leading hospital for complex surgeries and transplants.' },
  ],
};

const timeSlots = [
  { time: '9:00 - 10:00', available: 4, booked: 0 },
  { time: '10:00 - 11:00', available: 4, booked: 2 },
  { time: '11:00 - 12:00', available: 4, booked: 4 },
  { time: '12:00 - 13:00', available: 4, booked: 3 },
  { time: '14:00 - 15:00', available: 4, booked: 1 },
  { time: '15:00 - 16:00', available: 4, booked: 0 },
  { time: '16:00 - 17:00', available: 4, booked: 4 },
  { time: '17:00 - 18:00', available: 4, booked: 2 },
];

type Step = 'location' | 'hospital' | 'hospital-details' | 'datetime' | 'problem' | 'confirmation' | 'success';

interface OnlineAppointmentProps {
  onBack: () => void;
}

const OnlineAppointment: React.FC<OnlineAppointmentProps> = ({ onBack }) => {
  const [step, setStep] = useState<Step>('location');
  const [selectedState, setSelectedState] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [selectedArea, setSelectedArea] = useState('');
  const [selectedHospital, setSelectedHospital] = useState<typeof hospitals['Andheri'][0] | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>();
  const [selectedSlot, setSelectedSlot] = useState('');
  const [problemDescription, setProblemDescription] = useState('');

  const handleStateChange = (value: string) => {
    setSelectedState(value);
    setSelectedCity('');
    setSelectedArea('');
  };

  const handleCityChange = (value: string) => {
    setSelectedCity(value);
    setSelectedArea('');
  };

  const availableHospitals = selectedArea ? hospitals[selectedArea] || [] : [];

  const renderStep = () => {
    switch (step) {
      case 'location':
        return (
          <div className="space-y-4 animate-fade-in">
            <h2 className="text-xl font-bold text-foreground">Select Location</h2>
            <p className="text-sm text-muted-foreground">Choose your location to find nearby hospitals</p>
            
            <div className="space-y-3">
              <Select value={selectedState} onValueChange={handleStateChange}>
                <SelectTrigger>
                  <SelectValue placeholder="Select State" />
                </SelectTrigger>
                <SelectContent>
                  {states.map((state) => (
                    <SelectItem key={state} value={state}>{state}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              
              <Select value={selectedCity} onValueChange={handleCityChange} disabled={!selectedState}>
                <SelectTrigger>
                  <SelectValue placeholder="Select City" />
                </SelectTrigger>
                <SelectContent>
                  {(cities[selectedState] || []).map((city) => (
                    <SelectItem key={city} value={city}>{city}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              
              <Select value={selectedArea} onValueChange={setSelectedArea} disabled={!selectedCity}>
                <SelectTrigger>
                  <SelectValue placeholder="Select Area / Locality" />
                </SelectTrigger>
                <SelectContent>
                  {(areas[selectedCity] || []).map((area) => (
                    <SelectItem key={area} value={area}>{area}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <Button
              variant="gradient"
              className="w-full"
              disabled={!selectedArea}
              onClick={() => setStep('hospital')}
            >
              Find Hospitals
            </Button>
          </div>
        );

      case 'hospital':
        return (
          <div className="space-y-4 animate-fade-in">
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon-sm" onClick={() => setStep('location')}>
                <ArrowLeft className="w-4 h-4" />
              </Button>
              <div>
                <h2 className="text-xl font-bold text-foreground">Select Hospital</h2>
                <p className="text-sm text-muted-foreground flex items-center gap-1">
                  <MapPin className="w-3 h-3" /> {selectedArea}, {selectedCity}
                </p>
              </div>
            </div>
            
            <div className="space-y-3">
              {availableHospitals.length > 0 ? (
                availableHospitals.map((hospital) => (
                  <Card
                    key={hospital.id}
                    variant="interactive"
                    className="cursor-pointer"
                    onClick={() => {
                      setSelectedHospital(hospital);
                      setStep('hospital-details');
                    }}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start gap-3">
                        <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center flex-shrink-0">
                          <Building2 className="w-6 h-6 text-primary" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-foreground">{hospital.name}</h3>
                          <p className="text-sm text-muted-foreground">{hospital.address}</p>
                          <div className="flex flex-wrap gap-1 mt-2">
                            {hospital.specialties.slice(0, 3).map((s) => (
                              <span key={s} className="px-2 py-0.5 bg-primary/10 text-primary text-xs rounded-full">
                                {s}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              ) : (
                <Card variant="elevated">
                  <CardContent className="p-6 text-center">
                    <p className="text-muted-foreground">No hospitals found in this area. Try selecting a different location.</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        );

      case 'hospital-details':
        if (!selectedHospital) return null;
        return (
          <div className="space-y-4 animate-fade-in">
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon-sm" onClick={() => setStep('hospital')}>
                <ArrowLeft className="w-4 h-4" />
              </Button>
              <h2 className="text-xl font-bold text-foreground">Hospital Details</h2>
            </div>
            
            <Card variant="elevated">
              <CardContent className="p-5">
                <div className="flex items-start gap-4">
                  <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center flex-shrink-0">
                    <Building2 className="w-8 h-8 text-primary" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-foreground">{selectedHospital.name}</h3>
                    <p className="text-sm text-muted-foreground mt-1">{selectedHospital.address}</p>
                  </div>
                </div>
                
                <div className="mt-4">
                  <h4 className="font-semibold text-sm text-foreground mb-2">Specialties</h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedHospital.specialties.map((s) => (
                      <span key={s} className="px-3 py-1 bg-primary/10 text-primary text-sm rounded-full">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
                
                <div className="mt-4">
                  <h4 className="font-semibold text-sm text-foreground mb-2">About</h4>
                  <p className="text-sm text-muted-foreground">{selectedHospital.description}</p>
                </div>
              </CardContent>
            </Card>
            
            <Button variant="gradient" className="w-full" onClick={() => setStep('datetime')}>
              Book Appointment
            </Button>
          </div>
        );

      case 'datetime':
        return (
          <div className="space-y-4 animate-fade-in">
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon-sm" onClick={() => setStep('hospital-details')}>
                <ArrowLeft className="w-4 h-4" />
              </Button>
              <h2 className="text-xl font-bold text-foreground">Select Date & Time</h2>
            </div>
            
            <Card variant="elevated">
              <CardContent className="p-4">
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={setSelectedDate}
                  disabled={(date) => date < new Date() || date > new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)}
                  className="rounded-lg"
                />
              </CardContent>
            </Card>
            
            {selectedDate && (
              <div className="space-y-3">
                <h3 className="font-semibold text-foreground">
                  Available Slots for {format(selectedDate, 'EEEE, MMM d')}
                </h3>
                <div className="grid grid-cols-2 gap-2">
                  {timeSlots.map((slot) => {
                    const isFull = slot.booked >= slot.available;
                    return (
                      <button
                        key={slot.time}
                        disabled={isFull}
                        onClick={() => setSelectedSlot(slot.time)}
                        className={cn(
                          "p-3 rounded-xl text-left transition-all",
                          isFull
                            ? "bg-muted text-muted-foreground cursor-not-allowed opacity-60"
                            : selectedSlot === slot.time
                            ? "bg-primary text-primary-foreground"
                            : "bg-card border hover:border-primary"
                        )}
                      >
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4" />
                          <span className="font-medium text-sm">{slot.time}</span>
                        </div>
                        <span className={cn(
                          "text-xs mt-1 block",
                          isFull ? "text-destructive" : selectedSlot === slot.time ? "text-primary-foreground/70" : "text-muted-foreground"
                        )}>
                          {isFull ? 'Occupied' : `${slot.available - slot.booked} slots left`}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
            
            <Button
              variant="gradient"
              className="w-full"
              disabled={!selectedDate || !selectedSlot}
              onClick={() => setStep('problem')}
            >
              Continue
            </Button>
          </div>
        );

      case 'problem':
        return (
          <div className="space-y-4 animate-fade-in">
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon-sm" onClick={() => setStep('datetime')}>
                <ArrowLeft className="w-4 h-4" />
              </Button>
              <h2 className="text-xl font-bold text-foreground">Describe Your Concern</h2>
            </div>
            
            <p className="text-sm text-muted-foreground">
              Please describe your symptoms, reason for visit, or any concerns you'd like to discuss with the doctor.
            </p>
            
            <Textarea
              value={problemDescription}
              onChange={(e) => setProblemDescription(e.target.value)}
              placeholder="e.g., I've been experiencing headaches for the past week, especially in the morning..."
              className="min-h-[150px]"
            />
            
            <Button
              variant="gradient"
              className="w-full"
              disabled={!problemDescription.trim()}
              onClick={() => setStep('confirmation')}
            >
              Review Appointment
            </Button>
          </div>
        );

      case 'confirmation':
        return (
          <div className="space-y-4 animate-fade-in">
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon-sm" onClick={() => setStep('problem')}>
                <ArrowLeft className="w-4 h-4" />
              </Button>
              <h2 className="text-xl font-bold text-foreground">Confirm Appointment</h2>
            </div>
            
            <Card variant="elevated">
              <CardContent className="p-4 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
                    <Building2 className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground">{selectedHospital?.name}</h3>
                    <p className="text-sm text-muted-foreground">{selectedHospital?.address}</p>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="bg-muted/50 p-3 rounded-xl">
                    <span className="text-muted-foreground">Date</span>
                    <p className="font-semibold text-foreground">
                      {selectedDate ? format(selectedDate, 'MMM d, yyyy') : '-'}
                    </p>
                  </div>
                  <div className="bg-muted/50 p-3 rounded-xl">
                    <span className="text-muted-foreground">Time</span>
                    <p className="font-semibold text-foreground">{selectedSlot}</p>
                  </div>
                </div>
                
                <div>
                  <span className="text-sm text-muted-foreground">Reason for Visit</span>
                  <p className="text-sm text-foreground mt-1">{problemDescription}</p>
                </div>
              </CardContent>
            </Card>
            
            <Button variant="gradient" className="w-full" onClick={() => setStep('success')}>
              Confirm Appointment
            </Button>
          </div>
        );

      case 'success':
        return (
          <div className="space-y-6 animate-fade-in text-center py-8">
            <div className="w-20 h-20 bg-success/10 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle className="w-10 h-10 text-success" />
            </div>
            
            <div>
              <h2 className="text-2xl font-bold text-foreground">Appointment Booked!</h2>
              <p className="text-muted-foreground mt-2">
                Your appointment has been successfully scheduled.
              </p>
            </div>
            
            <Card variant="elevated">
              <CardContent className="p-4 text-left space-y-3">
                <div className="flex items-center gap-3">
                  <Building2 className="w-5 h-5 text-primary" />
                  <span className="font-medium">{selectedHospital?.name}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Clock className="w-5 h-5 text-success" />
                  <span>
                    {selectedDate ? format(selectedDate, 'EEEE, MMM d, yyyy') : '-'} at {selectedSlot}
                  </span>
                </div>
              </CardContent>
            </Card>
            
            <p className="text-sm text-muted-foreground">
              You will receive a confirmation notification. Please arrive 15 minutes before your scheduled time.
            </p>
            
            <Button variant="outline" className="w-full" onClick={onBack}>
              Back to Dashboard
            </Button>
          </div>
        );
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="flex items-center gap-2 mb-4">
        {step === 'location' && (
          <>
            <Button variant="ghost" size="icon-sm" onClick={onBack}>
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <h1 className="text-xl font-bold text-foreground">Book Appointment</h1>
          </>
        )}
      </div>
      {renderStep()}
    </div>
  );
};

export default OnlineAppointment;
