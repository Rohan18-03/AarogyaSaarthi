import React, { useState, useEffect } from 'react';
import GenderSelectionModal from './GenderSelectionModal';
import BlockBodyDiagram from './BlockBodyDiagram';
import SymptomChatbot from './SymptomChatbot';

const Model3DPage: React.FC = () => {
  const [gender, setGender] = useState<'male' | 'female' | null>(null);
  const [showGenderModal, setShowGenderModal] = useState(false);
  const [selectedBodyPart, setSelectedBodyPart] = useState<{ id: string; name: string } | null>(null);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 1024);

  useEffect(() => {
    // Check if gender was already selected in this session
    const storedGender = sessionStorage.getItem('patient_gender');
    if (storedGender === 'male' || storedGender === 'female') {
      setGender(storedGender);
    } else {
      setShowGenderModal(true);
    }

    // Listen to window resize for responsive behavior
    const handleResize = () => {
      setIsMobile(window.innerWidth < 1024);
    };
    
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleGenderSelect = (selectedGender: 'male' | 'female') => {
    setGender(selectedGender);
    sessionStorage.setItem('patient_gender', selectedGender);
    setShowGenderModal(false);
  };

  const handleBodyPartClick = (partId: string, partName: string, featureId?: string) => {
    const displayName = featureId ? `${partName} - ${featureId}` : partName;
    setSelectedBodyPart({ id: partId, name: displayName });
  };

  const handleCloseChatbot = () => {
    setSelectedBodyPart(null);
  };

  if (!gender) {
    return (
      <div className="h-full flex items-center justify-center bg-background">
        <GenderSelectionModal open={showGenderModal} onSelect={handleGenderSelect} />
      </div>
    );
  }

  // Desktop layout: 60% model, 40% chatbot
  if (!isMobile) {
    return (
      <div className="h-full flex gap-0">
        <div className="w-[60%] bg-white border-r border-border/50 overflow-hidden">
          <BlockBodyDiagram gender={gender} onBodyPartSelect={handleBodyPartClick} />
        </div>
        
        <div className="w-[40%] bg-background overflow-hidden flex flex-col">
          {selectedBodyPart ? (
            <SymptomChatbot
              bodyPartId={selectedBodyPart.id}
              bodyPartName={selectedBodyPart.name}
              gender={gender}
              onClose={handleCloseChatbot}
            />
          ) : (
            <div className="h-full flex items-center justify-center text-muted-foreground">
              <div className="text-center px-6 py-12">
                <p className="text-sm">Select a body part on the 3D model to start</p>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Mobile layout: stacked
  return (
    <div className="h-full flex flex-col bg-background">
      <div className="flex-1 min-h-[50%] bg-white border-b border-border/50 overflow-hidden">
        <BlockBodyDiagram gender={gender} onBodyPartSelect={handleBodyPartClick} />
      </div>
      
      {selectedBodyPart && (
        <div className="flex-1 min-h-[50%] overflow-hidden flex flex-col bg-background">
          <SymptomChatbot
            bodyPartId={selectedBodyPart.id}
            bodyPartName={selectedBodyPart.name}
            gender={gender}
            onClose={handleCloseChatbot}
          />
        </div>
      )}
      
      {!selectedBodyPart && (
        <div className="flex-1 min-h-[50%] flex items-center justify-center text-muted-foreground">
          <p className="text-sm px-4 text-center">Select a body part on the 3D model to start symptom assessment</p>
        </div>
      )}
    </div>
  );
};

export default Model3DPage;
