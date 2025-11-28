import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { generateGeometry } from '../utils/geometry';
import { AppState } from '../types';

interface ParticleSystemProps {
  appState: AppState;
}

const ParticleSystem: React.FC<ParticleSystemProps> = ({ appState }) => {
  const pointsRef = useRef<THREE.Points>(null);
  
  // Current positions of particles
  const particles = useMemo(() => {
    const geometry = new THREE.BufferGeometry();
    const count = 6000;
    const positions = new Float32Array(count * 3);
    // Initialize scattered
    for(let i=0; i<count*3; i++) {
        positions[i] = (Math.random() - 0.5) * 15;
    }
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geometry;
  }, []);

  // Target positions based on selected shape
  const targetPositions = useMemo(() => {
    return generateGeometry(appState.currentShape);
  }, [appState.currentShape]);

  // Animation Loop
  useFrame((state) => {
    if (!pointsRef.current) return;
    
    const geom = pointsRef.current.geometry;
    const positionAttr = geom.getAttribute('position') as THREE.BufferAttribute;
    const positions = positionAttr.array as Float32Array;

    // Smooth the interaction strength for less jitter
    const strength = appState.interactionStrength;
    
    // 1. DYNAMIC ROTATION
    // Spin much faster when compressed (Conservation of angular momentum effect)
    const baseRotation = 0.001;
    const extraRotation = strength * 0.05; 
    pointsRef.current.rotation.y += baseRotation + extraRotation;
    
    // Tilt based on interaction
    if (appState.handDetected) {
         const targetZ = (strength - 0.5) * 0.5;
         pointsRef.current.rotation.z = THREE.MathUtils.lerp(pointsRef.current.rotation.z, targetZ, 0.1);
    }

    // 2. SCALE CALCULATION
    // Dramatic Range: 
    // Open Hand (0.0) -> 2.0x Scale (Expanded)
    // Closed Hand (1.0) -> 0.1x Scale (Compressed)
    const targetScale = 2.0 - (Math.pow(strength, 0.6) * 1.95); 

    for (let i = 0; i < positions.length; i += 3) {
      let tx = targetPositions[i] * targetScale;
      let ty = targetPositions[i+1] * targetScale;
      let tz = targetPositions[i+2] * targetScale;

      let cx = positions[i];
      let cy = positions[i+1];
      let cz = positions[i+2];

      if (appState.handDetected) {
         // 3. DIFFUSION (When Open)
         // When strength is low, particles drift away from their target shape
         // using deterministic noise so they form a "cloud" rather than flickering static
         if (strength < 0.4) {
             const diffusionIntensity = (0.4 - strength) * 2.5; // Scale up effect
             // Deterministic random based on index
             const noiseX = Math.sin(i * 0.1) * diffusionIntensity;
             const noiseY = Math.cos(i * 0.2) * diffusionIntensity;
             const noiseZ = Math.sin(i * 0.3) * diffusionIntensity;
             
             tx += noiseX;
             ty += noiseY;
             tz += noiseZ;
         }

         // 4. VIBRATION (When Closed)
         // High frequency jitter to simulate tension/energy
         if (strength > 0.7) {
             const jitter = (strength - 0.7) * 0.3;
             tx += (Math.random() - 0.5) * jitter;
             ty += (Math.random() - 0.5) * jitter;
             tz += (Math.random() - 0.5) * jitter;
         }
      }

      // 5. MOVEMENT SPEED
      // Move faster when interacting (High strength = Snappy)
      // Slower when floating (Low strength = Floaty)
      const lerpSpeed = 0.03 + (strength * 0.15);
      
      positions[i] += (tx - cx) * lerpSpeed;
      positions[i+1] += (ty - cy) * lerpSpeed;
      positions[i+2] += (tz - cz) * lerpSpeed;
    }

    positionAttr.needsUpdate = true;
  });

  return (
    <points ref={pointsRef} geometry={particles}>
      <pointsMaterial
        size={0.08}
        color={appState.particleColor}
        transparent
        opacity={0.8}
        sizeAttenuation={true}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
};

export default ParticleSystem;