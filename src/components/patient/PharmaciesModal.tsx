import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import {
  MapPinIcon,
  ClockIcon,
  CheckCircleIcon,
} from '@/components/icons/HealthcareIcons';
import { Phone, Mail, Star } from 'lucide-react';

// Mock data for demonstration until table is created
const MOCK_STORES: MedicalStore[] = [
  {
    id: '1',
    name: 'HealthPlus Pharmacy',
    phone: '+91-9876543210',
    email: 'info@healthplus.com',
    address: '123 Medical Street',
    country: 'India',
    state: 'Karnataka',
    city: 'Bangalore',
    area: 'Koramangala',
    postal_code: '560034',
    latitude: 12.9352,
    longitude: 77.6245,
    opening_time: '08:00',
    closing_time: '22:00',
    is_open_24h: false,
    owner_name: 'Mr. Sharma',
    license_number: 'KA-12345',
    established_year: 2015,
    services: { home_delivery: true, prescription_required: false, insurance: true },
    medicines_count: 0,
    rating: 4.5,
  },
  {
    id: '2',
    name: 'MediCare Store',
    phone: '+91-9876543211',
    email: 'care@medicare.com',
    address: '456 Health Avenue',
    country: 'India',
    state: 'Karnataka',
    city: 'Bangalore',
    area: 'Indiranagar',
    postal_code: '560038',
    latitude: 12.9716,
    longitude: 77.6412,
    opening_time: '09:00',
    closing_time: '21:00',
    is_open_24h: false,
    owner_name: 'Dr. Patel',
    license_number: 'KA-12346',
    established_year: 2012,
    services: { home_delivery: true, prescription_required: true, insurance: true },
    medicines_count: 0,
    rating: 4.7,
  },
  {
    id: '3',
    name: 'QuickPharm',
    phone: '+91-9876543212',
    email: 'quick@quicpharm.com',
    address: '789 Wellness Road',
    country: 'India',
    state: 'Karnataka',
    city: 'Bangalore',
    area: 'Marathahalli',
    postal_code: '560037',
    latitude: 12.9689,
    longitude: 77.7499,
    opening_time: '07:00',
    closing_time: '23:00',
    is_open_24h: false,
    owner_name: 'Ms. Kumar',
    license_number: 'KA-12347',
    established_year: 2018,
    services: { home_delivery: true, prescription_required: false, insurance: false },
    medicines_count: 0,
    rating: 4.3,
  },
  {
    id: '4',
    name: '24x7 MediHub',
    phone: '+91-9876543213',
    email: 'hub@medihub24.com',
    address: '321 Care Lane',
    country: 'India',
    state: 'Karnataka',
    city: 'Bangalore',
    area: 'Whitefield',
    postal_code: '560066',
    latitude: 12.9698,
    longitude: 77.7499,
    opening_time: '00:00',
    closing_time: '23:59',
    is_open_24h: true,
    owner_name: 'Mr. Singh',
    license_number: 'KA-12348',
    established_year: 2016,
    services: { home_delivery: true, prescription_required: false, insurance: true },
    medicines_count: 0,
    rating: 4.6,
  },
  {
    id: '5',
    name: 'Koramangala Medical Center',
    phone: '+91-9876543215',
    email: 'center@koramangala.com',
    address: '999 Pharmacy Lane',
    country: 'India',
    state: 'Karnataka',
    city: 'Bangalore',
    area: 'Koramangala',
    postal_code: '560034',
    latitude: 12.9352,
    longitude: 77.6300,
    opening_time: '08:30',
    closing_time: '21:30',
    is_open_24h: false,
    owner_name: 'Dr. Reddy',
    license_number: 'KA-12349',
    established_year: 2013,
    services: { home_delivery: true, prescription_required: true, insurance: true },
    medicines_count: 0,
    rating: 4.4,
  },
];

interface MedicalStore {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  address: string;
  country: string;
  state: string;
  city: string;
  area: string;
  postal_code: string | null;
  latitude?: number;
  longitude?: number;
  opening_time: string | null;
  closing_time: string | null;
  is_open_24h: boolean;
  owner_name: string | null;
  license_number: string | null;
  established_year: number | null;
  services: Record<string, boolean> | null;
  medicines_count: number | null;
  rating: number | null;
}

interface PharmaciesModalProps {
  open: boolean;
  onClose: () => void;
}

const COUNTRIES = ['India', 'USA', 'UK', 'Canada'];
const STATES_BY_COUNTRY: Record<string, string[]> = {
  'India': ['Karnataka', 'Maharashtra', 'Tamil Nadu', 'Delhi', 'Gujarat', 'Rajasthan'],
  'USA': ['California', 'Texas', 'Florida', 'New York'],
  'UK': ['England', 'Scotland', 'Wales'],
  'Canada': ['Ontario', 'British Columbia', 'Quebec'],
};
const CITIES_BY_STATE: Record<string, string[]> = {
  'Karnataka': ['Bangalore', 'Mysore', 'Hubli'],
  'Maharashtra': ['Mumbai', 'Pune', 'Nagpur'],
  'Tamil Nadu': ['Chennai', 'Coimbatore', 'Madurai'],
  'Delhi': ['New Delhi', 'Delhi'],
  'Gujarat': ['Ahmedabad', 'Surat', 'Vadodara'],
  'California': ['Los Angeles', 'San Francisco', 'San Diego'],
  'Texas': ['Houston', 'Dallas', 'Austin'],
  'Ontario': ['Toronto', 'Ottawa'],
};
const AREAS: Record<string, string[]> = {
  'Bangalore': ['Koramangala', 'Indiranagar', 'Marathahalli', 'Whitefield', 'Jayanagar', 'Ulsoor'],
  'Mumbai': ['Bandra', 'Andheri', 'Worli', 'Fort', 'Powai'],
  'Chennai': ['Adyar', 'Velachery', 'Mylapore', 'T Nagar'],
};

const PharmaciesModal: React.FC<PharmaciesModalProps> = ({ open, onClose }) => {
  const { toast } = useToast();
  const [country, setCountry] = useState('India');
  const [state, setState] = useState('Karnataka');
  const [city, setCity] = useState('Bangalore');
  const [area, setArea] = useState('Koramangala');
  const [stores, setStores] = useState<MedicalStore[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  // Update state options when country changes
  useEffect(() => {
    const states = STATES_BY_COUNTRY[country] || [];
    setState(states[0] || '');
    setCity('');
    setArea('');
  }, [country]);

  // Update city options when state changes
  useEffect(() => {
    const cities = CITIES_BY_STATE[state] || [];
    setCity(cities[0] || '');
    setArea('');
  }, [state]);

  // Update area options when city changes
  useEffect(() => {
    const areas = AREAS[city] || [];
    setArea(areas[0] || '');
  }, [city]);

  const handleSearch = async () => {
    if (!country || !state || !city || !area) {
      toast({ title: 'Error', description: 'Please select all location fields', variant: 'destructive' });
      return;
    }

    setLoading(true);
    try {
      // Try to fetch from Supabase first
      let data: any[] = [];
      try {
        const { data: dbData, error } = await (supabase
          .from('medical_stores' as any)
          .select('*')
          .eq('country', country)
          .eq('state', state)
          .eq('city', city)
          .eq('area', area)
          .order('rating', { ascending: false }) as any);

        if (!error && dbData && dbData.length > 0) {
          data = dbData;
        } else {
          // Fallback to mock data if table doesn't exist or no results
          data = MOCK_STORES.filter(
            (store) =>
              store.country === country &&
              store.state === state &&
              store.city === city &&
              store.area === area
          ).sort((a, b) => (b.rating || 0) - (a.rating || 0));
        }
      } catch {
        // Fallback to mock data on any error
        data = MOCK_STORES.filter(
          (store) =>
            store.country === country &&
            store.state === state &&
            store.city === city &&
            store.area === area
        ).sort((a, b) => (b.rating || 0) - (a.rating || 0));
      }

      setStores((data as MedicalStore[]) || []);
      setSearched(true);

      if (!data || data.length === 0) {
        toast({ title: 'No stores found', description: `No medical stores found in ${area}, ${city}` });
      } else {
        toast({ title: 'Success', description: `Found ${data.length} medical store(s)` });
      }
    } catch (error: any) {
      console.error('Error:', error);
      toast({ title: 'Error', description: error.message || 'Something went wrong', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  const getAvailableStates = () => STATES_BY_COUNTRY[country] || [];
  const getAvailableCities = () => CITIES_BY_STATE[state] || [];
  const getAvailableAreas = () => AREAS[city] || [];

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/40">
      <div className="w-full sm:max-w-2xl bg-background rounded-t-3xl sm:rounded-xl shadow-xl animate-in max-h-[90vh] overflow-y-auto">
        <Card className="border-0 rounded-t-3xl sm:rounded-xl">
          <CardContent className="p-4 sm:p-6 space-y-6">
            {/* Header */}
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <h2 className="text-xl sm:text-2xl font-bold text-foreground">Find Medical Stores</h2>
                <p className="text-xs sm:text-sm text-muted-foreground mt-2">Search for nearby pharmacies and medical stores in your area</p>
              </div>
              <Button variant="ghost" size="sm" onClick={onClose} className="text-muted-foreground flex-shrink-0 -mt-2 -mr-2">
                ✕
              </Button>
            </div>

            {/* Filter Form */}
            <div className="bg-muted p-4 sm:p-5 rounded-xl space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
                {/* Country */}
                <div className="min-w-0">
                  <label className="text-xs font-medium text-foreground mb-2 block">Country</label>
                  <select
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="w-full px-2.5 sm:px-3 py-2 text-xs sm:text-sm bg-background border border-input rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    {COUNTRIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                {/* State */}
                <div className="min-w-0">
                  <label className="text-xs font-medium text-foreground mb-2 block">State</label>
                  <select
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    className="w-full px-2.5 sm:px-3 py-2 text-xs sm:text-sm bg-background border border-input rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    {getAvailableStates().map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                {/* City */}
                <div className="min-w-0">
                  <label className="text-xs font-medium text-foreground mb-2 block">City</label>
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-2.5 sm:px-3 py-2 text-xs sm:text-sm bg-background border border-input rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    {getAvailableCities().map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Area */}
                <div className="min-w-0">
                  <label className="text-xs font-medium text-foreground mb-2 block">Area</label>
                  <select
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    className="w-full px-2.5 sm:px-3 py-2 text-xs sm:text-sm bg-background border border-input rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    {getAvailableAreas().map((a) => (
                      <option key={a} value={a}>
                        {a}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <Button
                variant="gradient"
                onClick={handleSearch}
                disabled={loading}
                className="w-full"
              >
                {loading ? 'Searching...' : 'Search Stores'}
              </Button>
            </div>

            {/* Results */}
            {searched && stores.length === 0 ? (
              <div className="text-center py-12">
                <MapPinIcon className="w-16 h-16 text-muted-foreground mx-auto mb-3 opacity-50" />
                <p className="text-foreground font-medium">No medical stores found</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Try searching in a different area
                </p>
              </div>
            ) : stores.length > 0 ? (
              <div className="space-y-3">
                <p className="text-xs sm:text-sm font-medium text-foreground mb-3">
                  Found {stores.length} medical store{stores.length !== 1 ? 's' : ''}
                </p>
                {stores.map((store) => (
                  <Card
                    key={store.id}
                    variant="interactive"
                    className="cursor-pointer hover:shadow-md transition-all hover:border-primary/30"
                  >
                    <CardContent className="p-3 sm:p-4">
                      <div className="space-y-3">
                        {/* Name and Rating */}
                        <div className="flex items-start justify-between gap-3 min-w-0">
                          <div className="flex-1 min-w-0">
                            <h3 className="font-bold text-foreground text-base sm:text-lg leading-tight">{store.name}</h3>
                            {store.owner_name && (
                              <p className="text-xs text-muted-foreground mt-0.5 truncate">Owner: {store.owner_name}</p>
                            )}
                          </div>
                          {store.rating && (
                            <div className="flex items-center gap-1 flex-shrink-0">
                              <Star className="w-4 h-4 text-warning fill-warning" />
                              <span className="text-xs sm:text-sm font-medium text-foreground">{store.rating}</span>
                            </div>
                          )}
                        </div>

                        {/* Status Badges */}
                        <div className="flex flex-wrap gap-1.5 sm:gap-2">
                          {store.is_open_24h && (
                            <Badge className="bg-success/20 text-success border-0 text-xs">
                              🕐 Open 24/7
                            </Badge>
                          )}
                          {store.services?.home_delivery && (
                            <Badge className="bg-primary/20 text-primary border-0 text-xs">
                              🏠 Delivery
                            </Badge>
                          )}
                          {store.services?.insurance && (
                            <Badge className="bg-accent/20 text-accent border-0 text-xs">
                              💳 Insurance
                            </Badge>
                          )}
                          {store.established_year && (
                            <Badge variant="outline" className="text-xs">
                              Est. {store.established_year}
                            </Badge>
                          )}
                        </div>

                        {/* Location */}
                        <div className="flex items-start gap-2 text-xs sm:text-sm">
                          <MapPinIcon className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                          <div className="flex-1 min-w-0">
                            <p className="text-foreground leading-tight">{store.address}</p>
                            <p className="text-xs text-muted-foreground mt-0.5 leading-tight">
                              {store.area}, {store.city}, {store.state} {store.postal_code}
                            </p>
                          </div>
                        </div>

                        {/* Hours */}
                        {!store.is_open_24h && store.opening_time && store.closing_time && (
                          <div className="flex items-center gap-2 text-xs sm:text-sm">
                            <ClockIcon className="w-4 h-4 text-warning flex-shrink-0" />
                            <span className="text-foreground">
                              {store.opening_time} - {store.closing_time}
                            </span>
                          </div>
                        )}

                        {/* Contact Info */}
                        <div className="space-y-1.5 sm:space-y-2 pt-2 sm:pt-3 border-t border-border">
                          {store.phone && (
                            <div className="flex items-center gap-2 text-xs sm:text-sm min-w-0">
                              <Phone className="w-4 h-4 text-primary flex-shrink-0" />
                              <a href={`tel:${store.phone}`} className="text-primary hover:underline truncate">
                                {store.phone}
                              </a>
                            </div>
                          )}
                          {store.email && (
                            <div className="flex items-center gap-2 text-xs sm:text-sm min-w-0">
                              <Mail className="w-4 h-4 text-accent flex-shrink-0" />
                              <a href={`mailto:${store.email}`} className="text-accent hover:underline truncate">
                                {store.email}
                              </a>
                            </div>
                          )}
                          {store.license_number && (
                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                              <CheckCircleIcon className="w-4 h-4 flex-shrink-0" />
                              <span className="truncate">License: {store.license_number}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : null}

            {/* Footer */}
            <div className="mt-6 sm:mt-8 pt-4 sm:pt-5 border-t border-border flex gap-3 sm:gap-4">
              <Button 
                variant="outline" 
                onClick={onClose} 
                className="flex-1"
              >
                Close
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default PharmaciesModal;
