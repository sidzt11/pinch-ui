import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, Sparkles, PerspectiveCamera, Edges } from '@react-three/drei';
import * as THREE from 'three';
import useStore from '../store/useStore';

const Block: React.FC = () => {
  const groupRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const leftPlateRef = useRef<THREE.Mesh>(null);
  const rightPlateRef = useRef<THREE.Mesh>(null);
  const emberParticlesRef = useRef<any>(null);
  const voltParticlesRef = useRef<any>(null);

  useFrame((_, delta) => {
    const progress = useStore.getState().compressionProgress;
    const scaleX = 1 - (progress / 100) * 0.85;

    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.35;
      groupRef.current.rotation.z += delta * 0.1;
    }

    if (coreRef.current) {
      coreRef.current.scale.set(scaleX, 1, 1);
      if (coreRef.current.material instanceof THREE.MeshStandardMaterial) {
        coreRef.current.material.emissiveIntensity = (progress / 100) * 0.75;
      }
    }

    const plateOffset = 1.32 * scaleX;
    if (leftPlateRef.current) {
      leftPlateRef.current.position.x = -plateOffset;
    }
    if (rightPlateRef.current) {
      rightPlateRef.current.position.x = plateOffset;
    }

    if (emberParticlesRef.current) {
      emberParticlesRef.current.count = 20 + Math.floor(progress * 0.6);
    }
    if (voltParticlesRef.current) {
      voltParticlesRef.current.visible = progress > 55;
      if (voltParticlesRef.current.visible) {
        voltParticlesRef.current.count = Math.floor(progress * 0.8);
      }
    }
  });

  return (
    <>
      <PerspectiveCamera makeDefault position={[0, 0, 8]} />
      <ambientLight intensity={0.45} color="#F4EFE6" />
      <pointLight position={[10, 8, 10]} intensity={2.4} color="#FF4D1C" />
      <pointLight position={[-10, -8, -8]} intensity={1.1} color="#D4FF3F" />
      <directionalLight position={[0, 6, 4]} intensity={1.3} color="#F4EFE6" />

      <Float speed={1.5} rotationIntensity={0.3} floatIntensity={0.25}>
        <group ref={groupRef}>
          {/* Machined Basalt Monolith Core */}
          <mesh ref={coreRef}>
            <boxGeometry args={[2.4, 2.4, 2.4]} />
            <meshStandardMaterial
              color="#171513"
              metalness={0.85}
              roughness={0.35}
              emissive="#FF4D1C"
              emissiveIntensity={0.08}
            />
            <Edges scale={1} threshold={15} color="#FF4D1C" />
          </mesh>

          {/* Left Machined Tungsten Clamping Plate */}
          <mesh ref={leftPlateRef} position={[-1.32, 0, 0]}>
            <boxGeometry args={[0.18, 2.65, 2.65]} />
            <meshStandardMaterial color="#2B2724" metalness={0.85} roughness={0.35} />
            <Edges scale={1} threshold={15} color="#9C9488" />
          </mesh>

          {/* Right Machined Tungsten Clamping Plate */}
          <mesh ref={rightPlateRef} position={[1.32, 0, 0]}>
            <boxGeometry args={[0.18, 2.65, 2.65]} />
            <meshStandardMaterial color="#2B2724" metalness={0.85} roughness={0.35} />
            <Edges scale={1} threshold={15} color="#9C9488" />
          </mesh>

          {/* Outer Caliper Reference Cage */}
          <mesh>
            <boxGeometry args={[2.52, 2.52, 2.52]} />
            <meshBasicMaterial color="#5E5850" wireframe transparent opacity={0.18} />
          </mesh>
        </group>
      </Float>

      {/* Subtle Vermilion Ember Dust */}
      <Sparkles
        ref={emberParticlesRef}
        count={25}
        scale={[5, 2.6, 3.5]}
        size={1.6}
        speed={0.45}
        color="#FF4D1C"
        opacity={0.65}
      />

      {/* High-Pressure Volt Micro-Particles */}
      <Sparkles
        ref={voltParticlesRef}
        count={0}
        scale={[3.2, 2.2, 2.8]}
        size={2.2}
        speed={1.8}
        color="#D4FF3F"
        visible={false}
      />
    </>
  );
};

export default Block;
