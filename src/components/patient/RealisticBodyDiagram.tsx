import React, { useState, useCallback, useMemo } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface BodyPartRegion {
  id: string;
  name: string;
  path: string;
  viewBox: 'front' | 'back' | 'both';
  gender: 'male' | 'female' | 'both';
}

interface RealisticBodyDiagramProps {
  gender: 'male' | 'female';
  onBodyPartClick: (partId: string, partName: string) => void;
}

// Front view male body parts
const MALE_FRONT_PARTS: BodyPartRegion[] = [
  {
    id: 'head',
    name: 'Head',
    path: 'M 50 20 Q 65 20 70 35 Q 70 50 50 55 Q 30 50 30 35 Q 35 20 50 20 Z',
    viewBox: 'front',
    gender: 'both',
  },
  {
    id: 'neck',
    name: 'Neck',
    path: 'M 45 55 L 55 55 L 53 65 L 47 65 Z',
    viewBox: 'front',
    gender: 'both',
  },
  {
    id: 'chest',
    name: 'Chest',
    path: 'M 35 65 Q 30 75 32 90 Q 35 95 50 98 Q 65 95 68 90 Q 70 75 65 65 Z',
    viewBox: 'front',
    gender: 'both',
  },
  {
    id: 'abs',
    name: 'Abdomen',
    path: 'M 37 98 Q 35 110 37 125 Q 50 130 63 125 Q 65 110 63 98 Z',
    viewBox: 'front',
    gender: 'male',
  },
  {
    id: 'shoulders',
    name: 'Shoulders',
    path: 'M 35 65 L 20 70 Q 18 75 20 80 L 35 75 Z M 65 65 L 80 70 Q 82 75 80 80 L 65 75 Z',
    viewBox: 'front',
    gender: 'both',
  },
  {
    id: 'biceps_left',
    name: 'Left Biceps',
    path: 'M 20 75 Q 15 85 16 100 Q 19 105 24 103 Q 23 90 22 75 Z',
    viewBox: 'front',
    gender: 'male',
  },
  {
    id: 'biceps_right',
    name: 'Right Biceps',
    path: 'M 80 75 Q 85 85 84 100 Q 81 105 76 103 Q 77 90 78 75 Z',
    viewBox: 'front',
    gender: 'male',
  },
  {
    id: 'forearms_left',
    name: 'Left Forearm',
    path: 'M 16 100 Q 14 115 15 130 Q 18 133 22 130 Q 21 115 20 103 Z',
    viewBox: 'front',
    gender: 'both',
  },
  {
    id: 'forearms_right',
    name: 'Right Forearm',
    path: 'M 84 100 Q 86 115 85 130 Q 82 133 78 130 Q 79 115 80 103 Z',
    viewBox: 'front',
    gender: 'both',
  },
  {
    id: 'hands_left',
    name: 'Left Hand',
    path: 'M 15 130 Q 14 138 16 143 Q 20 143 22 140 Q 20 135 18 130 Z',
    viewBox: 'front',
    gender: 'both',
  },
  {
    id: 'hands_right',
    name: 'Right Hand',
    path: 'M 85 130 Q 86 138 84 143 Q 80 143 78 140 Q 80 135 82 130 Z',
    viewBox: 'front',
    gender: 'both',
  },
  {
    id: 'hips',
    name: 'Hips',
    path: 'M 37 125 Q 35 130 37 140 Q 50 143 63 140 Q 65 130 63 125 Z',
    viewBox: 'front',
    gender: 'both',
  },
  {
    id: 'groin',
    name: 'Groin',
    path: 'M 43 138 L 57 138 L 56 148 L 44 148 Z',
    viewBox: 'front',
    gender: 'male',
  },
  {
    id: 'quadriceps_left',
    name: 'Left Quad',
    path: 'M 37 148 Q 35 170 36 190 Q 41 193 47 190 Q 46 170 45 148 Z',
    viewBox: 'front',
    gender: 'both',
  },
  {
    id: 'quadriceps_right',
    name: 'Right Quad',
    path: 'M 63 148 Q 65 170 64 190 Q 59 193 53 190 Q 54 170 55 148 Z',
    viewBox: 'front',
    gender: 'both',
  },
  {
    id: 'shins_left',
    name: 'Left Shin',
    path: 'M 36 190 Q 35 210 35 230 Q 40 232 45 230 Q 45 210 46 190 Z',
    viewBox: 'front',
    gender: 'both',
  },
  {
    id: 'shins_right',
    name: 'Right Shin',
    path: 'M 64 190 Q 65 210 65 230 Q 60 232 55 230 Q 55 210 54 190 Z',
    viewBox: 'front',
    gender: 'both',
  },
  {
    id: 'feet_left',
    name: 'Left Foot',
    path: 'M 35 230 Q 35 238 37 242 Q 43 242 45 238 Q 44 233 40 230 Z',
    viewBox: 'front',
    gender: 'both',
  },
  {
    id: 'feet_right',
    name: 'Right Foot',
    path: 'M 65 230 Q 65 238 63 242 Q 57 242 55 238 Q 56 233 60 230 Z',
    viewBox: 'front',
    gender: 'both',
  },
];

// Back view male body parts
const MALE_BACK_PARTS: BodyPartRegion[] = [
  {
    id: 'head_back',
    name: 'Head',
    path: 'M 50 20 Q 65 20 70 35 Q 70 50 50 55 Q 30 50 30 35 Q 35 20 50 20 Z',
    viewBox: 'back',
    gender: 'both',
  },
  {
    id: 'neck_back',
    name: 'Neck',
    path: 'M 45 55 L 55 55 L 53 65 L 47 65 Z',
    viewBox: 'back',
    gender: 'both',
  },
  {
    id: 'traps',
    name: 'Trapezius',
    path: 'M 40 65 L 35 75 Q 33 80 35 85 L 50 83 L 65 85 Q 67 80 65 75 L 60 65 Z',
    viewBox: 'back',
    gender: 'both',
  },
  {
    id: 'back_muscles',
    name: 'Back Muscles',
    path: 'M 38 85 Q 36 105 38 125 Q 50 128 62 125 Q 64 105 62 85 Z',
    viewBox: 'back',
    gender: 'male',
  },
  {
    id: 'lats',
    name: 'Lats',
    path: 'M 35 90 Q 28 105 29 125 Q 33 128 38 125 Q 36 105 38 90 Z M 65 90 Q 72 105 71 125 Q 67 128 62 125 Q 64 105 62 90 Z',
    viewBox: 'back',
    gender: 'male',
  },
  {
    id: 'shoulders_back',
    name: 'Shoulders',
    path: 'M 35 75 L 20 80 Q 18 85 20 90 L 35 85 Z M 65 75 L 80 80 Q 82 85 80 90 L 65 85 Z',
    viewBox: 'back',
    gender: 'both',
  },
  {
    id: 'triceps_left',
    name: 'Left Triceps',
    path: 'M 20 85 Q 15 100 16 115 Q 19 118 24 115 Q 23 100 22 85 Z',
    viewBox: 'back',
    gender: 'male',
  },
  {
    id: 'triceps_right',
    name: 'Right Triceps',
    path: 'M 80 85 Q 85 100 84 115 Q 81 118 76 115 Q 77 100 78 85 Z',
    viewBox: 'back',
    gender: 'male',
  },
  {
    id: 'forearms_left_back',
    name: 'Left Forearm',
    path: 'M 16 115 Q 14 130 15 145 Q 18 148 22 145 Q 21 130 20 115 Z',
    viewBox: 'back',
    gender: 'both',
  },
  {
    id: 'forearms_right_back',
    name: 'Right Forearm',
    path: 'M 84 115 Q 86 130 85 145 Q 82 148 78 145 Q 79 130 80 115 Z',
    viewBox: 'back',
    gender: 'both',
  },
  {
    id: 'hands_left_back',
    name: 'Left Hand',
    path: 'M 15 145 Q 14 153 16 158 Q 20 158 22 155 Q 20 150 18 145 Z',
    viewBox: 'back',
    gender: 'both',
  },
  {
    id: 'hands_right_back',
    name: 'Right Hand',
    path: 'M 85 145 Q 86 153 84 158 Q 80 158 78 155 Q 80 150 82 145 Z',
    viewBox: 'back',
    gender: 'both',
  },
  {
    id: 'lower_back',
    name: 'Lower Back',
    path: 'M 42 125 Q 40 140 41 155 Q 50 158 59 155 Q 60 140 58 125 Z',
    viewBox: 'back',
    gender: 'both',
  },
  {
    id: 'glutes',
    name: 'Glutes',
    path: 'M 38 155 Q 36 170 37 180 Q 50 183 63 180 Q 64 170 62 155 Z',
    viewBox: 'back',
    gender: 'both',
  },
  {
    id: 'hamstring_left',
    name: 'Left Hamstring',
    path: 'M 37 180 Q 35 200 35 220 Q 40 223 46 220 Q 46 200 46 180 Z',
    viewBox: 'back',
    gender: 'both',
  },
  {
    id: 'hamstring_right',
    name: 'Right Hamstring',
    path: 'M 63 180 Q 65 200 65 220 Q 60 223 54 220 Q 54 200 54 180 Z',
    viewBox: 'back',
    gender: 'both',
  },
  {
    id: 'calves_left',
    name: 'Left Calf',
    path: 'M 35 220 Q 34 235 34 250 Q 39 252 44 250 Q 44 235 45 220 Z',
    viewBox: 'back',
    gender: 'both',
  },
  {
    id: 'calves_right',
    name: 'Right Calf',
    path: 'M 65 220 Q 66 235 66 250 Q 61 252 56 250 Q 56 235 55 220 Z',
    viewBox: 'back',
    gender: 'both',
  },
  {
    id: 'feet_left_back',
    name: 'Left Foot',
    path: 'M 34 250 Q 34 258 36 262 Q 42 262 44 258 Q 43 253 39 250 Z',
    viewBox: 'back',
    gender: 'both',
  },
  {
    id: 'feet_right_back',
    name: 'Right Foot',
    path: 'M 66 250 Q 66 258 64 262 Q 58 262 56 258 Q 57 253 61 250 Z',
    viewBox: 'back',
    gender: 'both',
  },
];

// Female front body parts (with emphasis on chest and curves)
const FEMALE_FRONT_PARTS: BodyPartRegion[] = [
  {
    id: 'head',
    name: 'Head',
    path: 'M 50 20 Q 65 20 70 35 Q 70 50 50 55 Q 30 50 30 35 Q 35 20 50 20 Z',
    viewBox: 'front',
    gender: 'both',
  },
  {
    id: 'neck',
    name: 'Neck',
    path: 'M 47 55 L 53 55 L 52 63 L 48 63 Z',
    viewBox: 'front',
    gender: 'both',
  },
  {
    id: 'chest',
    name: 'Chest & Breasts',
    path: 'M 35 63 Q 30 75 32 92 Q 35 100 42 103 Q 48 105 50 106 Q 52 105 58 103 Q 65 100 68 92 Q 70 75 65 63 Z',
    viewBox: 'front',
    gender: 'female',
  },
  {
    id: 'abdomen',
    name: 'Abdomen',
    path: 'M 38 103 Q 36 115 37 128 Q 50 132 63 128 Q 64 115 62 103 Z',
    viewBox: 'front',
    gender: 'female',
  },
  {
    id: 'shoulders',
    name: 'Shoulders',
    path: 'M 35 63 L 22 68 Q 20 72 22 78 L 35 73 Z M 65 63 L 78 68 Q 80 72 78 78 L 65 73 Z',
    viewBox: 'front',
    gender: 'both',
  },
  {
    id: 'biceps_left',
    name: 'Left Biceps',
    path: 'M 22 73 Q 18 83 19 98 Q 22 102 26 100 Q 25 88 24 73 Z',
    viewBox: 'front',
    gender: 'both',
  },
  {
    id: 'biceps_right',
    name: 'Right Biceps',
    path: 'M 78 73 Q 82 83 81 98 Q 78 102 74 100 Q 75 88 76 73 Z',
    viewBox: 'front',
    gender: 'both',
  },
  {
    id: 'forearms_left',
    name: 'Left Forearm',
    path: 'M 19 98 Q 17 113 18 128 Q 21 131 25 128 Q 24 113 22 100 Z',
    viewBox: 'front',
    gender: 'both',
  },
  {
    id: 'forearms_right',
    name: 'Right Forearm',
    path: 'M 81 98 Q 83 113 82 128 Q 79 131 75 128 Q 76 113 78 100 Z',
    viewBox: 'front',
    gender: 'both',
  },
  {
    id: 'hands_left',
    name: 'Left Hand',
    path: 'M 18 128 Q 17 136 19 141 Q 23 141 25 138 Q 23 133 20 128 Z',
    viewBox: 'front',
    gender: 'both',
  },
  {
    id: 'hands_right',
    name: 'Right Hand',
    path: 'M 82 128 Q 83 136 81 141 Q 77 141 75 138 Q 77 133 80 128 Z',
    viewBox: 'front',
    gender: 'both',
  },
  {
    id: 'hips',
    name: 'Hips',
    path: 'M 36 128 Q 33 133 34 143 Q 50 147 66 143 Q 67 133 64 128 Z',
    viewBox: 'front',
    gender: 'female',
  },
  {
    id: 'inner_thigh_left',
    name: 'Left Inner Thigh',
    path: 'M 44 143 Q 42 163 43 183 Q 48 186 52 183 Q 51 163 49 143 Z',
    viewBox: 'front',
    gender: 'female',
  },
  {
    id: 'inner_thigh_right',
    name: 'Right Inner Thigh',
    path: 'M 56 143 Q 58 163 57 183 Q 52 186 48 183 Q 49 163 51 143 Z',
    viewBox: 'front',
    gender: 'female',
  },
  {
    id: 'outer_thigh_left',
    name: 'Left Thigh',
    path: 'M 34 143 Q 32 163 32 183 Q 37 186 42 183 Q 42 163 44 143 Z',
    viewBox: 'front',
    gender: 'female',
  },
  {
    id: 'outer_thigh_right',
    name: 'Right Thigh',
    path: 'M 66 143 Q 68 163 68 183 Q 63 186 58 183 Q 58 163 56 143 Z',
    viewBox: 'front',
    gender: 'female',
  },
  {
    id: 'shins_left',
    name: 'Left Shin',
    path: 'M 37 183 Q 36 203 36 223 Q 41 225 45 223 Q 45 203 46 183 Z',
    viewBox: 'front',
    gender: 'both',
  },
  {
    id: 'shins_right',
    name: 'Right Shin',
    path: 'M 63 183 Q 64 203 64 223 Q 59 225 55 223 Q 55 203 54 183 Z',
    viewBox: 'front',
    gender: 'both',
  },
  {
    id: 'feet_left',
    name: 'Left Foot',
    path: 'M 36 223 Q 36 231 38 235 Q 44 235 45 231 Q 44 226 40 223 Z',
    viewBox: 'front',
    gender: 'both',
  },
  {
    id: 'feet_right',
    name: 'Right Foot',
    path: 'M 64 223 Q 64 231 62 235 Q 56 235 55 231 Q 56 226 60 223 Z',
    viewBox: 'front',
    gender: 'both',
  },
];

// Female back body parts
const FEMALE_BACK_PARTS: BodyPartRegion[] = [
  {
    id: 'head_back',
    name: 'Head',
    path: 'M 50 20 Q 65 20 70 35 Q 70 50 50 55 Q 30 50 30 35 Q 35 20 50 20 Z',
    viewBox: 'back',
    gender: 'both',
  },
  {
    id: 'neck_back',
    name: 'Neck',
    path: 'M 47 55 L 53 55 L 52 63 L 48 63 Z',
    viewBox: 'back',
    gender: 'both',
  },
  {
    id: 'upper_back',
    name: 'Upper Back',
    path: 'M 40 63 Q 36 75 37 90 Q 50 93 63 90 Q 64 75 60 63 Z',
    viewBox: 'back',
    gender: 'female',
  },
  {
    id: 'shoulders_back',
    name: 'Shoulders',
    path: 'M 35 65 L 22 70 Q 20 74 22 80 L 35 75 Z M 65 65 L 78 70 Q 80 74 78 80 L 65 75 Z',
    viewBox: 'back',
    gender: 'both',
  },
  {
    id: 'triceps_left',
    name: 'Left Triceps',
    path: 'M 22 75 Q 18 88 19 103 Q 22 106 26 103 Q 25 90 24 75 Z',
    viewBox: 'back',
    gender: 'both',
  },
  {
    id: 'triceps_right',
    name: 'Right Triceps',
    path: 'M 78 75 Q 82 88 81 103 Q 78 106 74 103 Q 75 90 76 75 Z',
    viewBox: 'back',
    gender: 'both',
  },
  {
    id: 'forearms_left_back',
    name: 'Left Forearm',
    path: 'M 19 103 Q 17 118 18 133 Q 21 136 25 133 Q 24 118 22 103 Z',
    viewBox: 'back',
    gender: 'both',
  },
  {
    id: 'forearms_right_back',
    name: 'Right Forearm',
    path: 'M 81 103 Q 83 118 82 133 Q 79 136 75 133 Q 76 118 78 103 Z',
    viewBox: 'back',
    gender: 'both',
  },
  {
    id: 'hands_left_back',
    name: 'Left Hand',
    path: 'M 18 133 Q 17 141 19 146 Q 23 146 25 143 Q 23 138 20 133 Z',
    viewBox: 'back',
    gender: 'both',
  },
  {
    id: 'hands_right_back',
    name: 'Right Hand',
    path: 'M 82 133 Q 83 141 81 146 Q 77 146 75 143 Q 77 138 80 133 Z',
    viewBox: 'back',
    gender: 'both',
  },
  {
    id: 'middle_back',
    name: 'Middle Back',
    path: 'M 42 90 Q 40 110 41 128 Q 50 131 59 128 Q 60 110 58 90 Z',
    viewBox: 'back',
    gender: 'both',
  },
  {
    id: 'lower_back',
    name: 'Lower Back',
    path: 'M 40 128 Q 38 143 38 155 Q 50 158 62 155 Q 62 143 60 128 Z',
    viewBox: 'back',
    gender: 'female',
  },
  {
    id: 'glutes',
    name: 'Glutes',
    path: 'M 37 155 Q 35 170 36 180 Q 50 183 64 180 Q 65 170 63 155 Z',
    viewBox: 'back',
    gender: 'female',
  },
  {
    id: 'back_thigh_left',
    name: 'Left Thigh',
    path: 'M 36 180 Q 34 200 34 220 Q 39 223 45 220 Q 45 200 46 180 Z',
    viewBox: 'back',
    gender: 'female',
  },
  {
    id: 'back_thigh_right',
    name: 'Right Thigh',
    path: 'M 64 180 Q 66 200 66 220 Q 61 223 55 220 Q 55 200 54 180 Z',
    viewBox: 'back',
    gender: 'female',
  },
  {
    id: 'calves_left',
    name: 'Left Calf',
    path: 'M 34 220 Q 33 235 33 250 Q 38 252 43 250 Q 43 235 44 220 Z',
    viewBox: 'back',
    gender: 'both',
  },
  {
    id: 'calves_right',
    name: 'Right Calf',
    path: 'M 66 220 Q 67 235 67 250 Q 62 252 57 250 Q 57 235 56 220 Z',
    viewBox: 'back',
    gender: 'both',
  },
  {
    id: 'feet_left_back',
    name: 'Left Foot',
    path: 'M 33 250 Q 33 258 35 262 Q 41 262 43 258 Q 42 253 38 250 Z',
    viewBox: 'back',
    gender: 'both',
  },
  {
    id: 'feet_right_back',
    name: 'Right Foot',
    path: 'M 67 250 Q 67 258 65 262 Q 59 262 57 258 Q 58 253 62 250 Z',
    viewBox: 'back',
    gender: 'both',
  },
];

const RealisticBodyDiagram: React.FC<RealisticBodyDiagramProps> = ({
  gender,
  onBodyPartClick,
}) => {
  const [hoveredPart, setHoveredPart] = useState<string | null>(null);
  const [selectedPart, setSelectedPart] = useState<string | null>(null);
  const [isBackView, setIsBackView] = useState(false);

  // Select appropriate body parts based on gender and view
  const bodyParts = useMemo(() => {
    if (gender === 'female') {
      return isBackView ? FEMALE_BACK_PARTS : FEMALE_FRONT_PARTS;
    }
    return isBackView ? MALE_BACK_PARTS : MALE_FRONT_PARTS;
  }, [gender, isBackView]);

  // Filter parts for current view
  const visibleParts = useMemo(
    () => bodyParts.filter((part) => part.viewBox === 'both' || part.viewBox === (isBackView ? 'back' : 'front')),
    [bodyParts, isBackView]
  );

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
      <div className="flex items-center justify-between p-4 bg-white border-b border-slate-200">
        <h2 className="text-lg font-semibold text-slate-800">
          {gender === 'male' ? '👨 Male Body' : '👩 Female Body'}
        </h2>
        <div className="flex gap-2">
          <Button
            variant={!isBackView ? 'default' : 'outline'}
            size="sm"
            onClick={() => setIsBackView(false)}
            className="text-xs"
          >
            Front View
          </Button>
          <Button
            variant={isBackView ? 'default' : 'outline'}
            size="sm"
            onClick={() => setIsBackView(true)}
            className="text-xs"
          >
            Back View
          </Button>
        </div>
      </div>

      {/* Body diagram area */}
      <div className="flex-1 flex items-center justify-center p-4 overflow-hidden">
        <svg
          viewBox="0 0 100 270"
          className="w-full h-full max-w-sm"
          style={{ maxHeight: 'calc(100vh - 250px)' }}
        >
          {/* Body outline and details - male */}
          {gender === 'male' && (
            <>
              {/* Head */}
              <ellipse cx="50" cy="28" rx="10" ry="13" fill="#d2a67f" stroke="#a0826d" strokeWidth="0.5" />

              {/* Face details */}
              <circle cx="47" cy="26" r="1.5" fill="#666" />
              <circle cx="53" cy="26" r="1.5" fill="#666" />
              <line x1="50" y1="28" x2="50" y2="31" stroke="#666" strokeWidth="0.5" />

              {/* Neck */}
              <rect x="48" y="40" width="4" height="8" fill="#d2a67f" stroke="#a0826d" strokeWidth="0.5" />

              {/* Shoulders and trapezius */}
              <path
                d="M 40 48 Q 35 50 32 55 L 32 58 Q 35 55 40 54 Z"
                fill="#d2a67f"
                stroke="#a0826d"
                strokeWidth="0.5"
              />
              <path
                d="M 60 48 Q 65 50 68 55 L 68 58 Q 65 55 60 54 Z"
                fill="#d2a67f"
                stroke="#a0826d"
                strokeWidth="0.5"
              />

              {/* Chest with muscle definition */}
              <ellipse cx="50" cy="70" rx="13" ry="18" fill="#d2a67f" stroke="#a0826d" strokeWidth="0.5" />
              {/* Pectoral definition */}
              <path d="M 50 55 Q 48 65 50 75" stroke="#a0826d" strokeWidth="0.4" fill="none" opacity="0.6" />

              {/* Abs */}
              <g opacity="0.6">
                <line x1="48" y1="75" x2="48" y2="95" stroke="#a0826d" strokeWidth="0.3" />
                <line x1="50" y1="75" x2="50" y2="95" stroke="#a0826d" strokeWidth="0.3" />
                <line x1="52" y1="75" x2="52" y2="95" stroke="#a0826d" strokeWidth="0.3" />
                <line x1="46" y1="80" x2="54" y2="80" stroke="#a0826d" strokeWidth="0.3" />
                <line x1="46" y1="85" x2="54" y2="85" stroke="#a0826d" strokeWidth="0.3" />
                <line x1="46" y1="90" x2="54" y2="90" stroke="#a0826d" strokeWidth="0.3" />
              </g>

              {/* Left arm */}
              <g>
                <ellipse cx="32" cy="62" rx="4" ry="22" fill="#d2a67f" stroke="#a0826d" strokeWidth="0.5" />
                {/* Bicep definition */}
                <path d="M 30 60 Q 28 70 30 80" stroke="#a0826d" strokeWidth="0.3" fill="none" opacity="0.5" />
                <ellipse cx="28" cy="92" rx="3.5" ry="18" fill="#d2a67f" stroke="#a0826d" strokeWidth="0.5" />
                <ellipse cx="26" cy="114" rx="2.5" ry="6" fill="#d2a67f" stroke="#a0826d" strokeWidth="0.5" />
              </g>

              {/* Right arm */}
              <g>
                <ellipse cx="68" cy="62" rx="4" ry="22" fill="#d2a67f" stroke="#a0826d" strokeWidth="0.5" />
                <path d="M 70 60 Q 72 70 70 80" stroke="#a0826d" strokeWidth="0.3" fill="none" opacity="0.5" />
                <ellipse cx="72" cy="92" rx="3.5" ry="18" fill="#d2a67f" stroke="#a0826d" strokeWidth="0.5" />
                <ellipse cx="74" cy="114" rx="2.5" ry="6" fill="#d2a67f" stroke="#a0826d" strokeWidth="0.5" />
              </g>

              {/* Hips narrower for male */}
              <ellipse cx="50" cy="102" rx="10" ry="8" fill="#d2a67f" stroke="#a0826d" strokeWidth="0.5" />

              {/* Left leg */}
              <g>
                <ellipse cx="42" cy="135" rx="4" ry="28" fill="#d2a67f" stroke="#a0826d" strokeWidth="0.5" />
                {/* Quad definition */}
                <path d="M 40 120 Q 39 140 40 160" stroke="#a0826d" strokeWidth="0.3" fill="none" opacity="0.5" />
                <ellipse cx="42" cy="175" rx="3.5" ry="20" fill="#d2a67f" stroke="#a0826d" strokeWidth="0.5" />
                <ellipse cx="42" cy="202" rx="3" ry="8" fill="#d2a67f" stroke="#a0826d" strokeWidth="0.5" />
              </g>

              {/* Right leg */}
              <g>
                <ellipse cx="58" cy="135" rx="4" ry="28" fill="#d2a67f" stroke="#a0826d" strokeWidth="0.5" />
                <path d="M 60 120 Q 61 140 60 160" stroke="#a0826d" strokeWidth="0.3" fill="none" opacity="0.5" />
                <ellipse cx="58" cy="175" rx="3.5" ry="20" fill="#d2a67f" stroke="#a0826d" strokeWidth="0.5" />
                <ellipse cx="58" cy="202" rx="3" ry="8" fill="#d2a67f" stroke="#a0826d" strokeWidth="0.5" />
              </g>
            </>
          )}

          {/* Body outline and details - female */}
          {gender === 'female' && (
            <>
              {/* Head */}
              <ellipse cx="50" cy="28" rx="10" ry="13" fill="#d2a67f" stroke="#a0826d" strokeWidth="0.5" />

              {/* Face details */}
              <circle cx="47" cy="26" r="1.5" fill="#666" />
              <circle cx="53" cy="26" r="1.5" fill="#666" />
              <line x1="50" y1="28" x2="50" y2="31" stroke="#666" strokeWidth="0.5" />

              {/* Neck */}
              <rect x="48.5" y="40" width="3" height="7" fill="#d2a67f" stroke="#a0826d" strokeWidth="0.5" />

              {/* Shoulders narrower for female */}
              <path
                d="M 42 47 Q 37 49 34 54 L 34 57 Q 37 54 42 53 Z"
                fill="#d2a67f"
                stroke="#a0826d"
                strokeWidth="0.5"
              />
              <path
                d="M 58 47 Q 63 49 66 54 L 66 57 Q 63 54 58 53 Z"
                fill="#d2a67f"
                stroke="#a0826d"
                strokeWidth="0.5"
              />

              {/* Chest and bust - prominent for female */}
              <ellipse cx="50" cy="68" rx="14.5" ry="20" fill="#d2a67f" stroke="#a0826d" strokeWidth="0.5" />
              {/* Breast definition */}
              <ellipse cx="45" cy="65" rx="4" ry="8" fill="none" stroke="#a0826d" strokeWidth="0.4" opacity="0.5" />
              <ellipse cx="55" cy="65" rx="4" ry="8" fill="none" stroke="#a0826d" strokeWidth="0.4" opacity="0.5" />

              {/* Waist curve */}
              <path
                d="M 40 85 Q 38 95 40 105 Q 50 108 60 105 Q 62 95 60 85"
                fill="none"
                stroke="#a0826d"
                strokeWidth="0.4"
                opacity="0.6"
              />

              {/* Abdomen */}
              <ellipse cx="50" cy="100" rx="12" ry="15" fill="#d2a67f" stroke="#a0826d" strokeWidth="0.5" />

              {/* Left arm */}
              <g>
                <ellipse cx="34" cy="60" rx="3.5" ry="23" fill="#d2a67f" stroke="#a0826d" strokeWidth="0.5" />
                <ellipse cx="30" cy="92" rx="3" ry="18" fill="#d2a67f" stroke="#a0826d" strokeWidth="0.5" />
                <ellipse cx="28" cy="114" rx="2" ry="6" fill="#d2a67f" stroke="#a0826d" strokeWidth="0.5" />
              </g>

              {/* Right arm */}
              <g>
                <ellipse cx="66" cy="60" rx="3.5" ry="23" fill="#d2a67f" stroke="#a0826d" strokeWidth="0.5" />
                <ellipse cx="70" cy="92" rx="3" ry="18" fill="#d2a67f" stroke="#a0826d" strokeWidth="0.5" />
                <ellipse cx="72" cy="114" rx="2" ry="6" fill="#d2a67f" stroke="#a0826d" strokeWidth="0.5" />
              </g>

              {/* Hips wider for female */}
              <ellipse cx="50" cy="118" rx="12.5" ry="9" fill="#d2a67f" stroke="#a0826d" strokeWidth="0.5" />

              {/* Left leg - wider thighs */}
              <g>
                <ellipse cx="43" cy="145" rx="5" ry="30" fill="#d2a67f" stroke="#a0826d" strokeWidth="0.5" />
                <ellipse cx="42" cy="180" rx="4" ry="22" fill="#d2a67f" stroke="#a0826d" strokeWidth="0.5" />
                <ellipse cx="42" cy="206" rx="3" ry="8" fill="#d2a67f" stroke="#a0826d" strokeWidth="0.5" />
              </g>

              {/* Right leg - wider thighs */}
              <g>
                <ellipse cx="57" cy="145" rx="5" ry="30" fill="#d2a67f" stroke="#a0826d" strokeWidth="0.5" />
                <ellipse cx="58" cy="180" rx="4" ry="22" fill="#d2a67f" stroke="#a0826d" strokeWidth="0.5" />
                <ellipse cx="58" cy="206" rx="3" ry="8" fill="#d2a67f" stroke="#a0826d" strokeWidth="0.5" />
              </g>
            </>
          )}
        </svg>
      </div>

      {/* Body parts legend/info */}
      {hoveredPart && (
        <div className="px-4 py-2 bg-blue-50 border-t border-blue-200 text-center">
          <p className="text-sm font-medium text-blue-900">
            {visibleParts.find((p) => p.id === hoveredPart)?.name}
          </p>
        </div>
      )}
    </div>
  );
};

export default RealisticBodyDiagram;
