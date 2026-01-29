import React, { useState, useMemo } from 'react';
import { X, MapPin, CheckCircle, IndianRupee, Users, FileText } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface HealthcareScheme {
  id: string;
  name: string;
  description: string;
  coverage: string;
  beneficiaries: string;
  state: string;
  eligibility: string[];
  benefits: string[];
  coverage_amount: string;
  website?: string;
  helpline?: string;
  category: 'central' | 'state' | 'private';
}

const HEALTHCARE_SCHEMES: HealthcareScheme[] = [
  {
    id: '1',
    name: 'Ayushman Bharat (PM-JAY)',
    description: 'World\'s largest health assurance scheme providing free health coverage',
    coverage: 'Pan-India',
    beneficiaries: '55+ crore people',
    state: 'All States',
    eligibility: ['BPL families', 'SECC database covered families'],
    benefits: [
      'Cashless hospitalization up to ₹5 lakhs per family',
      'Pre-existing diseases covered',
      'No registration fee',
      'Coverage across 25,000+ empaneled hospitals'
    ],
    coverage_amount: '₹5,00,000 per year',
    website: 'pmjay.gov.in',
    helpline: '14555',
    category: 'central'
  },
  {
    id: '2',
    name: 'Employee State Insurance (ESI)',
    description: 'Medical and cash benefits for workers and dependents',
    coverage: 'Pan-India',
    beneficiaries: 'Organized sector workers',
    state: 'All States',
    eligibility: ['Registered workers', 'Earning less than ₹21,000/month'],
    benefits: [
      'Medical benefits for self and family',
      'Cash benefits during disability',
      'Maternity and dependent benefits',
      'Hospitalization coverage'
    ],
    coverage_amount: 'Varies',
    helpline: '1800-115-555',
    category: 'central'
  },
  {
    id: '3',
    name: 'CGHS (Central Government Health Scheme)',
    description: 'Health coverage for central government employees',
    coverage: 'Pan-India',
    beneficiaries: 'Central govt employees & dependents',
    state: 'All States',
    eligibility: ['Central government employees', 'Pensioners', 'Dependents'],
    benefits: [
      'OPD treatment at CGHS centers',
      'Cashless hospitalization',
      'Preventive healthcare',
      'Maternity and dental benefits'
    ],
    coverage_amount: 'As per scheme',
    helpline: '011-2671-5064',
    category: 'central'
  },
  {
    id: '4',
    name: 'Pradhan Mantri National Dialysis Programme',
    description: 'Free dialysis treatment for needy dialysis patients',
    coverage: 'Pan-India',
    beneficiaries: 'Dialysis patients',
    state: 'All States',
    eligibility: ['Dialysis patients', 'BPL families'],
    benefits: [
      'Free dialysis treatment',
      'Medicinal support',
      'Nutritional support'
    ],
    coverage_amount: 'Free',
    category: 'central'
  },
  {
    id: '5',
    name: 'Janani Suraksha Yojana',
    description: 'Safe motherhood intervention scheme',
    coverage: 'Pan-India',
    beneficiaries: 'Pregnant women',
    state: 'All States',
    eligibility: ['All pregnant women', 'All deliveries'],
    benefits: [
      'Free delivery in government hospitals',
      'Free transport',
      'Incentive to mothers',
      'Incentive to health workers'
    ],
    coverage_amount: 'Free delivery',
    category: 'central'
  },
  {
    id: '6',
    name: 'National Cancer Program',
    description: 'Comprehensive cancer care and treatment support',
    coverage: 'Pan-India',
    beneficiaries: 'Cancer patients',
    state: 'All States',
    eligibility: ['Cancer patients', 'All income groups'],
    benefits: [
      'Cancer diagnosis at AIIMS',
      'Subsidized treatment',
      'Free chemotherapy drugs',
      'Counseling services'
    ],
    coverage_amount: 'Subsidized/Free',
    category: 'central'
  },
];

interface HealthcareSchemesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const HealthcareSchemesModal: React.FC<HealthcareSchemesModalProps> = ({ isOpen, onClose }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'central' | 'state' | 'private'>('all');
  const [selectedScheme, setSelectedScheme] = useState<HealthcareScheme | null>(null);

  const filteredSchemes = useMemo(() => {
    return HEALTHCARE_SCHEMES.filter(scheme => {
      const matchesSearch = scheme.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        scheme.description.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = selectedCategory === 'all' || scheme.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [searchTerm, selectedCategory]);

  if (!isOpen) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl">Healthcare Schemes & Programs</DialogTitle>
        </DialogHeader>

        {!selectedScheme ? (
          <div className="space-y-4">
            {/* Search and Filter */}
            <div className="space-y-3">
              <Input
                placeholder="Search schemes..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full"
              />
              <Select value={selectedCategory} onValueChange={(val: any) => setSelectedCategory(val)}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Filter by category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Schemes</SelectItem>
                  <SelectItem value="central">Central Government</SelectItem>
                  <SelectItem value="state">State Government</SelectItem>
                  <SelectItem value="private">Private</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Schemes List */}
            <div className="space-y-3">
              {filteredSchemes.length > 0 ? (
                filteredSchemes.map((scheme) => (
                  <Card
                    key={scheme.id}
                    className="cursor-pointer hover:bg-accent/50 transition-colors"
                    onClick={() => setSelectedScheme(scheme)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-2">
                            <h3 className="font-semibold text-foreground text-sm truncate">
                              {scheme.name}
                            </h3>
                            <Badge variant="outline" className="text-xs whitespace-nowrap">
                              {scheme.category === 'central' ? 'Central' : scheme.category === 'state' ? 'State' : 'Private'}
                            </Badge>
                          </div>
                          <p className="text-xs text-muted-foreground line-clamp-2">
                            {scheme.description}
                          </p>
                          <div className="flex flex-wrap gap-2 mt-3 text-xs">
                            <div className="flex items-center gap-1 text-muted-foreground">
                              <MapPin className="w-3 h-3" />
                              {scheme.coverage}
                            </div>
                            <div className="flex items-center gap-1 text-muted-foreground">
                              <IndianRupee className="w-3 h-3" />
                              {scheme.coverage_amount}
                            </div>
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="flex-shrink-0"
                        >
                          View
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))
              ) : (
                <div className="text-center py-8">
                  <p className="text-sm text-muted-foreground">
                    No schemes found matching your search
                  </p>
                </div>
              )}
            </div>
          </div>
        ) : (
          /* Scheme Details View */
          <div className="space-y-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSelectedScheme(null)}
              className="mb-2"
            >
              ← Back
            </Button>

            <div>
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h2 className="text-xl font-bold text-foreground">{selectedScheme.name}</h2>
                  <Badge variant="outline" className="mt-2">
                    {selectedScheme.category === 'central' ? 'Central Government' : selectedScheme.category === 'state' ? 'State Government' : 'Private'}
                  </Badge>
                </div>
              </div>

              <p className="text-sm text-muted-foreground mb-4">
                {selectedScheme.description}
              </p>

              {/* Key Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                <Card className="bg-primary/5">
                  <CardContent className="p-3">
                    <p className="text-xs text-muted-foreground">Coverage Amount</p>
                    <p className="text-sm font-semibold text-foreground mt-1">
                      {selectedScheme.coverage_amount}
                    </p>
                  </CardContent>
                </Card>
                <Card className="bg-success/5">
                  <CardContent className="p-3">
                    <p className="text-xs text-muted-foreground">Beneficiaries</p>
                    <p className="text-sm font-semibold text-foreground mt-1">
                      {selectedScheme.beneficiaries}
                    </p>
                  </CardContent>
                </Card>
              </div>

              {/* Eligibility */}
              <div className="mb-4">
                <h3 className="font-semibold text-foreground text-sm mb-2">Eligibility</h3>
                <ul className="space-y-1">
                  {selectedScheme.eligibility.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs">
                      <CheckCircle className="w-4 h-4 text-success flex-shrink-0 mt-0.5" />
                      <span className="text-foreground">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Benefits */}
              <div className="mb-4">
                <h3 className="font-semibold text-foreground text-sm mb-2">Benefits</h3>
                <ul className="space-y-1">
                  {selectedScheme.benefits.map((benefit, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs">
                      <CheckCircle className="w-4 h-4 text-success flex-shrink-0 mt-0.5" />
                      <span className="text-foreground">{benefit}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Contact Info */}
              {(selectedScheme.helpline || selectedScheme.website) && (
                <div className="bg-accent/30 rounded-lg p-3 space-y-2">
                  <h3 className="font-semibold text-foreground text-sm">Contact</h3>
                  {selectedScheme.helpline && (
                    <div className="flex items-center gap-2 text-xs">
                      <span className="text-muted-foreground">Helpline:</span>
                      <span className="font-medium text-foreground">{selectedScheme.helpline}</span>
                    </div>
                  )}
                  {selectedScheme.website && (
                    <div className="flex items-center gap-2 text-xs">
                      <span className="text-muted-foreground">Website:</span>
                      <a
                        href={`https://${selectedScheme.website}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-primary hover:underline"
                      >
                        {selectedScheme.website}
                      </a>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default HealthcareSchemesModal;
