import React, { useState, useCallback, useMemo } from 'react';
import { Button } from '@/components/ui/button';

interface BodyPartRegion {
  id: string;
  name: string;
  path: string;
  viewBox: 'front' | 'back' | 'both';
}

interface InteractiveBodyDiagramProps {
  gender: 'male' | 'female';
  onBodyPartClick: (partId: string, partName: string) => void;
}

// MALE BODY PARTS - Front View
const MALE_FRONT_PARTS: BodyPartRegion[] = [
  // Head
  { id: 'head', name: 'Head', path: 'M 48 10 Q 58 10 62 22 Q 62 35 50 40 Q 38 35 38 22 Q 42 10 48 10 Z', viewBox: 'front' },
  
  // Neck
  { id: 'neck', name: 'Neck', path: 'M 47 40 L 53 40 L 52 52 L 48 52 Z', viewBox: 'front' },
  
  // Shoulders and upper chest
  { id: 'shoulders', name: 'Shoulders', path: 'M 48 52 L 30 60 Q 26 62 26 68 L 30 68 Q 34 65 48 62 L 52 62 Q 66 65 70 68 L 74 68 Q 74 62 70 60 L 52 52 Z', viewBox: 'front' },
  
  // Chest with pectoral definition
  { id: 'chest', name: 'Chest', path: 'M 35 68 Q 32 80 33 95 Q 50 102 67 95 Q 68 80 65 68 Z', viewBox: 'front' },
  
  // Abdominal muscles
  { id: 'abdomen', name: 'Abdomen', path: 'M 38 95 Q 36 115 38 135 Q 50 140 62 135 Q 64 115 62 95 Z', viewBox: 'front' },
  
  // Left biceps
  { id: 'biceps_left', name: 'Left Biceps', path: 'M 26 68 Q 18 80 18 98 Q 21 102 26 100 Q 26 88 28 68 Z', viewBox: 'front' },
  
  // Right biceps
  { id: 'biceps_right', name: 'Right Biceps', path: 'M 74 68 Q 82 80 82 98 Q 79 102 74 100 Q 74 88 72 68 Z', viewBox: 'front' },
  
  // Left forearm
  { id: 'forearm_left', name: 'Left Forearm', path: 'M 18 98 Q 15 118 16 138 Q 20 142 25 139 Q 24 118 21 100 Z', viewBox: 'front' },
  
  // Right forearm
  { id: 'forearm_right', name: 'Right Forearm', path: 'M 82 98 Q 85 118 84 138 Q 80 142 75 139 Q 76 118 79 100 Z', viewBox: 'front' },
  
  // Left hand
  { id: 'hand_left', name: 'Left Hand', path: 'M 16 138 Q 14 148 16 155 Q 22 155 24 150 Q 22 143 19 138 Z', viewBox: 'front' },
  
  // Right hand
  { id: 'hand_right', name: 'Right Hand', path: 'M 84 138 Q 86 148 84 155 Q 78 155 76 150 Q 78 143 81 138 Z', viewBox: 'front' },
  
  // Hips (narrow for male)
  { id: 'hips', name: 'Hips', path: 'M 40 135 Q 38 142 40 155 Q 50 158 60 155 Q 62 142 60 135 Z', viewBox: 'front' },
  
  // Left quadriceps
  { id: 'quadriceps_left', name: 'Left Thigh', path: 'M 40 155 Q 38 185 39 210 Q 45 213 51 210 Q 50 185 48 155 Z', viewBox: 'front' },
  
  // Right quadriceps
  { id: 'quadriceps_right', name: 'Right Thigh', path: 'M 60 155 Q 62 185 61 210 Q 55 213 49 210 Q 50 185 52 155 Z', viewBox: 'front' },
  
  // Left shin
  { id: 'shin_left', name: 'Left Shin', path: 'M 39 210 Q 38 235 38 255 Q 44 258 50 255 Q 50 235 50 210 Z', viewBox: 'front' },
  
  // Right shin
  { id: 'shin_right', name: 'Right Shin', path: 'M 61 210 Q 62 235 62 255 Q 56 258 50 255 Q 50 235 50 210 Z', viewBox: 'front' },
  
  // Left foot
  { id: 'foot_left', name: 'Left Foot', path: 'M 38 255 Q 38 265 40 270 Q 48 270 50 265 Q 49 258 44 255 Z', viewBox: 'front' },
  
  // Right foot
  { id: 'foot_right', name: 'Right Foot', path: 'M 62 255 Q 62 265 60 270 Q 52 270 50 265 Q 51 258 56 255 Z', viewBox: 'front' },
];

// MALE BODY PARTS - Back View
const MALE_BACK_PARTS: BodyPartRegion[] = [
  // Head back
  { id: 'head_back', name: 'Head', path: 'M 48 10 Q 58 10 62 22 Q 62 35 50 40 Q 38 35 38 22 Q 42 10 48 10 Z', viewBox: 'back' },
  
  // Neck back
  { id: 'neck_back', name: 'Neck', path: 'M 47 40 L 53 40 L 52 52 L 48 52 Z', viewBox: 'back' },
  
  // Trapezius
  { id: 'trapezius', name: 'Trapezius', path: 'M 45 52 L 38 65 Q 36 70 38 80 L 50 78 L 62 80 Q 64 70 62 65 L 55 52 Z', viewBox: 'back' },
  
  // Shoulders back
  { id: 'shoulders_back', name: 'Shoulders', path: 'M 38 65 L 22 73 Q 18 76 18 85 L 24 83 Q 32 78 38 75 L 62 75 Q 68 78 76 83 L 82 85 Q 82 76 78 73 L 62 65 Z', viewBox: 'back' },
  
  // Back muscles
  { id: 'back', name: 'Back Muscles', path: 'M 42 80 Q 40 102 42 125 Q 50 130 58 125 Q 60 102 58 80 Z', viewBox: 'back' },
  
  // Lats
  { id: 'lats', name: 'Lats', path: 'M 38 85 Q 30 105 31 130 Q 36 133 42 130 Q 40 105 42 85 Z M 62 85 Q 70 105 69 130 Q 64 133 58 130 Q 60 105 58 85 Z', viewBox: 'back' },
  
  // Left triceps back
  { id: 'triceps_left', name: 'Left Triceps', path: 'M 18 83 Q 12 100 13 118 Q 17 122 22 119 Q 21 100 20 83 Z', viewBox: 'back' },
  
  // Right triceps back
  { id: 'triceps_right', name: 'Right Triceps', path: 'M 82 83 Q 88 100 87 118 Q 83 122 78 119 Q 79 100 80 83 Z', viewBox: 'back' },
  
  // Left forearm back
  { id: 'forearm_left_back', name: 'Left Forearm', path: 'M 13 118 Q 10 138 11 158 Q 16 162 21 159 Q 20 138 19 120 Z', viewBox: 'back' },
  
  // Right forearm back
  { id: 'forearm_right_back', name: 'Right Forearm', path: 'M 87 118 Q 90 138 89 158 Q 84 162 79 159 Q 80 138 81 120 Z', viewBox: 'back' },
  
  // Lower back
  { id: 'lower_back', name: 'Lower Back', path: 'M 44 125 Q 42 145 43 165 Q 50 168 57 165 Q 58 145 56 125 Z', viewBox: 'back' },
  
  // Glutes
  { id: 'glutes', name: 'Glutes', path: 'M 40 165 Q 38 180 39 192 Q 50 196 61 192 Q 62 180 60 165 Z', viewBox: 'back' },
  
  // Left hamstring
  { id: 'hamstring_left', name: 'Left Hamstring', path: 'M 39 192 Q 37 215 37 240 Q 43 243 50 240 Q 50 215 51 192 Z', viewBox: 'back' },
  
  // Right hamstring
  { id: 'hamstring_right', name: 'Right Hamstring', path: 'M 61 192 Q 63 215 63 240 Q 57 243 50 240 Q 50 215 49 192 Z', viewBox: 'back' },
  
  // Left calf
  { id: 'calf_left', name: 'Left Calf', path: 'M 37 240 Q 36 258 36 275 Q 42 278 48 275 Q 48 258 49 240 Z', viewBox: 'back' },
  
  // Right calf
  { id: 'calf_right', name: 'Right Calf', path: 'M 63 240 Q 64 258 64 275 Q 58 278 52 275 Q 52 258 51 240 Z', viewBox: 'back' },
];

// FEMALE BODY PARTS - Front View
const FEMALE_FRONT_PARTS: BodyPartRegion[] = [
  // Head
  { id: 'head', name: 'Head', path: 'M 48 10 Q 58 10 62 22 Q 62 35 50 40 Q 38 35 38 22 Q 42 10 48 10 Z', viewBox: 'front' },
  
  // Neck
  { id: 'neck', name: 'Neck', path: 'M 48.5 40 L 51.5 40 L 51 50 L 49 50 Z', viewBox: 'front' },
  
  // Shoulders (narrower for female)
  { id: 'shoulders', name: 'Shoulders', path: 'M 49 50 L 35 57 Q 32 59 32 65 L 35 65 Q 39 62 49 60 L 51 60 Q 61 62 65 65 L 68 65 Q 68 59 65 57 L 51 50 Z', viewBox: 'front' },
  
  // Chest with prominent bust for female
  { id: 'chest', name: 'Chest & Breasts', path: 'M 37 65 Q 34 80 35 100 Q 45 108 55 100 Q 56 80 63 65 Z', viewBox: 'front' },
  
  // Abdomen
  { id: 'abdomen', name: 'Abdomen', path: 'M 40 100 Q 38 120 40 140 Q 50 144 60 140 Q 62 120 60 100 Z', viewBox: 'front' },
  
  // Left biceps
  { id: 'biceps_left', name: 'Left Biceps', path: 'M 32 65 Q 25 80 25 100 Q 28 104 33 101 Q 33 88 35 65 Z', viewBox: 'front' },
  
  // Right biceps
  { id: 'biceps_right', name: 'Right Biceps', path: 'M 68 65 Q 75 80 75 100 Q 72 104 67 101 Q 67 88 65 65 Z', viewBox: 'front' },
  
  // Left forearm
  { id: 'forearm_left', name: 'Left Forearm', path: 'M 25 100 Q 23 120 24 140 Q 28 144 33 141 Q 32 120 27 101 Z', viewBox: 'front' },
  
  // Right forearm
  { id: 'forearm_right', name: 'Right Forearm', path: 'M 75 100 Q 77 120 76 140 Q 72 144 67 141 Q 68 120 73 101 Z', viewBox: 'front' },
  
  // Left hand
  { id: 'hand_left', name: 'Left Hand', path: 'M 24 140 Q 22 150 24 157 Q 30 157 32 152 Q 30 145 27 140 Z', viewBox: 'front' },
  
  // Right hand
  { id: 'hand_right', name: 'Right Hand', path: 'M 76 140 Q 78 150 76 157 Q 70 157 68 152 Q 70 145 73 140 Z', viewBox: 'front' },
  
  // Hips (wider for female)
  { id: 'hips', name: 'Hips', path: 'M 38 140 Q 35 148 36 160 Q 50 164 64 160 Q 65 148 62 140 Z', viewBox: 'front' },
  
  // Left outer thigh
  { id: 'thigh_left_outer', name: 'Left Outer Thigh', path: 'M 36 160 Q 33 185 33 215 Q 40 218 46 215 Q 46 185 44 160 Z', viewBox: 'front' },
  
  // Right outer thigh
  { id: 'thigh_right_outer', name: 'Right Outer Thigh', path: 'M 64 160 Q 67 185 67 215 Q 60 218 54 215 Q 54 185 56 160 Z', viewBox: 'front' },
  
  // Left inner thigh
  { id: 'thigh_left_inner', name: 'Left Inner Thigh', path: 'M 44 160 Q 42 185 42 215 Q 48 218 52 215 Q 52 185 48 160 Z', viewBox: 'front' },
  
  // Right inner thigh
  { id: 'thigh_right_inner', name: 'Right Inner Thigh', path: 'M 56 160 Q 58 185 58 215 Q 52 218 48 215 Q 48 185 52 160 Z', viewBox: 'front' },
  
  // Left shin
  { id: 'shin_left', name: 'Left Shin', path: 'M 38 215 Q 37 238 37 258 Q 43 261 49 258 Q 49 238 50 215 Z', viewBox: 'front' },
  
  // Right shin
  { id: 'shin_right', name: 'Right Shin', path: 'M 62 215 Q 63 238 63 258 Q 57 261 51 258 Q 51 238 50 215 Z', viewBox: 'front' },
  
  // Left foot
  { id: 'foot_left', name: 'Left Foot', path: 'M 37 258 Q 37 268 39 273 Q 47 273 49 268 Q 48 261 43 258 Z', viewBox: 'front' },
  
  // Right foot
  { id: 'foot_right', name: 'Right Foot', path: 'M 63 258 Q 63 268 61 273 Q 53 273 51 268 Q 52 261 57 258 Z', viewBox: 'front' },
];

// FEMALE BODY PARTS - Back View
const FEMALE_BACK_PARTS: BodyPartRegion[] = [
  // Head back
  { id: 'head_back', name: 'Head', path: 'M 48 10 Q 58 10 62 22 Q 62 35 50 40 Q 38 35 38 22 Q 42 10 48 10 Z', viewBox: 'back' },
  
  // Neck back
  { id: 'neck_back', name: 'Neck', path: 'M 48.5 40 L 51.5 40 L 51 50 L 49 50 Z', viewBox: 'back' },
  
  // Upper back
  { id: 'upper_back', name: 'Upper Back', path: 'M 42 50 L 36 65 Q 34 72 36 82 L 50 80 L 64 82 Q 66 72 64 65 L 58 50 Z', viewBox: 'back' },
  
  // Shoulders back
  { id: 'shoulders_back', name: 'Shoulders', path: 'M 36 65 L 24 73 Q 21 76 21 85 L 27 83 Q 35 78 36 72 L 64 72 Q 65 78 73 83 L 79 85 Q 79 76 76 73 L 64 65 Z', viewBox: 'back' },
  
  // Middle back
  { id: 'middle_back', name: 'Middle Back', path: 'M 44 82 Q 42 105 43 128 Q 50 132 57 128 Q 58 105 56 82 Z', viewBox: 'back' },
  
  // Left triceps back
  { id: 'triceps_left', name: 'Left Triceps', path: 'M 21 83 Q 15 100 16 118 Q 20 122 25 119 Q 24 100 23 83 Z', viewBox: 'back' },
  
  // Right triceps back
  { id: 'triceps_right', name: 'Right Triceps', path: 'M 79 83 Q 85 100 84 118 Q 80 122 75 119 Q 76 100 77 83 Z', viewBox: 'back' },
  
  // Lower back
  { id: 'lower_back', name: 'Lower Back', path: 'M 42 128 Q 40 150 41 168 Q 50 172 59 168 Q 60 150 58 128 Z', viewBox: 'back' },
  
  // Glutes (prominent)
  { id: 'glutes', name: 'Glutes', path: 'M 39 168 Q 37 183 38 195 Q 50 199 62 195 Q 63 183 61 168 Z', viewBox: 'back' },
  
  // Left thigh back
  { id: 'thigh_left_back', name: 'Left Thigh', path: 'M 38 195 Q 36 220 36 245 Q 43 248 50 245 Q 50 220 50 195 Z', viewBox: 'back' },
  
  // Right thigh back
  { id: 'thigh_right_back', name: 'Right Thigh', path: 'M 62 195 Q 64 220 64 245 Q 57 248 50 245 Q 50 220 50 195 Z', viewBox: 'back' },
  
  // Left calf
  { id: 'calf_left', name: 'Left Calf', path: 'M 36 245 Q 35 263 35 280 Q 41 283 47 280 Q 47 263 48 245 Z', viewBox: 'back' },
  
  // Right calf
  { id: 'calf_right', name: 'Right Calf', path: 'M 64 245 Q 65 263 65 280 Q 59 283 53 280 Q 53 263 52 245 Z', viewBox: 'back' },
];

const InteractiveBodyDiagram: React.FC<InteractiveBodyDiagramProps> = ({
  gender,
  onBodyPartClick,
}) => {
  const [hoveredPart, setHoveredPart] = useState<string | null>(null);
  const [selectedPart, setSelectedPart] = useState<string | null>(null);
  const [isBackView, setIsBackView] = useState(false);

  // Select body parts based on gender and view
  const bodyParts = useMemo(() => {
    if (gender === 'female') {
      return isBackView ? FEMALE_BACK_PARTS : FEMALE_FRONT_PARTS;
    }
    return isBackView ? MALE_BACK_PARTS : MALE_FRONT_PARTS;
  }, [gender, isBackView]);

  const handlePartClick = useCallback(
    (partId: string, partName: string) => {
      setSelectedPart(partId);
      onBodyPartClick(partId, partName);
    },
    [onBodyPartClick]
  );

  return (
    <div className="w-full h-full flex flex-col bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header with view toggle */}
      <div className="flex items-center justify-between p-4 bg-white border-b border-slate-200 shadow-sm">
        <div>
          <h2 className="text-lg font-semibold text-slate-800">
            {gender === 'male' ? '👨 Male Body' : '👩 Female Body'}
          </h2>
          <p className="text-xs text-slate-500 mt-1">Click on any body part to start assessment</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant={!isBackView ? 'default' : 'outline'}
            size="sm"
            onClick={() => setIsBackView(false)}
            className="text-xs"
          >
            Front
          </Button>
          <Button
            variant={isBackView ? 'default' : 'outline'}
            size="sm"
            onClick={() => setIsBackView(true)}
            className="text-xs"
          >
            Back
          </Button>
        </div>
      </div>

      {/* SVG Body Diagram */}
      <div className="flex-1 flex items-center justify-center p-4 overflow-hidden">
        <svg
          viewBox="0 0 100 285"
          className="w-full h-full max-w-xs"
          style={{
            filter: 'drop-shadow(0 10px 20px rgba(0,0,0,0.1))',
          }}
        >
          {/* Background circle for better visibility */}
          <defs>
            <filter id="shadow" x="-50%" y="-50%" width="200%" height="200%">
              <feDropShadow dx="0" dy="2" stdDeviation="3" floodOpacity="0.15" />
            </filter>
          </defs>

          {/* Male front body - Detailed anatomical representation */}
          {gender === 'male' && !isBackView && (
            <>
              {/* Head */}
              <ellipse cx="50" cy="22" rx="9" ry="11" fill="#d4a574" stroke="#a0826d" strokeWidth="0.5" />
              {/* Facial features */}
              <circle cx="47" cy="20" r="1.2" fill="#333" />
              <circle cx="53" cy="20" r="1.2" fill="#333" />
              <line x1="50" y1="23" x2="50" y2="26" stroke="#333" strokeWidth="0.4" />

              {/* Neck */}
              <rect x="48" y="33" width="4" height="10" fill="#d4a574" stroke="#a0826d" strokeWidth="0.5" />

              {/* Shoulders (broad for male) */}
              <path
                d="M 40 43 L 28 50 Q 26 52 26 58 L 30 56 Q 36 52 40 50 Z"
                fill="#d4a574"
                stroke="#a0826d"
                strokeWidth="0.5"
              />
              <path
                d="M 60 43 L 72 50 Q 74 52 74 58 L 70 56 Q 64 52 60 50 Z"
                fill="#d4a574"
                stroke="#a0826d"
                strokeWidth="0.5"
              />

              {/* Chest with pectoral definition */}
              <ellipse cx="50" cy="70" rx="13" ry="17" fill="#d4a574" stroke="#a0826d" strokeWidth="0.5" filter="url(#shadow)" />
              {/* Pec lines */}
              <path d="M 50 55 Q 48 65 50 75" stroke="#a0826d" strokeWidth="0.3" fill="none" opacity="0.5" />

              {/* Abdominal muscles */}
              <g opacity="0.4">
                <ellipse cx="48" cy="88" rx="1.5" ry="2" fill="#a0826d" />
                <ellipse cx="50" cy="88" rx="1.5" ry="2" fill="#a0826d" />
                <ellipse cx="52" cy="88" rx="1.5" ry="2" fill="#a0826d" />
                <line x1="46" y1="82" x2="54" y2="82" stroke="#a0826d" strokeWidth="0.2" />
                <line x1="46" y1="88" x2="54" y2="88" stroke="#a0826d" strokeWidth="0.2" />
                <line x1="46" y1="94" x2="54" y2="94" stroke="#a0826d" strokeWidth="0.2" />
              </g>

              {/* Left arm */}
              <ellipse cx="30" cy="62" rx="3.5" ry="22" fill="#d4a574" stroke="#a0826d" strokeWidth="0.5" />
              <ellipse cx="26" cy="92" rx="3" ry="18" fill="#d4a574" stroke="#a0826d" strokeWidth="0.5" />
              <ellipse cx="24" cy="114" rx="2" ry="6" fill="#d4a574" stroke="#a0826d" strokeWidth="0.5" />

              {/* Right arm */}
              <ellipse cx="70" cy="62" rx="3.5" ry="22" fill="#d4a574" stroke="#a0826d" strokeWidth="0.5" />
              <ellipse cx="74" cy="92" rx="3" ry="18" fill="#d4a574" stroke="#a0826d" strokeWidth="0.5" />
              <ellipse cx="76" cy="114" rx="2" ry="6" fill="#d4a574" stroke="#a0826d" strokeWidth="0.5" />

              {/* Hips (narrow for male) */}
              <ellipse cx="50" cy="105" rx="10" ry="7" fill="#d4a574" stroke="#a0826d" strokeWidth="0.5" />

              {/* Left leg */}
              <ellipse cx="42" cy="140" rx="4" ry="28" fill="#d4a574" stroke="#a0826d" strokeWidth="0.5" />
              <ellipse cx="42" cy="175" rx="3.5" ry="20" fill="#d4a574" stroke="#a0826d" strokeWidth="0.5" />
              <ellipse cx="42" cy="202" rx="3" ry="8" fill="#d4a574" stroke="#a0826d" strokeWidth="0.5" />

              {/* Right leg */}
              <ellipse cx="58" cy="140" rx="4" ry="28" fill="#d4a574" stroke="#a0826d" strokeWidth="0.5" />
              <ellipse cx="58" cy="175" rx="3.5" ry="20" fill="#d4a574" stroke="#a0826d" strokeWidth="0.5" />
              <ellipse cx="58" cy="202" rx="3" ry="8" fill="#d4a574" stroke="#a0826d" strokeWidth="0.5" />
            </>
          )}

          {/* Male back body */}
          {gender === 'male' && isBackView && (
            <>
              {/* Head back */}
              <ellipse cx="50" cy="22" rx="9" ry="11" fill="#d4a574" stroke="#a0826d" strokeWidth="0.5" />
              {/* Hair suggestion */}
              <path d="M 41 18 Q 50 15 59 18" stroke="#8b6f47" strokeWidth="1" fill="none" opacity="0.6" />

              {/* Neck back */}
              <rect x="48" y="33" width="4" height="10" fill="#d4a574" stroke="#a0826d" strokeWidth="0.5" />

              {/* Trapezius */}
              <path
                d="M 43 43 L 35 55 Q 33 60 35 70 L 50 68 L 65 70 Q 67 60 65 55 L 57 43 Z"
                fill="#d4a574"
                stroke="#a0826d"
                strokeWidth="0.5"
              />

              {/* Back muscles with definition */}
              <ellipse cx="50" cy="90" rx="12" ry="22" fill="#d4a574" stroke="#a0826d" strokeWidth="0.5" filter="url(#shadow)" />
              {/* Spinal line */}
              <path d="M 50 70 L 50 115" stroke="#a0826d" strokeWidth="0.3" opacity="0.4" />

              {/* Lats */}
              <path
                d="M 35 75 Q 28 95 29 115 Q 34 118 39 115 Q 37 95 39 75 Z"
                fill="none"
                stroke="#a0826d"
                strokeWidth="0.4"
                opacity="0.5"
              />
              <path
                d="M 65 75 Q 72 95 71 115 Q 66 118 61 115 Q 63 95 61 75 Z"
                fill="none"
                stroke="#a0826d"
                strokeWidth="0.4"
                opacity="0.5"
              />

              {/* Left arm back */}
              <ellipse cx="30" cy="62" rx="3.5" ry="22" fill="#d4a574" stroke="#a0826d" strokeWidth="0.5" />
              <ellipse cx="26" cy="92" rx="3" ry="18" fill="#d4a574" stroke="#a0826d" strokeWidth="0.5" />
              <ellipse cx="24" cy="114" rx="2" ry="6" fill="#d4a574" stroke="#a0826d" strokeWidth="0.5" />

              {/* Right arm back */}
              <ellipse cx="70" cy="62" rx="3.5" ry="22" fill="#d4a574" stroke="#a0826d" strokeWidth="0.5" />
              <ellipse cx="74" cy="92" rx="3" ry="18" fill="#d4a574" stroke="#a0826d" strokeWidth="0.5" />
              <ellipse cx="76" cy="114" rx="2" ry="6" fill="#d4a574" stroke="#a0826d" strokeWidth="0.5" />

              {/* Lower back */}
              <ellipse cx="50" cy="130" rx="8" ry="12" fill="#d4a574" stroke="#a0826d" strokeWidth="0.5" />

              {/* Glutes */}
              <ellipse cx="50" cy="150" rx="11" ry="10" fill="#d4a574" stroke="#a0826d" strokeWidth="0.5" />

              {/* Left leg back */}
              <ellipse cx="42" cy="175" rx="4" ry="25" fill="#d4a574" stroke="#a0826d" strokeWidth="0.5" />
              <ellipse cx="42" cy="207" rx="3.5" ry="20" fill="#d4a574" stroke="#a0826d" strokeWidth="0.5" />

              {/* Right leg back */}
              <ellipse cx="58" cy="175" rx="4" ry="25" fill="#d4a574" stroke="#a0826d" strokeWidth="0.5" />
              <ellipse cx="58" cy="207" rx="3.5" ry="20" fill="#d4a574" stroke="#a0826d" strokeWidth="0.5" />
            </>
          )}

          {/* Female front body */}
          {gender === 'female' && !isBackView && (
            <>
              {/* Head */}
              <ellipse cx="50" cy="22" rx="9" ry="11" fill="#d4a574" stroke="#a0826d" strokeWidth="0.5" />
              {/* Facial features */}
              <circle cx="47" cy="20" r="1.2" fill="#333" />
              <circle cx="53" cy="20" r="1.2" fill="#333" />
              <line x1="50" y1="23" x2="50" y2="26" stroke="#333" strokeWidth="0.4" />

              {/* Neck (thinner for female) */}
              <rect x="49" y="33" width="2.5" height="10" fill="#d4a574" stroke="#a0826d" strokeWidth="0.5" />

              {/* Shoulders (narrower for female) */}
              <path
                d="M 42 43 L 32 50 Q 30 52 30 58 L 34 56 Q 38 52 42 50 Z"
                fill="#d4a574"
                stroke="#a0826d"
                strokeWidth="0.5"
              />
              <path
                d="M 58 43 L 68 50 Q 70 52 70 58 L 66 56 Q 62 52 58 50 Z"
                fill="#d4a574"
                stroke="#a0826d"
                strokeWidth="0.5"
              />

              {/* Chest with prominent bust for female */}
              <ellipse cx="50" cy="72" rx="14.5" ry="19" fill="#d4a574" stroke="#a0826d" strokeWidth="0.5" filter="url(#shadow)" />
              {/* Breast contours */}
              <ellipse cx="44" cy="68" rx="4.5" ry="8" fill="none" stroke="#a0826d" strokeWidth="0.35" opacity="0.5" />
              <ellipse cx="56" cy="68" rx="4.5" ry="8" fill="none" stroke="#a0826d" strokeWidth="0.35" opacity="0.5" />

              {/* Waist curve definition */}
              <path
                d="M 38 88 Q 36 98 38 110 Q 50 113 62 110 Q 64 98 62 88"
                fill="none"
                stroke="#a0826d"
                strokeWidth="0.3"
                opacity="0.4"
              />

              {/* Abdomen */}
              <ellipse cx="50" cy="105" rx="11" ry="14" fill="#d4a574" stroke="#a0826d" strokeWidth="0.5" />

              {/* Left arm (thinner for female) */}
              <ellipse cx="32" cy="60" rx="3" ry="23" fill="#d4a574" stroke="#a0826d" strokeWidth="0.5" />
              <ellipse cx="28" cy="90" rx="2.5" ry="18" fill="#d4a574" stroke="#a0826d" strokeWidth="0.5" />
              <ellipse cx="26" cy="112" rx="1.8" ry="6" fill="#d4a574" stroke="#a0826d" strokeWidth="0.5" />

              {/* Right arm (thinner for female) */}
              <ellipse cx="68" cy="60" rx="3" ry="23" fill="#d4a574" stroke="#a0826d" strokeWidth="0.5" />
              <ellipse cx="72" cy="90" rx="2.5" ry="18" fill="#d4a574" stroke="#a0826d" strokeWidth="0.5" />
              <ellipse cx="74" cy="112" rx="1.8" ry="6" fill="#d4a574" stroke="#a0826d" strokeWidth="0.5" />

              {/* Hips (wider for female - hourglass shape) */}
              <ellipse cx="50" cy="122" rx="12.5" ry="9" fill="#d4a574" stroke="#a0826d" strokeWidth="0.5" />

              {/* Left thigh (wider for female) */}
              <ellipse cx="42" cy="150" rx="5.5" ry="30" fill="#d4a574" stroke="#a0826d" strokeWidth="0.5" />
              <ellipse cx="42" cy="185" rx="4" ry="22" fill="#d4a574" stroke="#a0826d" strokeWidth="0.5" />
              <ellipse cx="42" cy="212" rx="3" ry="8" fill="#d4a574" stroke="#a0826d" strokeWidth="0.5" />

              {/* Right thigh (wider for female) */}
              <ellipse cx="58" cy="150" rx="5.5" ry="30" fill="#d4a574" stroke="#a0826d" strokeWidth="0.5" />
              <ellipse cx="58" cy="185" rx="4" ry="22" fill="#d4a574" stroke="#a0826d" strokeWidth="0.5" />
              <ellipse cx="58" cy="212" rx="3" ry="8" fill="#d4a574" stroke="#a0826d" strokeWidth="0.5" />
            </>
          )}

          {/* Female back body */}
          {gender === 'female' && isBackView && (
            <>
              {/* Head back */}
              <ellipse cx="50" cy="22" rx="9" ry="11" fill="#d4a574" stroke="#a0826d" strokeWidth="0.5" />
              {/* Hair suggestion */}
              <path d="M 41 18 Q 50 15 59 18" stroke="#8b6f47" strokeWidth="1.2" fill="none" opacity="0.6" />

              {/* Neck back (thin for female) */}
              <rect x="49" y="33" width="2.5" height="10" fill="#d4a574" stroke="#a0826d" strokeWidth="0.5" />

              {/* Upper back (less prominent for female) */}
              <ellipse cx="50" cy="60" rx="11" ry="13" fill="#d4a574" stroke="#a0826d" strokeWidth="0.5" />

              {/* Mid back */}
              <ellipse cx="50" cy="90" rx="10.5" ry="20" fill="#d4a574" stroke="#a0826d" strokeWidth="0.5" filter="url(#shadow)" />

              {/* Spinal line */}
              <path d="M 50 60 L 50 125" stroke="#a0826d" strokeWidth="0.2" opacity="0.3" />

              {/* Left arm back (thin for female) */}
              <ellipse cx="32" cy="60" rx="3" ry="23" fill="#d4a574" stroke="#a0826d" strokeWidth="0.5" />
              <ellipse cx="28" cy="90" rx="2.5" ry="18" fill="#d4a574" stroke="#a0826d" strokeWidth="0.5" />
              <ellipse cx="26" cy="112" rx="1.8" ry="6" fill="#d4a574" stroke="#a0826d" strokeWidth="0.5" />

              {/* Right arm back (thin for female) */}
              <ellipse cx="68" cy="60" rx="3" ry="23" fill="#d4a574" stroke="#a0826d" strokeWidth="0.5" />
              <ellipse cx="72" cy="90" rx="2.5" ry="18" fill="#d4a574" stroke="#a0826d" strokeWidth="0.5" />
              <ellipse cx="74" cy="112" rx="1.8" ry="6" fill="#d4a574" stroke="#a0826d" strokeWidth="0.5" />

              {/* Lower back curve (hourglass for female) */}
              <ellipse cx="50" cy="140" rx="11" ry="15" fill="#d4a574" stroke="#a0826d" strokeWidth="0.5" />

              {/* Glutes (prominent for female) */}
              <ellipse cx="50" cy="158" rx="12" ry="11" fill="#d4a574" stroke="#a0826d" strokeWidth="0.5" />

              {/* Left thigh back (wider for female) */}
              <ellipse cx="42" cy="185" rx="5" ry="28" fill="#d4a574" stroke="#a0826d" strokeWidth="0.5" />
              <ellipse cx="42" cy="218" rx="3.5" ry="20" fill="#d4a574" stroke="#a0826d" strokeWidth="0.5" />

              {/* Right thigh back (wider for female) */}
              <ellipse cx="58" cy="185" rx="5" ry="28" fill="#d4a574" stroke="#a0826d" strokeWidth="0.5" />
              <ellipse cx="58" cy="218" rx="3.5" ry="20" fill="#d4a574" stroke="#a0826d" strokeWidth="0.5" />
            </>
          )}

          {/* Clickable body part regions - overlay */}
          {bodyParts.map((part) => (
            <path
              key={part.id}
              d={part.path}
              fill={
                selectedPart === part.id
                  ? '#dc2626'
                  : hoveredPart === part.id
                    ? '#f59e0b'
                    : 'transparent'
              }
              stroke={hoveredPart === part.id || selectedPart === part.id ? '#333' : 'transparent'}
              strokeWidth={hoveredPart === part.id || selectedPart === part.id ? '0.5' : '0'}
              opacity={hoveredPart === part.id || selectedPart === part.id ? 0.3 : 0}
              style={{ cursor: 'pointer' }}
              onMouseEnter={() => setHoveredPart(part.id)}
              onMouseLeave={() => setHoveredPart(null)}
              onClick={() => handlePartClick(part.id, part.name)}
            />
          ))}
        </svg>
      </div>

      {/* Hovered part info display */}
      {(hoveredPart || selectedPart) && (
        <div className="px-4 py-3 bg-gradient-to-r from-blue-50 to-indigo-50 border-t border-blue-200 shadow-md">
          <p className="text-sm font-semibold text-blue-900">
            📍{' '}
            {bodyParts.find((p) => p.id === (selectedPart || hoveredPart))?.name}
          </p>
          <p className="text-xs text-blue-600 mt-1">
            {selectedPart === (selectedPart || hoveredPart)
              ? 'Click below to start symptom assessment'
              : 'Click to select this body part'}
          </p>
        </div>
      )}
    </div>
  );
};

export default InteractiveBodyDiagram;
