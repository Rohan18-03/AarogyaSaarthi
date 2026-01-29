import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Card, CardContent } from '@/components/ui/card';
import { AlertTriangle } from 'lucide-react';

interface EmergencyData {
  name: string;
  age: number;
  gender: string;
  bloodGroup: string;
  allergies: string[];
  chronicConditions: string[];
  emergencyContact: string;
  criticalNotes?: string;
}

interface EmergencyQRModalProps {
  open: boolean;
  onClose: () => void;
  patientData: EmergencyData;
}

const EmergencyQRModal: React.FC<EmergencyQRModalProps> = ({
  open,
  onClose,
  patientData,
}) => {
  const qrData = JSON.stringify({
    type: 'EMERGENCY_HEALTH_DATA',
    version: '1.0',
    data: patientData,
  });

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-center flex items-center justify-center gap-2">
            <AlertTriangle className="w-5 h-5 text-warning" />
            Emergency Access QR
          </DialogTitle>
        </DialogHeader>
        
        <div className="flex flex-col items-center gap-4 py-4">
          {/* QR Code */}
          <div className="bg-white p-4 rounded-2xl shadow-lg">
            <QRCodeSVG
              value={qrData}
              size={200}
              level="H"
              includeMargin
              bgColor="#ffffff"
              fgColor="#000000"
            />
          </div>
          
          {/* Emergency Info Preview */}
          <Card className="w-full bg-destructive/5 border-destructive/20">
            <CardContent className="p-4 space-y-3">
              <h4 className="font-semibold text-sm text-foreground">
                Emergency Information
              </h4>
              
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div>
                  <span className="text-muted-foreground">Name:</span>
                  <p className="font-medium">{patientData.name}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Age:</span>
                  <p className="font-medium">{patientData.age} years</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Gender:</span>
                  <p className="font-medium">{patientData.gender}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Blood Group:</span>
                  <p className="font-medium text-destructive">{patientData.bloodGroup}</p>
                </div>
              </div>
              
              {patientData.allergies.length > 0 && (
                <div>
                  <span className="text-muted-foreground text-sm">Allergies:</span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {patientData.allergies.map((allergy, i) => (
                      <span
                        key={i}
                        className="px-2 py-0.5 bg-destructive/10 text-destructive text-xs rounded-full"
                      >
                        {allergy}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              
              {patientData.chronicConditions.length > 0 && (
                <div>
                  <span className="text-muted-foreground text-sm">Conditions:</span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {patientData.chronicConditions.map((condition, i) => (
                      <span
                        key={i}
                        className="px-2 py-0.5 bg-warning/10 text-warning text-xs rounded-full"
                      >
                        {condition}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              
              <div>
                <span className="text-muted-foreground text-sm">Emergency Contact:</span>
                <p className="font-medium text-primary">{patientData.emergencyContact}</p>
              </div>
              
              {patientData.criticalNotes && (
                <div className="bg-warning/10 p-2 rounded-lg">
                  <span className="text-muted-foreground text-xs">Critical Notes:</span>
                  <p className="text-sm font-medium">{patientData.criticalNotes}</p>
                </div>
              )}
            </CardContent>
          </Card>
          
          <p className="text-xs text-muted-foreground text-center max-w-sm">
            Scan this QR code to access emergency health information. 
            Only essential data is shared for emergency situations.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default EmergencyQRModal;
