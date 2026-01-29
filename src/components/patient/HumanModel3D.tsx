import React, { useRef, useState, useMemo, useCallback, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface BodyPartDefinition {
  id: string;
  name: string;
  position: [number, number, number];
  scale: [number, number, number];
  geometry: 'sphere' | 'capsule' | 'box';
  front: boolean;
  back: boolean;
}

const generateBodyStructure = (gender: 'male' | 'female'): BodyPartDefinition[] => {
  const isMale = gender === 'male';
  
  return [
    // HEAD
    { 
      id: 'head', 
      name: 'Head', 
      position: [0, 1.35, 0], 
      scale: [0.30, 0.32, 0.30],
      geometry: 'sphere', 
      front: true, 
      back: true
    },
    
    // NECK
    { 
      id: 'neck', 
      name: 'Neck', 
      position: [0, 1.04, 0], 
      scale: [0.12, 0.18, 0.12],
      geometry: 'capsule', 
      front: true, 
      back: true
    },
    
    // CHEST
    { 
      id: 'chest', 
      name: 'Chest', 
      position: [0, 0.65, 0.04], 
      scale: [isMale ? 0.42 : 0.38, 0.50, 0.25],
      geometry: 'box', 
      front: true, 
      back: false
    },
    
    // UPPER BACK
    { 
      id: 'upper_back', 
      name: 'Upper Back', 
      position: [0, 0.65, -0.04], 
      scale: [isMale ? 0.44 : 0.40, 0.50, 0.25],
      geometry: 'box', 
      front: false, 
      back: true
    },
    
    // ABDOMEN
    { 
      id: 'abdomen', 
      name: 'Abdomen', 
      position: [0, 0.15, 0.04], 
      scale: [isMale ? 0.40 : 0.35, 0.48, 0.24],
      geometry: 'box', 
      front: true, 
      back: false
    },
    
    // LOWER BACK
    { 
      id: 'lower_back', 
      name: 'Lower Back', 
      position: [0, 0.15, -0.04], 
      scale: [isMale ? 0.42 : 0.37, 0.48, 0.24],
      geometry: 'box', 
      front: false, 
      back: true
    },
    
    // PELVIS
    { 
      id: 'pelvis', 
      name: 'Pelvis', 
      position: [0, -0.25, 0], 
      scale: [isMale ? 0.36 : 0.44, 0.26, 0.22],
      geometry: 'box', 
      front: true, 
      back: true
    },
    
    // === LEFT ARM ===
    { 
      id: 'left_upper_arm', 
      name: 'Left Upper Arm', 
      position: [-0.50, 0.58, 0], 
      scale: [0.14, 0.44, 0.14],
      geometry: 'capsule', 
      front: true, 
      back: true
    },
    
    { 
      id: 'left_forearm', 
      name: 'Left Forearm', 
      position: [-0.50, 0.02, 0], 
      scale: [0.12, 0.40, 0.12],
      geometry: 'capsule', 
      front: true, 
      back: true
    },
    
    { 
      id: 'left_hand', 
      name: 'Left Hand', 
      position: [-0.50, -0.38, 0.06], 
      scale: [0.11, 0.14, 0.13],
      geometry: 'box', 
      front: true, 
      back: true
    },
    
    // === RIGHT ARM ===
    { 
      id: 'right_upper_arm', 
      name: 'Right Upper Arm', 
      position: [0.50, 0.58, 0], 
      scale: [0.14, 0.44, 0.14],
      geometry: 'capsule', 
      front: true, 
      back: true
    },
    
    { 
      id: 'right_forearm', 
      name: 'Right Forearm', 
      position: [0.50, 0.02, 0], 
      scale: [0.12, 0.40, 0.12],
      geometry: 'capsule', 
      front: true, 
      back: true
    },
    
    { 
      id: 'right_hand', 
      name: 'Right Hand', 
      position: [0.50, -0.38, 0.06], 
      scale: [0.11, 0.14, 0.13],
      geometry: 'box', 
      front: true, 
      back: true
    },
    
    // === LEFT LEG ===
    { 
      id: 'left_thigh', 
      name: 'Left Thigh', 
      position: [-0.18, -0.72, 0.02], 
      scale: [0.18, 0.56, 0.18],
      geometry: 'capsule', 
      front: true, 
      back: true
    },
    
    { 
      id: 'left_calf', 
      name: 'Left Calf', 
      position: [-0.18, -1.32, 0], 
      scale: [0.16, 0.50, 0.16],
      geometry: 'capsule', 
      front: true, 
      back: true
    },
    
    { 
      id: 'left_foot', 
      name: 'Left Foot', 
      position: [-0.18, -1.82, 0.10], 
      scale: [0.15, 0.12, 0.24],
      geometry: 'box', 
      front: true, 
      back: true
    },
    
    // === RIGHT LEG ===
    { 
      id: 'right_thigh', 
      name: 'Right Thigh', 
      position: [0.18, -0.72, 0.02], 
      scale: [0.18, 0.56, 0.18],
      geometry: 'capsule', 
      front: true, 
      back: true
    },
    
    { 
      id: 'right_calf', 
      name: 'Right Calf', 
      position: [0.18, -1.32, 0], 
      scale: [0.16, 0.50, 0.16],
      geometry: 'capsule', 
      front: true, 
      back: true
    },
    
    { 
      id: 'right_foot', 
      name: 'Right Foot', 
      position: [0.18, -1.82, 0.10], 
      scale: [0.15, 0.12, 0.24],
      geometry: 'box', 
      front: true, 
      back: true
    },
  ];
};

// Professional internal anatomy matching reference image
const InternalAnatomy: React.FC = () => {
  return (
    <group>
      {/* Glowing spine line - central */}
      <line>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={16}
            array={new Float32Array(
              Array.from({ length: 16 }, (_, i) => [
                0,
                1.30 - (i * 0.14),
                0
              ]).flat()
            )}
            itemSize={3}
          />
        </bufferGeometry>
        <lineBasicMaterial color="#00ffff" linewidth={2} opacity={0.9} />
      </line>

      {/* Ribs - structural lines */}
      {Array.from({ length: 10 }).map((_, i) => {
        const yPos = 0.65 - (i * 0.09);
        const baseScale = 0.20;
        const curveScale = Math.sin(i * 0.4) * 0.08 + baseScale;
        return (
          <line key={`rib-${i}`}>
            <bufferGeometry>
              <bufferAttribute
                attach="attributes-position"
                count={2}
                array={new Float32Array([-curveScale, yPos, 0, curveScale, yPos, 0])}
                itemSize={3}
              />
            </bufferGeometry>
            <lineBasicMaterial color="#0088ff" linewidth={1.5} opacity={0.8} />
          </line>
        );
      })}

      {/* Heart - central glowing organ */}
      <mesh position={[-0.08, 0.58, 0.11]}>
        <octahedronGeometry args={[0.12, 1]} />
        <meshPhongMaterial 
          color="#ff3366" 
          emissive="#ff0055" 
          emissiveIntensity={1.3}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Left Lung - wireframe sphere */}
      <mesh position={[-0.22, 0.55, 0.05]}>
        <sphereGeometry args={[0.14, 10, 10]} />
        <meshPhongMaterial 
          color="#00d9ff" 
          emissive="#0099ff" 
          emissiveIntensity={0.9}
          wireframe={true}
          transparent={true}
          opacity={0.7}
        />
      </mesh>

      {/* Right Lung - wireframe sphere */}
      <mesh position={[0.22, 0.55, 0.05]}>
        <sphereGeometry args={[0.14, 10, 10]} />
        <meshPhongMaterial 
          color="#00d9ff" 
          emissive="#0099ff" 
          emissiveIntensity={0.9}
          wireframe={true}
          transparent={true}
          opacity={0.7}
        />
      </mesh>

      {/* Stomach */}
      <mesh position={[-0.12, 0.10, 0.10]}>
        <sphereGeometry args={[0.10, 10, 10]} />
        <meshPhongMaterial 
          color="#00ffaa" 
          emissive="#00dd88" 
          emissiveIntensity={0.8}
          wireframe={true}
          transparent={true}
          opacity={0.65}
        />
      </mesh>

      {/* Liver */}
      <mesh position={[0.18, 0.28, 0.10]}>
        <boxGeometry args={[0.20, 0.24, 0.14]} />
        <meshPhongMaterial 
          color="#00ffcc" 
          emissive="#00bb99" 
          emissiveIntensity={0.7}
          wireframe={true}
          transparent={true}
          opacity={0.55}
        />
      </mesh>

      {/* Kidneys - both sides */}
      <mesh position={[-0.24, -0.08, 0.08]}>
        <sphereGeometry args={[0.07, 10, 10]} />
        <meshPhongMaterial 
          color="#00ff99" 
          emissive="#00cc77" 
          emissiveIntensity={0.8}
          wireframe={true}
          transparent={true}
          opacity={0.65}
        />
      </mesh>
      
      <mesh position={[0.24, -0.08, 0.08]}>
        <sphereGeometry args={[0.07, 10, 10]} />
        <meshPhongMaterial 
          color="#00ff99" 
          emissive="#00cc77" 
          emissiveIntensity={0.8}
          wireframe={true}
          transparent={true}
          opacity={0.65}
        />
      </mesh>

      {/* Main artery - flowing line */}
      <line>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={10}
            array={new Float32Array(
              Array.from({ length: 10 }, (_, i) => [
                Math.sin(i * 0.45) * 0.05,
                0.58 - (i * 0.10),
                0.08
              ]).flat()
            )}
            itemSize={3}
          />
        </bufferGeometry>
        <lineBasicMaterial color="#ff6699" linewidth={2} opacity={0.9} />
      </line>
    </group>
  );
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
    if (isSelected) return '#00ff88';
    if (isHovered) return '#00ffff';
    return '#00d9ff';
  }, [isHovered, isSelected]);

  const emissiveColor = useMemo(() => {
    if (isSelected) return '#00ff88';
    if (isHovered) return '#0099ff';
    return '#0088dd';
  }, [isHovered, isSelected]);

  return (
    <mesh
      ref={meshRef}
      position={part.position}
      scale={part.scale}
      onPointerOver={(e) => {
        e.stopPropagation();
        onHover(part.id);
      }}
      onPointerOut={() => {
        onHover(null);
      }}
      onClick={(e) => {
        e.stopPropagation();
        onClick(part.id);
      }}
      castShadow
      receiveShadow
    >
      {part.geometry === 'sphere' && (
        <sphereGeometry args={[1, 40, 40]} />
      )}
      {part.geometry === 'capsule' && (
        <capsuleGeometry args={[0.5, 1, 10, 40]} />
      )}
      {part.geometry === 'box' && (
        <boxGeometry args={[1, 1, 1]} />
      )}
      
      <meshPhongMaterial
        color={color}
        emissive={emissiveColor}
        emissiveIntensity={isSelected ? 1.0 : isHovered ? 0.85 : 0.55}
        shininess={100}
        side={THREE.DoubleSide}
        wireframe={false}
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
      
      // Subtle natural breathing
      const breathAmount = Math.sin(timeRef.current * 0.4) * 0.008;
      groupRef.current.position.y = breathAmount;
      
      // Gentle sway
      const swayAmount = Math.sin(timeRef.current * 0.3) * 0.004;
      groupRef.current.position.x = swayAmount;
      
      // Minimal tilt
      const tiltAmount = Math.sin(timeRef.current * 0.25) * 0.006;
      groupRef.current.rotation.z = tiltAmount;
      
      // Smooth rotation for views
      const targetRotation = view === 'back' ? Math.PI : 0;
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        targetRotation,
        0.06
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
      {/* Internal anatomy for front view */}
      {view === 'front' && <InternalAnatomy />}
      
      {/* Body parts */}
      {visibleParts.map((part) => (
        <BodyPartMesh
          key={part.id}
          part={part}
          isHovered={hoveredPart === part.id}
          isSelected={selectedPart === part.id}
          onHover={onHover}
          onClick={onSelect}
        />
      ))}
    </group>
  );
};

interface HumanModel3DProps {
  gender: 'male' | 'female';
  onBodyPartClick: (partId: string, partName: string) => void;
}

const HumanModel3D: React.FC<HumanModel3DProps> = ({
  gender,
  onBodyPartClick,
}) => {
  const [hoveredPart, setHoveredPart] = useState<string | null>(null);
  const [selectedPart, setSelectedPart] = useState<string | null>(null);
  const [view, setView] = useState<'front' | 'back'>('front');
  const bodyParts = useMemo(() => generateBodyStructure(gender), [gender]);

  const handleBodyPartClick = useCallback((partId: string) => {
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

  return (
    <div className="relative w-full h-full bg-gradient-to-b from-blue-950 via-blue-900 to-blue-950 overflow-hidden">
      <Canvas
        camera={{ position: [0, 0.2, 3.5], fov: 38 }}
        style={{ background: 'linear-gradient(135deg, #0c1a4d 0%, #1a3a6d 50%, #0c1a4d 100%)' }}
        dpr={[1, 2]}
        gl={{ 
          antialias: true, 
          alpha: true,
          outputColorSpace: THREE.SRGBColorSpace,
        }}
      >
        {/* Professional medical X-ray lighting */}
        <ambientLight intensity={0.28} color="#0055cc" />
        
        {/* Main front light - cyan glow */}
        <directionalLight 
          position={[2.2, 2.8, 3.5]} 
          intensity={2.3} 
          color="#00d9ff"
        />
        
        {/* Fill light - blue */}
        <directionalLight 
          position={[-2.5, 2.5, -2]} 
          intensity={1.4} 
          color="#0088ff" 
        />
        
        {/* Rim light - cyan */}
        <directionalLight 
          position={[4, 1.5, 0]} 
          intensity={1.1} 
          color="#00ffff" 
        />

        {/* Glow point lights for professional effect */}
        <pointLight position={[0, 0, 4]} intensity={1.8} color="#00ffff" distance={12} decay={2} />
        <pointLight position={[-1.8, 0, 3]} intensity={1.0} color="#0088ff" distance={10} decay={2} />
        <pointLight position={[1.8, 0, 3]} intensity={1.0} color="#0088ff" distance={10} decay={2} />

        <Suspense fallback={null}>
          <HumanBody
            gender={gender}
            hoveredPart={hoveredPart}
            selectedPart={selectedPart}
            onHover={setHoveredPart}
            onSelect={handleBodyPartClick}
            view={view}
            bodyParts={bodyParts}
          />
        </Suspense>
      </Canvas>

      {/* View Controls - responsive positioning */}
      <div className="absolute bottom-4 md:bottom-6 left-1/2 transform -translate-x-1/2 flex gap-2 md:gap-3 z-20">
        <button
          onClick={() => setView('front')}
          className={`px-4 md:px-6 py-2 rounded-full font-semibold text-sm md:text-base transition-all ${
            view === 'front'
              ? 'bg-blue-600 text-white shadow-lg'
              : 'bg-white text-gray-700 hover:bg-gray-100'
          }`}
        >
          Front View
        </button>
        <button
          onClick={() => setView('back')}
          className={`px-4 md:px-6 py-2 rounded-full font-semibold text-sm md:text-base transition-all ${
            view === 'back'
              ? 'bg-blue-600 text-white shadow-lg'
              : 'bg-white text-gray-700 hover:bg-gray-100'
          }`}
        >
          Back View
        </button>
      </div>

      {/* Hovered Part Label - responsive */}
      {hoveredPartName && (
        <div className="absolute top-4 right-4 bg-blue-600/90 text-white px-3 md:px-4 py-1.5 md:py-2 rounded-lg backdrop-blur-sm font-semibold text-xs md:text-sm">
          {hoveredPartName}
        </div>
      )}

      {/* Instructions - responsive */}
      <div className="absolute top-4 left-4 text-gray-300 text-xs md:text-sm font-medium">
        Click body parts to assess
      </div>
    </div>
  );
};

export default HumanModel3D;
