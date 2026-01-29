import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { ChevronLeft, X } from 'lucide-react';

type ViewBox = 'front' | 'back' | 'both';

interface BodyPartFeature {
  id: string;
  name: string;
  color: string;
}

interface BodyPart {
  id: string;
  name: string;
  label: string;
  color: string;
  position: { x: number; y: number };
  size: { width: number; height: number };
  features: BodyPartFeature[];
  viewBox: ViewBox;
}

interface BlockBodyDiagramProps {
  gender: 'male' | 'female';
  onBodyPartSelect: (bodyPartId: string, bodyPartName: string, feature?: string) => void;
}

// Define body parts with their features and positions
const MALE_FRONT_PARTS: BodyPart[] = [
  {
    id: 'head',
    name: 'Head',
    label: 'HEAD',
    color: '#FF69B4',
    position: { x: 50, y: 10 },
    size: { width: 20, height: 12 },
    features: [
      { id: 'hair', name: 'Hair' , color: '#8B4513' },
      { id: 'forehead', name: 'Forehead', color: '#FFB6C1' },
      { id: 'eyes', name: 'Eyes', color: '#4169E1' },
      { id: 'nose', name: 'Nose', color: '#FFA07A' },
      { id: 'mouth', name: 'Mouth', color: '#FF6347' },
      { id: 'ears', name: 'Ears', color: '#FFB6C1' },
      { id: 'chin', name: 'Chin', color: '#FFC0CB' },
      { id: 'brain', name: 'Brain', color: '#DDA0DD' },
    ],
    viewBox: 'both',
  },
  {
    id: 'neck',
    name: 'Neck',
    label: 'NECK',
    color: '#FFC0CB',
    // moved down to sit directly under head (touching, not overlapping)
    position: { x: 50, y: 19 },
    size: { width: 10, height: 6 },
    features: [
      { id: 'throat', name: 'Throat', color: '#FFB6C1' },
      { id: 'thyroid', name: 'Thyroid', color: '#FF69B4' },
      { id: 'vocal_cords', name: 'Vocal Cords', color: '#FF1493' },
    ],
    viewBox: 'both',
  },
  {
    id: 'left_shoulder',
    name: 'Left Shoulder',
    label: 'L.SHOULDER',
    color: '#FFA500',
    position: { x: 34, y: 23 },
    size: { width: 12, height: 8 },
    features: [
      { id: 'shoulder_joint', name: 'Shoulder Joint', color: '#FF8C00' },
    ],
    viewBox: 'front',
  },
  {
    id: 'right_shoulder',
    name: 'Right Shoulder',
    label: 'R.SHOULDER',
    color: '#FFA500',
    position: { x: 66, y: 23 },
    size: { width: 12, height: 8 },
    features: [
      { id: 'shoulder_joint', name: 'Shoulder Joint', color: '#FF8C00' },
    ],
    viewBox: 'front',
  },
  {
    id: 'chest',
    name: 'Chest',
    label: 'CHEST',
    color: '#4169E1',
    // moved up slightly to connect with neck
    position: { x: 50, y: 30 },
    size: { width: 20, height: 16 },
    features: [
      { id: 'lungs', name: 'Lungs', color: '#1E90FF' },
      { id: 'heart', name: 'Heart', color: '#FF69B4' },
    ],
    viewBox: 'front',
  },
  {
    id: 'abdomen',
    name: 'Stomach',
    label: 'STOMACH',
    color: '#6A5ACD',
    // moved up to sit just below chest
    position: { x: 50, y: 46 },
    size: { width: 20, height: 16 },
    features: [
      { id: 'stomach', name: 'Stomach', color: '#9370DB' },
      { id: 'liver', name: 'Liver', color: '#8A2BE2' },
    ],
    viewBox: 'front',
  },
  {
    id: 'left_hand',
    name: 'Left Hand',
    label: 'L.HAND',
    color: '#90EE90',
    // moved down to attach to shoulder without overlapping
    position: { x: 34, y: 36 },
    size: { width: 12, height: 18 },
    features: [
      { id: 'wrist', name: 'Wrist', color: '#00FA9A' },
      { id: 'palm', name: 'Palm', color: '#7CFC00' },
      { id: 'thumb', name: 'Thumb', color: '#32CD32' },
      { id: 'index_finger', name: 'Index Finger', color: '#2E8B57' },
      { id: 'middle_finger', name: 'Middle Finger', color: '#3CB371' },
      { id: 'ring_finger', name: 'Ring Finger', color: '#66CDAA' },
      { id: 'pinky', name: 'Pinky', color: '#20B2AA' },
      { id: 'knuckles', name: 'Knuckles', color: '#9ACD32' },
    ],
    viewBox: 'front',
  },
  {
    id: 'right_hand',
    name: 'Right Hand',
    label: 'R.HAND',
    color: '#90EE90',
    // moved down to attach to shoulder without overlapping
    position: { x: 66, y: 36 },
    size: { width: 12, height: 18 },
    features: [
      { id: 'wrist', name: 'Wrist', color: '#00FA9A' },
      { id: 'palm', name: 'Palm', color: '#7CFC00' },
      { id: 'thumb', name: 'Thumb', color: '#32CD32' },
      { id: 'index_finger', name: 'Index Finger', color: '#2E8B57' },
      { id: 'middle_finger', name: 'Middle Finger', color: '#3CB371' },
      { id: 'ring_finger', name: 'Ring Finger', color: '#66CDAA' },
      { id: 'pinky', name: 'Pinky', color: '#20B2AA' },
      { id: 'knuckles', name: 'Knuckles', color: '#9ACD32' },
    ],
    viewBox: 'front',
  },
  {
    id: 'pelvis',
    name: 'Pelvis',
    label: 'PELVIS',
    color: '#FFB6C1',
    // pulled pelvis up to reduce gap to abdomen
    position: { x: 50, y: 56 },
    size: { width: 24, height: 10 },
    features: [
      { id: 'hip_bone', name: 'Hip Bone', color: '#FF69B4' },
    ],
    viewBox: 'front',
  },
  {
    id: 'left_leg',
    name: 'Left Leg',
    label: 'L.LEG',
    color: '#FFB6C1',
    position: { x: 32, y: 76 },
    size: { width: 12, height: 40 },
    features: [
      { id: 'hip', name: 'Hip', color: '#FF69B4' },
      { id: 'thigh', name: 'Thigh', color: '#FFB6C1' },
      { id: 'quadriceps', name: 'Quadriceps', color: '#FF69B4' },
      { id: 'knee', name: 'Knee', color: '#FFB6C1' },
      { id: 'shin', name: 'Shin', color: '#FF69B4' },
      { id: 'calf', name: 'Calf', color: '#FFB6C1' },
      { id: 'ankle', name: 'Ankle', color: '#FF69B4' },
      { id: 'foot', name: 'Foot', color: '#FFB6C1' },
    ],
    viewBox: 'front',
  },
  {
    id: 'right_leg',
    name: 'Right Leg',
    label: 'R.LEG',
    color: '#FFB6C1',
    position: { x: 68, y: 76 },
    size: { width: 12, height: 40 },
    features: [
      { id: 'hip', name: 'Hip', color: '#FF69B4' },
      { id: 'thigh', name: 'Thigh', color: '#FFB6C1' },
      { id: 'quadriceps', name: 'Quadriceps', color: '#FF69B4' },
      { id: 'knee', name: 'Knee', color: '#FFB6C1' },
      { id: 'shin', name: 'Shin', color: '#FF69B4' },
      { id: 'calf', name: 'Calf', color: '#FFB6C1' },
      { id: 'ankle', name: 'Ankle', color: '#FF69B4' },
      { id: 'foot', name: 'Foot', color: '#FFB6C1' },
    ],
    viewBox: 'front',
  },
];

// Female front parts (different proportions)
const FEMALE_FRONT_PARTS: BodyPart[] = [
  {
    id: 'head',
    name: 'Head',
    label: 'HEAD',
    color: '#FF69B4',
    position: { x: 50, y: 10 },
    size: { width: 18, height: 12 },
    features: [
      { id: 'hair', name: 'Hair', color: '#8B4513' },
      { id: 'forehead', name: 'Forehead', color: '#FFB6C1' },
      { id: 'eyes', name: 'Eyes', color: '#4169E1' },
      { id: 'nose', name: 'Nose', color: '#FFA07A' },
      { id: 'mouth', name: 'Mouth', color: '#FF6347' },
      { id: 'ears', name: 'Ears', color: '#FFB6C1' },
      { id: 'chin', name: 'Chin', color: '#FFC0CB' },
      { id: 'brain', name: 'Brain', color: '#DDA0DD' },
    ],
    viewBox: 'both',
  },
  {
    id: 'neck',
    name: 'Neck',
    label: 'NECK',
    color: '#FFC0CB',
    // moved down to sit directly under head (touching, not overlapping)
    position: { x: 50, y: 19 },
    size: { width: 10, height: 6 },
    features: [
      { id: 'throat', name: 'Throat', color: '#FFB6C1' },
      { id: 'thyroid', name: 'Thyroid', color: '#FF69B4' },
      { id: 'vocal_cords', name: 'Vocal Cords', color: '#FF1493' },
    ],
    viewBox: 'both',
  },
  {
    id: 'left_shoulder',
    name: 'Left Shoulder',
    label: 'L.SHOULDER',
    color: '#FFA500',
    position: { x: 33, y: 23 },
    size: { width: 15, height: 8 },
    features: [
      { id: 'shoulder_joint', name: 'Shoulder Joint', color: '#FF8C00' },
      { id: 'rotator_cuff', name: 'Rotator Cuff', color: '#FFA500' },
    ],
    viewBox: 'front',
  },
  {
    id: 'right_shoulder',
    name: 'Right Shoulder',
    label: 'R.SHOULDER',
    color: '#FFA500',
    position: { x: 67, y: 23 },
    size: { width: 15, height: 8 },
    features: [
      { id: 'shoulder_joint', name: 'Shoulder Joint', color: '#FF8C00' },
      { id: 'rotator_cuff', name: 'Rotator Cuff', color: '#FFA500' },
    ],
    viewBox: 'front',
  },
  {
    id: 'chest',
    name: 'Chest & Breasts',
    label: 'CHEST',
    color: '#FF6B9D',
    // moved up slightly to connect with neck
    position: { x: 50, y: 30 },
    size: { width: 20, height: 16 },
    features: [
      { id: 'breasts', name: 'Breasts', color: '#FF69B4' },
      { id: 'lungs', name: 'Lungs', color: '#FF8FA3' },
      { id: 'heart', name: 'Heart', color: '#FF1493' },
      { id: 'ribs', name: 'Ribs', color: '#FF6B9D' },
      { id: 'pectoral_muscles', name: 'Pectoral Muscles', color: '#FF8FA3' },
    ],
    viewBox: 'front',
  },
  {
    id: 'abdomen',
    name: 'Stomach',
    label: 'STOMACH',
    color: '#6A5ACD',
    // moved up to sit just below chest
    position: { x: 50, y: 46 },
    size: { width: 20, height: 16 },
    features: [
      { id: 'stomach', name: 'Stomach', color: '#9370DB' },
      { id: 'liver', name: 'Liver', color: '#8A2BE2' },
    ],
    viewBox: 'front',
  },
  {
    id: 'left_hand',
    name: 'Left Hand',
    label: 'L.HAND',
    color: '#90EE90',
    // moved down to attach to shoulder without overlapping
    position: { x: 33, y: 36 },
    size: { width: 12, height: 18 },
    features: [
      { id: 'wrist', name: 'Wrist', color: '#00FA9A' },
      { id: 'palm', name: 'Palm', color: '#7CFC00' },
      { id: 'thumb', name: 'Thumb', color: '#32CD32' },
      { id: 'index_finger', name: 'Index Finger', color: '#2E8B57' },
      { id: 'middle_finger', name: 'Middle Finger', color: '#3CB371' },
      { id: 'ring_finger', name: 'Ring Finger', color: '#66CDAA' },
      { id: 'pinky', name: 'Pinky', color: '#20B2AA' },
      { id: 'knuckles', name: 'Knuckles', color: '#9ACD32' },
    ],
    viewBox: 'front',
  },
  {
    id: 'right_hand',
    name: 'Right Hand',
    label: 'R.HAND',
    color: '#90EE90',
    // moved down to attach to shoulder without overlapping
    position: { x: 67, y: 36 },
    size: { width: 12, height: 18 },
    features: [
      { id: 'wrist', name: 'Wrist', color: '#00FA9A' },
      { id: 'palm', name: 'Palm', color: '#7CFC00' },
      { id: 'thumb', name: 'Thumb', color: '#32CD32' },
      { id: 'index_finger', name: 'Index Finger', color: '#2E8B57' },
      { id: 'middle_finger', name: 'Middle Finger', color: '#3CB371' },
      { id: 'ring_finger', name: 'Ring Finger', color: '#66CDAA' },
      { id: 'pinky', name: 'Pinky', color: '#20B2AA' },
      { id: 'knuckles', name: 'Knuckles', color: '#9ACD32' },
    ],
    viewBox: 'front',
  },
  {
    id: 'pelvis',
    name: 'Pelvis',
    label: 'PELVIS',
    color: '#FFB6C1',
    // pulled pelvis up to reduce gap to abdomen
    position: { x: 50, y: 56 },
    size: { width: 26, height: 10 },
    features: [
      { id: 'hip_bone', name: 'Hip Bone', color: '#FF69B4' },
    ],
    viewBox: 'front',
  },
  {
    id: 'left_leg',
    name: 'Left Leg',
    label: 'L.LEG',
    color: '#FFB6C1',
    position: { x: 32, y: 76 },
    size: { width: 12, height: 40 },
    features: [
      { id: 'hip', name: 'Hip', color: '#FF69B4' },
      { id: 'thigh', name: 'Thigh', color: '#FFB6C1' },
      { id: 'quadriceps', name: 'Quadriceps', color: '#FF69B4' },
      { id: 'knee', name: 'Knee', color: '#FFB6C1' },
      { id: 'shin', name: 'Shin', color: '#FF69B4' },
      { id: 'calf', name: 'Calf', color: '#FFB6C1' },
      { id: 'ankle', name: 'Ankle', color: '#FF69B4' },
      { id: 'foot', name: 'Foot', color: '#FFB6C1' },
    ],
    viewBox: 'front',
  },
  {
    id: 'right_leg',
    name: 'Right Leg',
    label: 'R.LEG',
    color: '#FFB6C1',
    position: { x: 68, y: 76 },
    size: { width: 12, height: 40 },
    features: [
      { id: 'hip', name: 'Hip', color: '#FF69B4' },
      { id: 'thigh', name: 'Thigh', color: '#FFB6C1' },
      { id: 'quadriceps', name: 'Quadriceps', color: '#FF69B4' },
      { id: 'knee', name: 'Knee', color: '#FFB6C1' },
      { id: 'shin', name: 'Shin', color: '#FF69B4' },
      { id: 'calf', name: 'Calf', color: '#FFB6C1' },
      { id: 'ankle', name: 'Ankle', color: '#FF69B4' },
      { id: 'foot', name: 'Foot', color: '#FFB6C1' },
    ],
    viewBox: 'front',
  },
];

// Back view parts
const MALE_BACK_PARTS: BodyPart[] = [
  {
    id: 'head_back',
    name: 'Head',
    label: 'HEAD',
    color: '#FF69B4',
    position: { x: 50, y: 10 },
    size: { width: 20, height: 12 },
    features: [
      { id: 'hair', name: 'Hair', color: '#8B4513' },
      { id: 'back_scalp', name: 'Back Scalp', color: '#FFB6C1' },
    ],
    viewBox: 'both',
  },
  {
    id: 'neck_back',
    name: 'Neck',
    label: 'NECK',
    color: '#FFC0CB',
    // moved down to join head_back without overlap
    position: { x: 50, y: 19 },
    size: { width: 10, height: 6 },
    features: [
      { id: 'neck_muscles', name: 'Neck Muscles', color: '#FF69B4' },
      { id: 'spinal_cord', name: 'Spinal Cord', color: '#FFB6C1' },
    ],
    viewBox: 'both',
  },
  {
    id: 'upper_back',
    name: 'Upper Back',
    label: 'U.BACK',
    color: '#FFA500',
    // moved down to avoid overlap with neck_back
    position: { x: 50, y: 31 },
     size: { width: 20, height: 16 },
    features: [
      { id: 'trapezius', name: 'Trapezius', color: '#FF8C00' },
      { id: 'shoulder_blades', name: 'Shoulder Blades', color: '#FFA500' },
    ],
    viewBox: 'back',
  },
  {
    id: 'mid_back',
    name: 'Mid Back',
    label: 'M.BACK',
    color: '#4169E1',
    // positioned to connect with upper and lower back
    position: { x: 50, y: 43 },
    size: { width: 20, height: 16 },
    features: [
      { id: 'lats', name: 'Latissimus Dorsi', color: '#1E90FF' },
      { id: 'rhomboid', name: 'Rhomboid', color: '#4169E1' },
    ],
    viewBox: 'back',
  },
  {
    id: 'lower_back',
    name: 'Lower Back',
    label: 'L.BACK',
    color: '#6A5ACD',
    // moved up to connect with mid_back and pelvis
    position: { x: 50, y: 56 },
    size: { width: 24, height: 10 },
    features: [
      { id: 'lumbar', name: 'Lumbar Region', color: '#9370DB' },
      { id: 'erector_spinae', name: 'Erector Spinae', color: '#6A5ACD' },
    ],
    viewBox: 'back',
  },
  {
    id: 'left_hand_back',
    name: 'Left Hand',
    label: 'L.HAND',
    color: '#90EE90',
    position: { x: 34, y: 31 },
    size: { width: 12, height: 18 },
    features: [
      { id: 'wrist', name: 'Wrist', color: '#00FA9A' },
      { id: 'palm', name: 'Palm', color: '#7CFC00' },
      { id: 'thumb', name: 'Thumb', color: '#32CD32' },
      { id: 'index_finger', name: 'Index Finger', color: '#2E8B57' },
      { id: 'middle_finger', name: 'Middle Finger', color: '#3CB371' },
      { id: 'ring_finger', name: 'Ring Finger', color: '#66CDAA' },
      { id: 'pinky', name: 'Pinky', color: '#20B2AA' },
      { id: 'knuckles', name: 'Knuckles', color: '#9ACD32' },
    ],
    viewBox: 'back',
  },
  {
    id: 'right_hand_back',
    name: 'Right Hand',
    label: 'R.HAND',
    color: '#90EE90',
    position: { x: 66, y: 31 },
    size: { width: 12, height: 18 },
    features: [
      { id: 'wrist', name: 'Wrist', color: '#00FA9A' },
      { id: 'palm', name: 'Palm', color: '#7CFC00' },
      { id: 'thumb', name: 'Thumb', color: '#32CD32' },
      { id: 'index_finger', name: 'Index Finger', color: '#2E8B57' },
      { id: 'middle_finger', name: 'Middle Finger', color: '#3CB371' },
      { id: 'ring_finger', name: 'Ring Finger', color: '#66CDAA' },
      { id: 'pinky', name: 'Pinky', color: '#20B2AA' },
      { id: 'knuckles', name: 'Knuckles', color: '#9ACD32' },
    ],
    viewBox: 'back',
  },
  {
    id: 'left_glute',
    name: 'Left Glute',
    label: 'L.GLUTE',
    color: '#FFB6C1',
     position: { x: 35, y: 56 },
     size: { width: 12, height: 8 },
    features: [
      { id: 'gluteus_maximus', name: 'Gluteus Maximus', color: '#FF69B4' },
    ],
    viewBox: 'back',
  },
  {
    id: 'right_glute',
    name: 'Right Glute',
    label: 'R.GLUTE',
    color: '#FFB6C1',
     position: { x: 65, y: 56 },
     size: { width: 12, height: 8 },
    features: [
      { id: 'gluteus_maximus', name: 'Gluteus Maximus', color: '#FF69B4' },
    ],
    viewBox: 'back',
  },
  {
    id: 'left_leg_back',
    name: 'Left Leg',
    label: 'L.LEG',
    color: '#87CEEB',
     position: { x: 35, y: 73 },
     size: { width: 12, height: 26 },
    features: [
      { id: 'hamstring', name: 'Hamstring', color: '#4169E1' },
    ],
    viewBox: 'back',
  },
  {
    id: 'right_leg_back',
    name: 'Right Leg',
    label: 'R.LEG',
    color: '#87CEEB',
     position: { x: 65, y: 73 },
     size: { width: 12, height: 26 },
    features: [
      { id: 'hamstring', name: 'Hamstring', color: '#4169E1' },
      { id: 'knee', name: 'Knee', color: '#87CEEB' },
      { id: 'calf', name: 'Calf', color: '#4169E1' },
    ],
    viewBox: 'back',
  },
];

const FEMALE_BACK_PARTS: BodyPart[] = [
  {
    id: 'head_back',
    name: 'Head',
    label: 'HEAD',
    color: '#FF69B4',
    position: { x: 50, y: 10 },
    size: { width: 18, height: 12 },
    features: [
      { id: 'hair', name: 'Hair', color: '#8B4513' },
      { id: 'back_scalp', name: 'Back Scalp', color: '#FFB6C1' },
    ],
    viewBox: 'both',
  },
  {
    id: 'neck_back',
    name: 'Neck',
    label: 'NECK',
    color: '#FFC0CB',
    // moved down to join head_back without overlap
    position: { x: 50, y: 19 },
    size: { width: 12, height: 6 },
    features: [
      { id: 'neck_muscles', name: 'Neck Muscles', color: '#FF69B4' },
    ],
    viewBox: 'both',
  },
  {
    id: 'upper_back',
    name: 'Upper Back',
    label: 'U.BACK',
    color: '#FFA500',
    // moved down to avoid overlap with neck_back
    position: { x: 50, y: 31 },
    size: { width: 20, height: 12 },
    features: [
      { id: 'trapezius', name: 'Trapezius', color: '#FF8C00' },
    ],
    viewBox: 'back',
  },
  {
    id: 'mid_back',
    name: 'Mid Back',
    label: 'M.BACK',
    color: '#4169E1',
    // positioned to connect with upper and lower back
    position: { x: 50, y: 43 },
    size: { width: 20, height: 14 },
    features: [
      { id: 'lats', name: 'Latissimus Dorsi', color: '#1E90FF' },
    ],
    viewBox: 'back',
  },
  {
    id: 'lower_back',
    name: 'Lower Back',
    label: 'L.BACK',
    color: '#6A5ACD',
    // moved up to connect with mid_back and pelvis
    position: { x: 50, y: 56 },
    size: { width: 20, height: 10 },
    features: [
      { id: 'lumbar', name: 'Lumbar Region', color: '#9370DB' },
    ],
    viewBox: 'back',
  },
  {
    id: 'left_hand_back',
    name: 'Left Hand',
    label: 'L.HAND',
    color: '#90EE90',
    position: { x: 33, y: 31 },
    size: { width: 12, height: 18 },
    features: [
      { id: 'wrist', name: 'Wrist', color: '#00FA9A' },
      { id: 'palm', name: 'Palm', color: '#7CFC00' },
      { id: 'thumb', name: 'Thumb', color: '#32CD32' },
      { id: 'index_finger', name: 'Index Finger', color: '#2E8B57' },
      { id: 'middle_finger', name: 'Middle Finger', color: '#3CB371' },
      { id: 'ring_finger', name: 'Ring Finger', color: '#66CDAA' },
      { id: 'pinky', name: 'Pinky', color: '#20B2AA' },
      { id: 'knuckles', name: 'Knuckles', color: '#9ACD32' },
    ],
    viewBox: 'back',
  },
  {
    id: 'right_hand_back',
    name: 'Right Hand',
    label: 'R.HAND',
    color: '#90EE90',
    position: { x: 67, y: 31 },
    size: { width: 12, height: 18 },
    features: [
      { id: 'wrist', name: 'Wrist', color: '#00FA9A' },
      { id: 'palm', name: 'Palm', color: '#7CFC00' },
      { id: 'thumb', name: 'Thumb', color: '#32CD32' },
      { id: 'index_finger', name: 'Index Finger', color: '#2E8B57' },
      { id: 'middle_finger', name: 'Middle Finger', color: '#3CB371' },
      { id: 'ring_finger', name: 'Ring Finger', color: '#66CDAA' },
      { id: 'pinky', name: 'Pinky', color: '#20B2AA' },
      { id: 'knuckles', name: 'Knuckles', color: '#9ACD32' },
    ],
    viewBox: 'back',
  },
  {
    id: 'left_glute',
    name: 'Left Glute',
    label: 'L.GLUTE',
    color: '#FFB6C1',
     position: { x: 35, y: 56 },
     size: { width: 12, height: 8 },
    features: [
      { id: 'gluteus_maximus', name: 'Gluteus Maximus', color: '#FF69B4' },
    ],
    viewBox: 'back',
  },
  {
    id: 'right_glute',
    name: 'Right Glute',
    label: 'R.GLUTE',
    color: '#FFB6C1',
     position: { x: 65, y: 56 },
    size: { width: 12, height: 8 },
    features: [
      { id: 'gluteus_maximus', name: 'Gluteus Maximus', color: '#FF69B4' },
    ],
    viewBox: 'back',
  },
  {
    id: 'left_leg_back',
    name: 'Left Leg',
    label: 'L.LEG',
    color: '#87CEEB',
    position: { x: 35, y: 73 },
    size: { width: 12, height: 26 },
    features: [
      { id: 'hamstring', name: 'Hamstring', color: '#4169E1' },
    ],
    viewBox: 'back',
  },
  {
    id: 'right_leg_back',
    name: 'Right Leg',
    label: 'R.LEG',
    color: '#87CEEB',
    position: { x: 65, y: 73 },
    size: { width: 12, height: 26 },
    features: [
      { id: 'hamstring', name: 'Hamstring', color: '#4169E1' },
      { id: 'calf', name: 'Calf', color: '#87CEEB' },
    ],
    viewBox: 'back',
  },
];

interface BlockBodyDiagramState {
  selectedPart: BodyPart | null;
  selectedFeature: BodyPartFeature | null;
}

const BlockBodyDiagram: React.FC<BlockBodyDiagramProps> = ({
  gender,
  onBodyPartSelect,
}) => {
  const [isBackView, setIsBackView] = useState(false);
  const [localGender, setLocalGender] = useState<'male' | 'female'>(gender);
  useEffect(() => setLocalGender(gender), [gender]);
  const [state, setState] = useState<BlockBodyDiagramState>({
    selectedPart: null,
    selectedFeature: null,
  });
  const [hoveredPartId, setHoveredPartId] = useState<string | null>(null);

  // Get body parts based on gender and view
  const bodyParts = useMemo(() => {
    if (localGender === 'female') {
      return isBackView ? FEMALE_BACK_PARTS : FEMALE_FRONT_PARTS;
    }
    return isBackView ? MALE_BACK_PARTS : MALE_FRONT_PARTS;
  }, [localGender, isBackView]);

  const handlePartClick = useCallback((part: BodyPart) => {
    setState({ selectedPart: part, selectedFeature: null });
  }, []);

  const handleFeatureClick = useCallback(
    (feature: BodyPartFeature) => {
      setState((prev) => ({ ...prev, selectedFeature: feature }));
      if (state.selectedPart) {
        onBodyPartSelect(state.selectedPart.id, state.selectedPart.name, feature.id);
      }
    },
    [state.selectedPart, onBodyPartSelect]
  );

  const handleConfirmSelection = useCallback(() => {
    if (state.selectedPart && state.selectedFeature) {
      onBodyPartSelect(
        state.selectedPart.id,
        state.selectedPart.name,
        state.selectedFeature.id
      );
    }
  }, [state.selectedPart, state.selectedFeature, onBodyPartSelect]);

  return (
    <div className="w-full h-full flex flex-col bg-gradient-to-br from-indigo-50 via-blue-50 to-purple-50 overflow-hidden">
      {/* Header */}
      <div className="flex-shrink-0 px-4 py-3 bg-white border-b border-slate-200 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {localGender === 'male' ? '👨 Male Body' : '👩 Female Body'}
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Click body parts, then select specific features
            </p>
          </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setLocalGender(localGender === 'male' ? 'female' : 'male')}
                className="text-xs font-semibold"
              >
                {localGender === 'male' ? 'Switch to Female' : 'Switch to Male'}
              </Button>
            <Button
              variant={!isBackView ? 'default' : 'outline'}
              size="sm"
              onClick={() => setIsBackView(false)}
              className="text-xs font-semibold"
            >
              Front
            </Button>
            <Button
              variant={isBackView ? 'default' : 'outline'}
              size="sm"
              onClick={() => setIsBackView(true)}
              className="text-xs font-semibold"
            >
              Back
            </Button>
          </div>
        </div>
      </div>

      {/* Main content area */}
      <div className="flex-1 flex gap-4 p-4 overflow-hidden">
        {/* Body diagram area */}
        <div className="flex-1 flex flex-col items-center justify-center bg-white rounded-lg shadow-md border border-slate-200 overflow-auto">
          <div className="w-full h-full max-w-lg relative flex items-center justify-center">
            {/* Body parts grid */}
            <div className="w-96 h-full relative" style={{aspectRatio: '0.5'}}>
              {bodyParts.map((part) => (
                <div
                  key={part.id}
                  className="absolute cursor-pointer transition-all duration-200 hover:shadow-lg hover:scale-105"
                  style={{
                    left: `${part.position.x}%`,
                    top: `${part.position.y}%`,
                    width: `${part.size.width}%`,
                    height: `${part.size.height}%`,
                    transform: 'translate(-50%, -50%)',
                  }}
                  onClick={() => handlePartClick(part)}
                  onMouseEnter={() => setHoveredPartId(part.id)}
                  onMouseLeave={() => setHoveredPartId(null)}
                >
                  <div
                    className={`w-full h-full rounded-md border-2 flex items-center justify-center font-bold text-white text-shadow transition-all ${
                      state.selectedPart?.id === part.id
                        ? 'shadow-2xl scale-105'
                        : hoveredPartId === part.id
                          ? 'shadow-lg'
                          : ''
                    }`}
                    style={{
                      backgroundColor: '#A8D5BA',
                      opacity:
                        state.selectedPart?.id === part.id
                          ? 1
                          : hoveredPartId === part.id
                            ? 0.95
                            : 0.85,
                      borderColor: state.selectedPart?.id === part.id ? '#000000' : '#D3D3D3',
                      borderRadius: part.id.includes('head') ? '50%' : '0.375rem',
                    }}
                  >
                    <span
                      className="text-center"
                      style={{
                        fontSize: `${Math.min(
                          part.size.width,
                          part.size.height
                        ) * 0.8}px`,
                        textShadow: '1px 1px 2px rgba(0,0,0,0.5)',
                      }}
                    >
                      {part.label.split(' ')[0]}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Info text */}
          {!state.selectedPart && (
            <p className="mt-4 text-center text-sm text-slate-500">
              Click on a body part to select it
            </p>
          )}
        </div>

        {/* Features panel */}
        {state.selectedPart && (
          <div className="w-80 flex flex-col bg-white rounded-lg shadow-md border border-slate-200 overflow-hidden">
            {/* Header */}
            <div className="px-4 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white flex items-center justify-between">
              <div>
                <h3 className="font-bold text-lg">{state.selectedPart.name}</h3>
                <p className="text-xs opacity-90">Select a specific feature</p>
              </div>
              <button
                onClick={() => setState({ selectedPart: null, selectedFeature: null })}
                className="p-1 hover:bg-white hover:bg-opacity-20 rounded-md transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Features list */}
            <div className="flex-1 overflow-y-auto p-3">
              <div className="space-y-2">
                {state.selectedPart.features.map((feature) => (
                  <button
                    key={feature.id}
                    onClick={() => handleFeatureClick(feature)}
                    className={`w-full px-3 py-2 rounded-md text-left transition-all text-sm font-medium ${
                      state.selectedFeature?.id === feature.id
                        ? 'bg-green-200 text-slate-900 shadow-md scale-105'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <div
                        className="w-4 h-4 rounded-full"
                        style={{ backgroundColor: feature.color }}
                      />
                      <span>{feature.name}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Action buttons */}
            {state.selectedFeature && (
              <div className="px-4 py-3 border-t border-slate-200 space-y-2 bg-slate-50">
                <button
                  onClick={handleConfirmSelection}
                  className="w-full px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-md font-bold hover:shadow-lg transition-all"
                >
                  Continue to Chat
                </button>
                <button
                  onClick={() => setState({ ...state, selectedFeature: null })}
                  className="w-full px-4 py-2 bg-slate-200 text-slate-700 rounded-md font-medium hover:bg-slate-300 transition-all flex items-center justify-center gap-2"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Back to Parts
                </button>
              </div>
            )}
          </div>
        )}

        {/* Empty state when no part selected (mobile) */}
        {!state.selectedPart && (
          <div className="hidden md:flex w-80 bg-slate-50 rounded-lg border-2 border-dashed border-slate-300 items-center justify-center p-4">
            <p className="text-center text-slate-500 text-sm">
              Select a body part to see available features
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default BlockBodyDiagram;
