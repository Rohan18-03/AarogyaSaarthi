import React, { useRef, useState, useMemo, useCallback, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';

interface BodyPartDefinition {
  id: string;
  name: string;
  position: [number, number, number];
  scale: [number, number, number];
  type: 'ellipsoid' | 'cylinder' | 'capsule';
  front: boolean;
  back: boolean;
}

// Create smooth ellipsoid geometry
const createEllipsoid = (sx: number, sy: number, sz: number): THREE.BufferGeometry => {
  const geometry = new THREE.IcosahedronGeometry(1, 5);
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

const generateBodyStructure = (gender: 'male' | 'female'): BodyPartDefinition[] => {
  const isMale = gender === 'male';
  
  return [
    // HEAD - Realistic head shape
    { 
      id: 'head', 
      name: 'Head', 
      position: [0, 1.75, 0], 
      scale: [0.95, 1.1, 0.9],
      type: 'ellipsoid', 
      front: true, 
      back: true
    },
    
    // NECK
    { 
      id: 'neck', 
      name: 'Neck', 
      position: [0, 1.48, 0], 
      scale: [0.4, 0.28, 0.38],
      type: 'capsule', 
      front: true, 
      back: true
    },
    
    // SHOULDERS
    { 
      id: 'shoulders', 
      name: 'Shoulders', 
      position: [0, 1.28, 0], 
      scale: [isMale ? 1.35 : 1.2, 0.32, 0.95],
      type: 'ellipsoid', 
      front: true, 
      back: true
    },
    
    // CHEST
    { 
      id: 'chest', 
      name: 'Chest', 
      position: [0, 1.15, 0.08], 
      scale: [isMale ? 1.25 : 1.15, 0.95, 1.05],
      type: 'ellipsoid', 
      front: true, 
      back: false
    },
    
    // UPPER BACK
    { 
      id: 'upper_back', 
      name: 'Upper Back', 
      position: [0, 1.15, -0.08], 
      scale: [isMale ? 1.28 : 1.18, 0.95, 1.05],
      type: 'ellipsoid', 
      front: false, 
      back: true
    },
    
    // ABDOMEN
    { 
      id: 'abdomen', 
      name: 'Abdomen', 
      position: [0, 0.85, 0.06], 
      scale: [isMale ? 1.05 : 0.92, 0.88, 1.02],
      type: 'ellipsoid', 
      front: true, 
      back: false
    },
    
    // LOWER BACK
    { 
      id: 'lower_back', 
      name: 'Lower Back', 
      position: [0, 0.85, -0.06], 
      scale: [isMale ? 1.08 : 0.95, 0.88, 1.02],
      type: 'ellipsoid', 
      front: false, 
      back: true
    },
    
    // HIPS
    { 
      id: 'hips', 
      name: 'Hips', 
      position: [0, 0.52, 0], 
      scale: [isMale ? 0.92 : 1.12, 0.7, 0.98],
      type: 'ellipsoid', 
      front: true, 
      back: true
    },
    
    // LEFT UPPER ARM
    { 
      id: 'left_arm', 
      name: 'Left Arm', 
      position: [-0.33, 1.05, 0], 
      scale: [0.44, 0.62, 0.42],
      type: 'capsule', 
      front: true, 
      back: true
    },
    
    // RIGHT UPPER ARM
    { 
      id: 'right_arm', 
      name: 'Right Arm', 
      position: [0.33, 1.05, 0], 
      scale: [0.44, 0.62, 0.42],
      type: 'capsule', 
      front: true, 
      back: true
    },
    
    // LEFT FOREARM
    { 
      id: 'left_forearm', 
      name: 'Left Forearm', 
      position: [-0.33, 0.68, 0], 
      scale: [0.41, 0.58, 0.40],
      type: 'capsule', 
      front: true, 
      back: true
    },
    
    // RIGHT FOREARM
    { 
      id: 'right_forearm', 
      name: 'Right Forearm', 
      position: [0.33, 0.68, 0], 
      scale: [0.41, 0.58, 0.40],
      type: 'capsule', 
      front: true, 
      back: true
    },
    
    // LEFT HAND
    { 
      id: 'left_hand', 
      name: 'Left Hand', 
      position: [-0.33, 0.32, 0.08], 
      scale: [0.38, 0.28, 0.48],
      type: 'ellipsoid', 
      front: true, 
      back: true
    },
    
    // RIGHT HAND
    { 
      id: 'right_hand', 
      name: 'Right Hand', 
      position: [0.33, 0.32, 0.08], 
      scale: [0.38, 0.28, 0.48],
      type: 'ellipsoid', 
      front: true, 
      back: true
    },
    
    // LEFT THIGH - Front
    { 
      id: 'left_thigh', 
      name: 'Left Thigh', 
      position: [-0.12, 0.18, 0.03], 
      scale: [0.46, 0.64, 0.48],
      type: 'capsule', 
      front: true, 
      back: false
    },
    
    // RIGHT THIGH - Front
    { 
      id: 'right_thigh', 
      name: 'Right Thigh', 
      position: [0.12, 0.18, 0.03], 
      scale: [0.46, 0.64, 0.48],
      type: 'capsule', 
      front: true, 
      back: false
    },
    
    // LEFT HAMSTRING - Back
    { 
      id: 'left_hamstring', 
      name: 'Left Hamstring', 
      position: [-0.12, 0.18, -0.03], 
      scale: [0.44, 0.64, 0.46],
      type: 'capsule', 
      front: false, 
      back: true
    },
    
    // RIGHT HAMSTRING - Back
    { 
      id: 'right_hamstring', 
      name: 'Right Hamstring', 
      position: [0.12, 0.18, -0.03], 
      scale: [0.44, 0.64, 0.46],
      type: 'capsule', 
      front: false, 
      back: true
    },
    
    // LEFT CALF
    { 
      id: 'left_calf', 
      name: 'Left Calf', 
      position: [-0.12, -0.18, 0], 
      scale: [0.40, 0.58, 0.44],
      type: 'capsule', 
      front: true, 
      back: true
    },
    
    // RIGHT CALF
    { 
      id: 'right_calf', 
      name: 'Right Calf', 
      position: [0.12, -0.18, 0], 
      scale: [0.40, 0.58, 0.44],
      type: 'capsule', 
      front: true, 
      back: true
    },
    
    // LEFT FOOT
    { 
      id: 'left_foot', 
      name: 'Left Foot', 
      position: [-0.12, -0.42, 0.08], 
      scale: [0.44, 0.25, 0.68],
      type: 'ellipsoid', 
      front: true, 
      back: true
    },
    
    // RIGHT FOOT
    { 
      id: 'right_foot', 
      name: 'Right Foot', 
      position: [0.12, -0.42, 0.08], 
      scale: [0.44, 0.25, 0.68],
      type: 'ellipsoid', 
      front: true, 
      back: true
    },
  ];
};

interface BodyPartMeshProps {
  part: BodyPartDefinition;
  isHovered: boolean;
  isSelected: boolean;
  onHover: (id: string | null) => void;
  onClick: (id: string) => void;
  gender: 'male' | 'female';
}

const BodyPartMesh: React.FC<BodyPartMeshProps> = ({
  part,
  isHovered,
  isSelected,
  onHover,
  onClick,
  gender,
}) => {
  const meshRef = useRef<THREE.Mesh>(null);
  
  const color = useMemo(() => {
    if (isSelected) return '#ef4444';
    if (isHovered) return '#10b981';
    return '#dbeafe';
  }, [isHovered, isSelected]);

  const geometry = useMemo(() => {
    try {
      if (part.type === 'ellipsoid') {
        return createEllipsoid(part.scale[0], part.scale[1], part.scale[2]);
      } else if (part.type === 'capsule') {
        return new THREE.CapsuleGeometry(
          Math.max(part.scale[0], part.scale[2]) * 0.1,
          part.scale[1] * 0.2,
          8,
          16
        );
      } else if (part.type === 'cylinder') {
        return new THREE.CylinderGeometry(
          part.scale[0] * 0.15,
          part.scale[0] * 0.15,
          part.scale[1] * 0.3,
          32,
          16
        );
      }
      return createEllipsoid(part.scale[0], part.scale[1], part.scale[2]);
    } catch (error) {
      console.error('Geometry error:', error);
      return createEllipsoid(0.1, 0.1, 0.1);
    }
  }, [part.type, part.scale]);

  return (
    <mesh
      ref={meshRef}
      position={part.position}
      geometry={geometry}
      onPointerOver={(e) => {
        e.stopPropagation();
        onHover(part.id);
        if (meshRef.current) meshRef.current.scale.multiplyScalar(1.05);
      }}
      onPointerOut={() => {
        onHover(null);
        if (meshRef.current) meshRef.current.scale.divideScalar(1.05);
      }}
      onClick={(e) => {
        e.stopPropagation();
        onClick(part.id);
      }}
      castShadow
      receiveShadow
    >
      <meshStandardMaterial
        color={color}
        emissive={isSelected ? '#7f1d1d' : isHovered ? '#065f46' : '#000000'}
        emissiveIntensity={isSelected ? 0.3 : isHovered ? 0.2 : 0}
        metalness={0.1}
        roughness={0.6}
        envMapIntensity={0.8}
      />
    </mesh>
  );
};

interface HumanBodyProps {
  gender: 'male' | 'female';
  hoveredPart: string | null;
  selectedPart: string | null;
  onHover: (id: string | null) => void;
  onSelect: (id: string) => void;
  view: 'front' | 'back';
  bodyParts: BodyPartDefinition[];
}

const HumanBody: React.FC<HumanBodyProps> = ({
  gender,
  hoveredPart,
  selectedPart,
  onHover,
  onSelect,
  view,
  bodyParts,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const timeRef = useRef(0);

  useFrame((_, delta) => {
    if (groupRef.current) {
      timeRef.current += delta;
      
      // Subtle breathing motion
      const breathAmount = Math.sin(timeRef.current * 0.6) * 0.008;
      groupRef.current.position.y = breathAmount;
      
      // Very subtle swaying
      const swayAmount = Math.sin(timeRef.current * 0.4) * 0.004;
      groupRef.current.position.x = swayAmount;
      
      // Gentle upper body lean
      const leanAmount = Math.sin(timeRef.current * 0.35) * 0.015;
      groupRef.current.rotation.z = leanAmount;
      
      // Smooth view rotation
      const targetRotation = view === 'back' ? Math.PI : 0;
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        targetRotation,
        0.1
      );
    }
  });

  const visibleParts = useMemo(
    () => bodyParts.filter(
      (part) => (view === 'front' && part.front) || (view === 'back' && part.back)
    ),
    [bodyParts, view]
  );

  return (
    <group ref={groupRef}>
      {visibleParts.map((part) => (
        <BodyPartMesh
          key={part.id}
          part={part}
          isHovered={hoveredPart === part.id}
          isSelected={selectedPart === part.id}
          onHover={onHover}
          onClick={onSelect}
          gender={gender}
        />
      ))}
    </group>
  );
};

interface HumanModel3DProps {
  gender: 'male' | 'female';
  onBodyPartClick: (partId: string, partName: string) => void;
}

const HumanModel3D: React.FC<HumanModel3DProps> = ({ gender, onBodyPartClick }) => {
  const [hoveredPart, setHoveredPart] = useState<string | null>(null);
  const [selectedPart, setSelectedPart] = useState<string | null>(null);
  const [view, setView] = useState<'front' | 'back'>('front');
  const [canvasError, setCanvasError] = useState<string | null>(null);
  
  const bodyParts = useMemo(() => generateBodyStructure(gender), [gender]);

  const handleSelect = useCallback((partId: string) => {
    setSelectedPart(partId);
    const part = bodyParts.find((p) => p.id === partId);
    if (part) {
      onBodyPartClick(partId, part.name);
    }
  }, [bodyParts, onBodyPartClick]);

  const hoveredPartName = useMemo(() => {
    if (!hoveredPart) return null;
    return bodyParts.find((p) => p.id === hoveredPart)?.name || null;
  }, [hoveredPart, bodyParts]);

  if (canvasError) {
    return (
      <div className="relative w-full h-full bg-white flex items-center justify-center">
        <div className="text-center text-red-600">
          <p className="font-semibold">3D Model Failed to Load</p>
          <p className="text-sm mt-2">{canvasError}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full bg-gradient-to-b from-slate-50 to-white overflow-hidden">
      <Canvas
        camera={{ position: [0, 0.7, 2.5], fov: 50 }}
        style={{ background: 'linear-gradient(to bottom, #f8fafc, #ffffff)' }}
        dpr={[1, 2]}
        gl={{ 
          antialias: true, 
          alpha: true,
          shadowMap: { enabled: true, type: THREE.PCFShadowShadowMap }
        }}
      >
        {/* Professional studio lighting */}
        <ambientLight intensity={0.75} color="#ffffff" />
        
        {/* Key light - Front */}
        <directionalLight 
          position={[4, 8, 4]} 
          intensity={1.4} 
          color="#ffffff"
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
          shadow-camera-far={50}
          shadow-camera-left={-5}
          shadow-camera-right={5}
          shadow-camera-top={5}
          shadow-camera-bottom={-5}
        />
        
        {/* Fill light - Back */}
        <directionalLight 
          position={[-4, 4, -6]} 
          intensity={0.6} 
          color="#e0f2fe" 
        />
        
        {/* Rim light - Right */}
        <directionalLight 
          position={[6, 6, 0]} 
          intensity={0.5} 
          color="#cffafe" 
        />
        
        {/* Subtle back light */}
        <directionalLight 
          position={[0, 2, -8]} 
          intensity={0.3} 
          color="#ffffff" 
        />

        <color attach="background" args={['#ffffff']} />
        
        <Suspense fallback={null}>
          <HumanBody
            gender={gender}
            hoveredPart={hoveredPart}
            selectedPart={selectedPart}
            onHover={setHoveredPart}
            onSelect={handleSelect}
            view={view}
            bodyParts={bodyParts}
          />
        </Suspense>
        
        <OrbitControls
          enablePan={true}
          enableZoom={true}
          enableRotate={false}
          minDistance={2.0}
          maxDistance={5}
          autoRotate={false}
          zoomSpeed={1.2}
          panSpeed={0.5}
        />
      </Canvas>

      {/* View Toggle Buttons */}
      <div className="absolute bottom-6 lg:bottom-8 left-1/2 -translate-x-1/2 z-20 flex gap-3 bg-white/90 backdrop-blur-md rounded-full px-2 py-2 shadow-lg border border-blue-200">
        <button
          onClick={() => setView('front')}
          className={`px-6 lg:px-8 py-3 rounded-full text-sm lg:text-base font-semibold transition-all duration-300 ${
            view === 'front'
              ? 'bg-blue-500 text-white shadow-lg scale-105'
              : 'text-slate-700 hover:bg-blue-50'
          }`}
        >
          Front View
        </button>
        <button
          onClick={() => setView('back')}
          className={`px-6 lg:px-8 py-3 rounded-full text-sm lg:text-base font-semibold transition-all duration-300 ${
            view === 'back'
              ? 'bg-blue-500 text-white shadow-lg scale-105'
              : 'text-slate-700 hover:bg-blue-50'
          }`}
        >
          Back View
        </button>
      </div>

      {/* Gender Indicator */}
      <div className="absolute top-4 lg:top-6 left-4 lg:left-6 z-10 text-xs lg:text-sm text-blue-700 font-bold bg-blue-50/95 backdrop-blur-sm px-4 py-2.5 rounded-lg border border-blue-300 shadow-md">
        {gender === 'male' ? '♂ MALE' : '♀ FEMALE'} MODEL
      </div>

      {/* Hovered Part Label */}
      {hoveredPartName && (
        <div className="absolute bottom-20 lg:bottom-24 left-1/2 -translate-x-1/2 z-10 bg-slate-800 text-white px-6 py-3 rounded-lg text-sm lg:text-base font-semibold shadow-xl border border-slate-600 animate-pulse">
          {hoveredPartName}
        </div>
      )}

      {/* Instructions */}
      <div className="absolute top-4 lg:top-6 right-4 lg:right-6 z-10 text-xs lg:text-sm text-slate-600 bg-white/80 backdrop-blur-sm px-4 py-2.5 rounded-lg shadow-md border border-slate-200 font-medium">
        <p>Click body parts to assess</p>
      </div>
    </div>
  );
};

export default HumanModel3D;
