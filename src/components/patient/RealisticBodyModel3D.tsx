import React, { useRef, useState, useMemo, useCallback, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera } from '@react-three/drei';
import * as THREE from 'three';

interface BodyPartDefinition {
  id: string;
  name: string;
  position: [number, number, number];
  scale: [number, number, number];
  type: 'ellipsoid' | 'cylinder' | 'capsule' | 'box';
  front: boolean;
  back: boolean;
  color?: string;
  detail?: string;
}

// Create realistic smooth shapes
const createEllipsoid = (sx: number, sy: number, sz: number): THREE.BufferGeometry => {
  const geometry = new THREE.IcosahedronGeometry(1, 6);
  const positions = geometry.attributes.position.array as Float32Array;
  
  for (let i = 0; i < positions.length; i += 3) {
    positions[i] *= sx;      // x scale
    positions[i + 1] *= sy;  // y scale
    positions[i + 2] *= sz;  // z scale
  }
  
  geometry.attributes.position.needsUpdate = true;
  geometry.computeVertexNormals();
  return geometry;
};

// Create a cylinder connector between two points (joins blocks without overlap)
const Connector: React.FC<{
  from: [number, number, number];
  to: [number, number, number];
  thickness?: number;
  color?: string;
}> = ({ from, to, thickness = 0.06, color = '#e6cdb3' }) => {
  const start = new THREE.Vector3(...from);
  const end = new THREE.Vector3(...to);
  const dir = new THREE.Vector3().subVectors(end, start);
  const length = dir.length();
  if (length === 0) return null;

  // Center point
  const center = new THREE.Vector3().addVectors(start, end).multiplyScalar(0.5);

  // Create cylinder aligned along Y then rotate
  const quaternion = new THREE.Quaternion();
  quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());

  return (
    <mesh position={[center.x, center.y, center.z]} quaternion={quaternion}>
      <cylinderGeometry args={[thickness, thickness, length * 0.98, 12]} />
      <meshStandardMaterial color={color} />
    </mesh>
  );
};

// Define anatomically accurate body structure for male
const generateMaleBodyStructure = (): BodyPartDefinition[] => {
  return [
    // HEAD - Male proportions
    { 
      id: 'head', 
      name: 'Head', 
      position: [0, 1.95, 0], 
      scale: [0.75, 0.85, 0.75],
      type: 'ellipsoid', 
      front: true, 
      back: true,
      detail: 'Face, eyes, nose'
    },
    
    // FACE REGIONS
    { 
      id: 'face', 
      name: 'Face', 
      position: [0, 2.05, 0.35], 
      scale: [0.68, 0.78, 0.15],
      type: 'ellipsoid', 
      front: true, 
      back: false,
      detail: 'Forehead, cheeks, nose, mouth'
    },
    
    // NECK
    { 
      id: 'neck', 
      name: 'Neck', 
      position: [0, 1.78, 0], 
      scale: [0.38, 0.35, 0.35],
      type: 'capsule', 
      front: true, 
      back: true,
      detail: 'Thyroid, larynx, muscles'
    },
    
    // SHOULDERS - Broad male shoulders
    { 
      id: 'shoulders', 
      name: 'Shoulders', 
      position: [0, 1.35, 0], 
      scale: [1.45, 0.38, 0.85],
      type: 'ellipsoid', 
      front: true, 
      back: true,
      detail: 'Deltoid muscles'
    },
    
    // UPPER CHEST - Male
    { 
      id: 'chest', 
      name: 'Chest', 
      position: [0, 1.12, 0.08], 
      scale: [1.3, 0.95, 1.1],
      type: 'ellipsoid', 
      front: true, 
      back: false,
      detail: 'Pectoral muscles, ribs, lungs'
    },
    
    // UPPER BACK
    { 
      id: 'upper_back', 
      name: 'Upper Back', 
      position: [0, 1.12, -0.08], 
      scale: [1.35, 0.95, 1.0],
      type: 'ellipsoid', 
      front: false, 
      back: true,
      detail: 'Trapezius, rhomboid, lats'
    },
    
    // MID ABDOMEN
    { 
      id: 'abdomen', 
      name: 'Abdomen', 
      position: [0, 0.72, 0.06], 
      scale: [1.1, 0.85, 1.05],
      type: 'ellipsoid', 
      front: true, 
      back: false,
      detail: 'Abs, stomach, intestines'
    },
    
    // LOWER BACK
    { 
      id: 'lower_back', 
      name: 'Lower Back', 
      position: [0, 0.72, -0.06], 
      scale: [1.12, 0.85, 0.95],
      type: 'ellipsoid', 
      front: false, 
      back: true,
      detail: 'Lumbar spine, erector spinae'
    },
    
    // PELVIS/HIPS - Male narrow hips
    { 
      id: 'hips', 
      name: 'Hips', 
      position: [0, 0.28, 0], 
      scale: [0.95, 0.65, 0.85],
      type: 'ellipsoid', 
      front: true, 
      back: true,
      detail: 'Pelvis, hip joints, glutes'
    },
    
    // LEFT UPPER ARM
    { 
      id: 'left_arm', 
      name: 'Left Upper Arm', 
      position: [-0.62, 0.95, 0], 
      scale: [0.42, 0.75, 0.42],
      type: 'capsule', 
      front: true, 
      back: true,
      detail: 'Biceps, triceps, humerus'
    },
    
    // RIGHT UPPER ARM
    { 
      id: 'right_arm', 
      name: 'Right Upper Arm', 
      position: [0.62, 0.95, 0], 
      scale: [0.42, 0.75, 0.42],
      type: 'capsule', 
      front: true, 
      back: true,
      detail: 'Biceps, triceps, humerus'
    },
    
    // LEFT FOREARM
    { 
      id: 'left_forearm', 
      name: 'Left Forearm', 
      position: [-0.62, 0.42, 0], 
      scale: [0.38, 0.62, 0.38],
      type: 'capsule', 
      front: true, 
      back: true,
      detail: 'Radius, ulna, flexors'
    },
    
    // RIGHT FOREARM
    { 
      id: 'right_forearm', 
      name: 'Right Forearm', 
      position: [0.62, 0.42, 0], 
      scale: [0.38, 0.62, 0.38],
      type: 'capsule', 
      front: true, 
      back: true,
      detail: 'Radius, ulna, flexors'
    },
    
    // LEFT HAND
    { 
      id: 'left_hand', 
      name: 'Left Hand', 
      position: [-0.62, 0.02, 0], 
      scale: [0.4, 0.32, 0.48],
      type: 'ellipsoid', 
      front: true, 
      back: true,
      detail: 'Palm, fingers, metacarpals'
    },
    
    // RIGHT HAND
    { 
      id: 'right_hand', 
      name: 'Right Hand', 
      position: [0.62, 0.02, 0], 
      scale: [0.4, 0.32, 0.48],
      type: 'ellipsoid', 
      front: true, 
      back: true,
      detail: 'Palm, fingers, metacarpals'
    },
    
    // LEFT THIGH
    { 
      id: 'left_thigh', 
      name: 'Left Thigh', 
      position: [-0.2, -0.2, 0.04], 
      scale: [0.5, 0.78, 0.52],
      type: 'capsule', 
      front: true, 
      back: false,
      detail: 'Quadriceps, femur, vastus'
    },
    
    // LEFT HAMSTRING
    { 
      id: 'left_hamstring', 
      name: 'Left Hamstring', 
      position: [-0.2, -0.2, -0.04], 
      scale: [0.48, 0.78, 0.50],
      type: 'capsule', 
      front: false, 
      back: true,
      detail: 'Hamstring, biceps femoris'
    },
    
    // RIGHT THIGH
    { 
      id: 'right_thigh', 
      name: 'Right Thigh', 
      position: [0.2, -0.2, 0.04], 
      scale: [0.5, 0.78, 0.52],
      type: 'capsule', 
      front: true, 
      back: false,
      detail: 'Quadriceps, femur, vastus'
    },
    
    // RIGHT HAMSTRING
    { 
      id: 'right_hamstring', 
      name: 'Right Hamstring', 
      position: [0.2, -0.2, -0.04], 
      scale: [0.48, 0.78, 0.50],
      type: 'capsule', 
      front: false, 
      back: true,
      detail: 'Hamstring, biceps femoris'
    },
    
    // LEFT SHIN
    { 
      id: 'left_shin', 
      name: 'Left Shin', 
      position: [-0.2, -0.8, 0.04], 
      scale: [0.42, 0.58, 0.42],
      type: 'capsule', 
      front: true, 
      back: false,
      detail: 'Tibia, shin, tibialis'
    },
    
    // LEFT CALF
    { 
      id: 'left_calf', 
      name: 'Left Calf', 
      position: [-0.2, -0.8, -0.04], 
      scale: [0.4, 0.58, 0.42],
      type: 'capsule', 
      front: false, 
      back: true,
      detail: 'Gastrocnemius, soleus'
    },
    
    // RIGHT SHIN
    { 
      id: 'right_shin', 
      name: 'Right Shin', 
      position: [0.2, -0.8, 0.04], 
      scale: [0.42, 0.58, 0.42],
      type: 'capsule', 
      front: true, 
      back: false,
      detail: 'Tibia, shin, tibialis'
    },
    
    // RIGHT CALF
    { 
      id: 'right_calf', 
      name: 'Right Calf', 
      position: [0.2, -0.8, -0.04], 
      scale: [0.4, 0.58, 0.42],
      type: 'capsule', 
      front: false, 
      back: true,
      detail: 'Gastrocnemius, soleus'
    },
    
    // LEFT FOOT
    { 
      id: 'left_foot', 
      name: 'Left Foot', 
      position: [-0.2, -1.25, 0.1], 
      scale: [0.5, 0.28, 0.75],
      type: 'ellipsoid', 
      front: true, 
      back: true,
      detail: 'Tarsals, metatarsals, toes'
    },
    
    // RIGHT FOOT
    { 
      id: 'right_foot', 
      name: 'Right Foot', 
      position: [0.2, -1.25, 0.1], 
      scale: [0.5, 0.28, 0.75],
      type: 'ellipsoid', 
      front: true, 
      back: true,
      detail: 'Tarsals, metatarsals, toes'
    },
  ];
};

// Define anatomically accurate body structure for female
const generateFemaleBodyStructure = (): BodyPartDefinition[] => {
  return [
    // HEAD - Female proportions
    { 
      id: 'head', 
      name: 'Head', 
      position: [0, 1.92, 0], 
      scale: [0.7, 0.82, 0.7],
      type: 'ellipsoid', 
      front: true, 
      back: true,
      detail: 'Face, eyes, nose'
    },
    
    // FACE
    { 
      id: 'face', 
      name: 'Face', 
      position: [0, 1.92, 0.32], 
      scale: [0.65, 0.75, 0.14],
      type: 'ellipsoid', 
      front: true, 
      back: false,
      detail: 'Forehead, cheeks, nose, mouth'
    },
    
    // NECK
    { 
      id: 'neck', 
      name: 'Neck', 
      position: [0, 1.74, 0], 
      scale: [0.35, 0.32, 0.32],
      type: 'capsule', 
      front: true, 
      back: true,
      detail: 'Thyroid, larynx, muscles'
    },
    
    // SHOULDERS - Narrower female shoulders
    { 
      id: 'shoulders', 
      name: 'Shoulders', 
      position: [0, 1.28, 0], 
      scale: [1.25, 0.36, 0.8],
      type: 'ellipsoid', 
      front: true, 
      back: true,
      detail: 'Deltoid muscles'
    },
    
    // UPPER CHEST - Female (pronounced curves)
    { 
      id: 'chest', 
      name: 'Chest', 
      position: [0, 1.05, 0.12], 
      scale: [1.35, 1.0, 1.15],
      type: 'ellipsoid', 
      front: true, 
      back: false,
      detail: 'Breasts, pectoral muscles, ribs'
    },
    
    // UPPER BACK
    { 
      id: 'upper_back', 
      name: 'Upper Back', 
      position: [0, 1.05, -0.08], 
      scale: [1.28, 1.0, 0.95],
      type: 'ellipsoid', 
      front: false, 
      back: true,
      detail: 'Trapezius, rhomboid, lats'
    },
    
    // MID ABDOMEN
    { 
      id: 'abdomen', 
      name: 'Abdomen', 
      position: [0, 0.65, 0.06], 
      scale: [1.05, 0.8, 1.0],
      type: 'ellipsoid', 
      front: true, 
      back: false,
      detail: 'Stomach, intestines, uterus'
    },
    
    // LOWER BACK
    { 
      id: 'lower_back', 
      name: 'Lower Back', 
      position: [0, 0.65, -0.06], 
      scale: [1.08, 0.8, 0.92],
      type: 'ellipsoid', 
      front: false, 
      back: true,
      detail: 'Lumbar spine, erector spinae'
    },
    
    // PELVIS/HIPS - Female (wider hips)
    { 
      id: 'hips', 
      name: 'Hips', 
      position: [0, 0.2, 0], 
      scale: [1.25, 0.68, 0.9],
      type: 'ellipsoid', 
      front: true, 
      back: true,
      detail: 'Pelvis, hip joints, glutes'
    },
    
    // LEFT UPPER ARM
    { 
      id: 'left_arm', 
      name: 'Left Upper Arm', 
      position: [-0.62, 0.88, 0], 
      scale: [0.38, 0.72, 0.38],
      type: 'capsule', 
      front: true, 
      back: true,
      detail: 'Biceps, triceps, humerus'
    },
    
    // RIGHT UPPER ARM
    { 
      id: 'right_arm', 
      name: 'Right Upper Arm', 
      position: [0.62, 0.88, 0], 
      scale: [0.38, 0.72, 0.38],
      type: 'capsule', 
      front: true, 
      back: true,
      detail: 'Biceps, triceps, humerus'
    },
    
    // LEFT FOREARM
    { 
      id: 'left_forearm', 
      name: 'Left Forearm', 
      position: [-0.62, 0.38, 0], 
      scale: [0.35, 0.58, 0.35],
      type: 'capsule', 
      front: true, 
      back: true,
      detail: 'Radius, ulna, flexors'
    },
    
    // RIGHT FOREARM
    { 
      id: 'right_forearm', 
      name: 'Right Forearm', 
      position: [0.62, 0.38, 0], 
      scale: [0.35, 0.58, 0.35],
      type: 'capsule', 
      front: true, 
      back: true,
      detail: 'Radius, ulna, flexors'
    },
    
    // LEFT HAND
    { 
      id: 'left_hand', 
      name: 'Left Hand', 
      position: [-0.62, 0.02, 0], 
      scale: [0.38, 0.3, 0.48],
      type: 'ellipsoid', 
      front: true, 
      back: true,
      detail: 'Palm, fingers, metacarpals'
    },
    
    // RIGHT HAND
    { 
      id: 'right_hand', 
      name: 'Right Hand', 
      position: [0.62, 0.02, 0], 
      scale: [0.38, 0.3, 0.48],
      type: 'ellipsoid', 
      front: true, 
      back: true,
      detail: 'Palm, fingers, metacarpals'
    },
    
    // LEFT THIGH
    { 
      id: 'left_thigh', 
      name: 'Left Thigh', 
      position: [-0.22, -0.25, 0.05], 
      scale: [0.55, 0.8, 0.55],
      type: 'capsule', 
      front: true, 
      back: false,
      detail: 'Quadriceps, femur, vastus'
    },
    
    // LEFT HAMSTRING
    { 
      id: 'left_hamstring', 
      name: 'Left Hamstring', 
      position: [-0.22, -0.25, -0.05], 
      scale: [0.52, 0.8, 0.52],
      type: 'capsule', 
      front: false, 
      back: true,
      detail: 'Hamstring, biceps femoris'
    },
    
    // RIGHT THIGH
    { 
      id: 'right_thigh', 
      name: 'Right Thigh', 
      position: [0.22, -0.25, 0.05], 
      scale: [0.55, 0.8, 0.55],
      type: 'capsule', 
      front: true, 
      back: false,
      detail: 'Quadriceps, femur, vastus'
    },
    
    // RIGHT HAMSTRING
    { 
      id: 'right_hamstring', 
      name: 'Right Hamstring', 
      position: [0.22, -0.25, -0.05], 
      scale: [0.52, 0.8, 0.52],
      type: 'capsule', 
      front: false, 
      back: true,
      detail: 'Hamstring, biceps femoris'
    },
    
    // LEFT SHIN
    { 
      id: 'left_shin', 
      name: 'Left Shin', 
      position: [-0.22, -0.85, 0.05], 
      scale: [0.4, 0.6, 0.4],
      type: 'capsule', 
      front: true, 
      back: false,
      detail: 'Tibia, shin, tibialis'
    },
    
    // LEFT CALF
    { 
      id: 'left_calf', 
      name: 'Left Calf', 
      position: [-0.22, -0.85, -0.05], 
      scale: [0.38, 0.6, 0.4],
      type: 'capsule', 
      front: false, 
      back: true,
      detail: 'Gastrocnemius, soleus'
    },
    
    // RIGHT SHIN
    { 
      id: 'right_shin', 
      name: 'Right Shin', 
      position: [0.22, -0.85, 0.05], 
      scale: [0.4, 0.6, 0.4],
      type: 'capsule', 
      front: true, 
      back: false,
      detail: 'Tibia, shin, tibialis'
    },
    
    // RIGHT CALF
    { 
      id: 'right_calf', 
      name: 'Right Calf', 
      position: [0.22, -0.85, -0.05], 
      scale: [0.38, 0.6, 0.4],
      type: 'capsule', 
      front: false, 
      back: true,
      detail: 'Gastrocnemius, soleus'
    },
    
    // LEFT FOOT
    { 
      id: 'left_foot', 
      name: 'Left Foot', 
      position: [-0.22, -1.28, 0.1], 
      scale: [0.48, 0.26, 0.72],
      type: 'ellipsoid', 
      front: true, 
      back: true,
      detail: 'Tarsals, metatarsals, toes'
    },
    
    // RIGHT FOOT
    { 
      id: 'right_foot', 
      name: 'Right Foot', 
      position: [0.22, -1.28, 0.1], 
      scale: [0.48, 0.26, 0.72],
      type: 'ellipsoid', 
      front: true, 
      back: true,
      detail: 'Tarsals, metatarsals, toes'
    },
  ];
};

interface BodyPartMeshProps {
  part: BodyPartDefinition;
  isHovered: boolean;
  isSelected: boolean;
  onHover: (id: string | null) => void;
  onClick: (id: string) => void;
}

const BodyPartMesh: React.FC<BodyPartMeshProps> = ({
  part,
  isHovered,
  isSelected,
  onHover,
  onClick,
}) => {
  const meshRef = useRef<THREE.Mesh>(null);
  
  const color = useMemo(() => {
    if (isSelected) return '#dc2626'; // red
    if (isHovered) return '#f59e0b'; // amber
    return '#f5deb3'; // skin tone
  }, [isHovered, isSelected]);

  const getGeometry = useCallback(() => {
    switch (part.type) {
      case 'ellipsoid':
        return createEllipsoid(part.scale[0], part.scale[1], part.scale[2]);
      case 'capsule':
        return new THREE.CapsuleGeometry(
          Math.max(part.scale[0], part.scale[2]) * 0.5,
          Math.max(part.scale[1] - Math.max(part.scale[0], part.scale[2]), 0),
          8,
          16
        );
      case 'cylinder':
        return new THREE.CylinderGeometry(
          part.scale[0],
          part.scale[0],
          part.scale[1],
          32
        );
      case 'box':
        return new THREE.BoxGeometry(
          part.scale[0],
          part.scale[1],
          part.scale[2]
        );
      default:
        return createEllipsoid(part.scale[0], part.scale[1], part.scale[2]);
    }
  }, [part]);

  return (
    <mesh
      ref={meshRef}
      position={part.position}
      geometry={getGeometry()}
      onPointerEnter={() => onHover(part.id)}
      onPointerLeave={() => onHover(null)}
      onClick={(e) => {
        e.stopPropagation();
        onClick(part.id);
      }}
      castShadow
      receiveShadow
    >
      <meshPhongMaterial
        color={color}
        emissive={isHovered || isSelected ? '#fbbf24' : '#000000'}
        shininess={100}
        wireframe={false}
      />
    </mesh>
  );
};

interface RealisticBodyModel3DProps {
  gender: 'male' | 'female';
  onBodyPartClick: (partId: string, partName: string) => void;
}

const RealisticBodyModel3D: React.FC<RealisticBodyModel3DProps> = ({ gender, onBodyPartClick }) => {
  const [hoveredPart, setHoveredPart] = useState<string | null>(null);
  const [selectedPart, setSelectedPart] = useState<string | null>(null);
  const [isBackView, setIsBackView] = useState(false);
  const groupRef = useRef<THREE.Group>(null);

  const bodyParts = useMemo(() => {
    return gender === 'male' ? generateMaleBodyStructure() : generateFemaleBodyStructure();
  }, [gender]);

  const visibleParts = useMemo(() => {
    return bodyParts.filter(part => {
      if (isBackView) return part.back;
      return part.front;
    });
  }, [bodyParts, isBackView]);

  // Quick lookup for rendering connectors only when both ends are visible
  const visibleIds = useMemo(() => new Set(visibleParts.map(p => p.id)), [visibleParts]);

  const connectorsPairs: [string, string][] = useMemo(() => [
    ['head', 'neck'],
    ['neck', 'chest'],
    ['chest', 'abdomen'],
    ['neck', 'upper_back'],
    ['upper_back', 'lower_back'],
    ['lower_back', 'hips'],
    ['shoulders', 'left_arm'],
    ['shoulders', 'right_arm'],
    ['left_arm', 'left_forearm'],
    ['left_forearm', 'left_hand'],
    ['right_arm', 'right_forearm'],
    ['right_forearm', 'right_hand'],
    ['left_thigh', 'left_shin'],
    ['right_thigh', 'right_shin'],
  ], []);

  const handleBodyPartClick = useCallback((partId: string) => {
    const part = bodyParts.find(p => p.id === partId);
    if (part) {
      setSelectedPart(partId);
      onBodyPartClick(partId, part.name);
    }
  }, [bodyParts, onBodyPartClick]);

  const handleRotation = () => {
    setIsBackView(!isBackView);
    setSelectedPart(null);
  };

  return (
    <div className="w-full h-full flex flex-col bg-gradient-to-b from-slate-50 to-white relative">
      {/* Header with gender and view indicator */}
      <div className="px-4 py-3 border-b border-border/40 bg-white flex items-center justify-between z-10">
        <div className="flex items-center gap-2">
          <span className="text-lg font-semibold text-slate-700">
            {gender === 'male' ? '♂ MALE' : '♀ FEMALE'}
          </span>
          <span className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded-full">
            {isBackView ? 'Back View' : 'Front View'}
          </span>
        </div>
        <button
          onClick={handleRotation}
          className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-md transition-colors"
        >
          {isBackView ? 'Front View' : 'Back View'}
        </button>
      </div>

      {/* 3D Canvas - Full height minus header */}
      <div className="flex-1 w-full relative overflow-hidden">
        <Suspense fallback={<div className="w-full h-full flex items-center justify-center bg-white">Loading model...</div>}>
          <Canvas
            shadows
            dpr={[1, 2]}
            className="w-full h-full"
            style={{ touchAction: 'none' }}
          >
            <PerspectiveCamera makeDefault position={[0, 0.5, 3.2]} fov={50} />
            <ambientLight intensity={0.8} />
            <directionalLight
              position={[5, 8, 5]}
              intensity={1.2}
              castShadow
              shadow-mapSize-width={2048}
              shadow-mapSize-height={2048}
              shadow-camera-far={15}
              shadow-camera-left={-5}
              shadow-camera-right={5}
              shadow-camera-top={5}
              shadow-camera-bottom={-5}
            />
            <pointLight position={[-5, 5, 3]} intensity={0.4} />
            
            {/* Rotating group for back view */}
            <group ref={groupRef} rotation={[0, isBackView ? Math.PI : 0, 0]}>
              {/* Render connectors between adjacent parts when both are visible */}
              {connectorsPairs.map(([a, b]) => {
                if (!visibleIds.has(a) || !visibleIds.has(b)) return null;
                const pa = bodyParts.find(p => p.id === a);
                const pb = bodyParts.find(p => p.id === b);
                if (!pa || !pb) return null;
                return (
                  <Connector
                    key={`conn-${a}-${b}`}
                    from={pa.position}
                    to={pb.position}
                    thickness={0.06}
                  />
                );
              })}

              {visibleParts.map((part) => (
                <BodyPartMesh
                  key={part.id}
                  part={part}
                  isHovered={hoveredPart === part.id}
                  isSelected={selectedPart === part.id}
                  onHover={setHoveredPart}
                  onClick={handleBodyPartClick}
                />
              ))}
            </group>

            {/* Ground */}
            <mesh position={[0, -1.35, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
              <planeGeometry args={[8, 8]} />
              <meshStandardMaterial color="#f0f0f0" />
            </mesh>

            <OrbitControls
              enableZoom={true}
              enablePan={true}
              enableRotate={true}
              autoRotate={false}
              minDistance={2.5}
              maxDistance={6}
              minPolarAngle={Math.PI / 4}
              maxPolarAngle={Math.PI * 0.75}
            />
          </Canvas>
        </Suspense>
      </div>

      {/* Body Part Info */}
      {hoveredPart && (
        <div className="absolute bottom-4 left-4 bg-black/75 text-white px-3 py-2 rounded-md text-sm max-w-xs pointer-events-none">
          <p className="font-medium">{bodyParts.find(p => p.id === hoveredPart)?.name}</p>
          <p className="text-xs text-gray-300 mt-1">{bodyParts.find(p => p.id === hoveredPart)?.detail}</p>
        </div>
      )}

      {/* Instructions */}
      {!selectedPart && !hoveredPart && (
        <div className="absolute bottom-4 right-4 bg-white/90 border border-border/40 px-3 py-2 rounded-md text-xs text-slate-600 max-w-xs pointer-events-none">
          <p>👆 Click on body parts to learn more</p>
        </div>
      )}
    </div>
  );
};

export default RealisticBodyModel3D;
