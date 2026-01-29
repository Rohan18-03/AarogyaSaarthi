import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Card, CardContent } from '@/components/ui/card';
import { User } from 'lucide-react';

interface GenderSelectionModalProps {
  open: boolean;
  onSelect: (gender: 'male' | 'female') => void;
}

const GenderSelectionModal: React.FC<GenderSelectionModalProps> = ({
  open,
  onSelect,
}) => {
  return (
    <Dialog open={open}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-center text-xl">
            Select Your Biological Profile
          </DialogTitle>
          <DialogDescription className="text-center">
            Choose your biological profile to display the appropriate 3D model
          </DialogDescription>
        </DialogHeader>
        
        <div className="grid grid-cols-2 gap-4 mt-6">
          <Card
            variant="interactive"
            className="cursor-pointer hover:border-primary transition-all"
            onClick={() => onSelect('male')}
          >
            <CardContent className="p-6 flex flex-col items-center gap-3">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
                <User className="w-8 h-8 text-primary" />
              </div>
              <span className="font-semibold text-foreground">Male</span>
            </CardContent>
          </Card>
          
          <Card
            variant="interactive"
            className="cursor-pointer hover:border-accent transition-all"
            onClick={() => onSelect('female')}
          >
            <CardContent className="p-6 flex flex-col items-center gap-3">
              <div className="w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center">
                <User className="w-8 h-8 text-accent" />
              </div>
              <span className="font-semibold text-foreground">Female</span>
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default GenderSelectionModal;
