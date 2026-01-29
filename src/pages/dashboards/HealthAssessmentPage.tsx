import React, { useState } from 'react';
import HumanModel3D from '@/components/patient/HumanModel3D';

const HealthAssessmentPage: React.FC = () => {
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);

  const handleBodyPartClick = (partId: string) => {
    setSelectedSymptoms(prev => 
      prev.includes(partId) 
        ? prev.filter(id => id !== partId)
        : [...prev, partId]
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">Health Assessment</h1>
        <p className="text-gray-300 mb-8">Click on body parts to assess your health concerns</p>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* 3D Model Section */}
          <div className="lg:col-span-2">
            <div className="bg-slate-800 rounded-lg overflow-hidden shadow-xl h-[600px] md:h-[700px]">
              <HumanModel3D />
            </div>
          </div>

          {/* Symptoms Panel */}
          <div className="lg:col-span-1">
            <div className="bg-slate-800 rounded-lg p-6 shadow-xl sticky top-8">
              <h2 className="text-xl font-bold text-white mb-4">Selected Areas</h2>
              
              {selectedSymptoms.length === 0 ? (
                <p className="text-gray-400 text-sm">Select body parts to begin assessment</p>
              ) : (
                <div className="space-y-2">
                  {selectedSymptoms.map((symptom, index) => (
                    <div 
                      key={index}
                      className="bg-blue-600/20 border border-blue-500 rounded px-3 py-2 text-blue-200 text-sm flex justify-between items-center"
                    >
                      <span>{symptom}</span>
                      <button
                        onClick={() => handleBodyPartClick(symptom)}
                        className="text-blue-400 hover:text-blue-300"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <button 
                disabled={selectedSymptoms.length === 0}
                className="w-full mt-6 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-semibold py-2 px-4 rounded-lg transition-colors"
              >
                Continue Assessment
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HealthAssessmentPage;
