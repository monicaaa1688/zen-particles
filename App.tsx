import React, { useState, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Stars } from '@react-three/drei';
import ParticleSystem from './components/ParticleSystem';
import HandController from './components/HandController';
import UIOverlay from './components/UIOverlay';
import { AppState, ShapeType } from './types';

function App() {
  const [appState, setAppState] = useState<AppState>({
    currentShape: ShapeType.HEART,
    particleColor: '#ff0066',
    particleCount: 6000,
    interactionStrength: 0,
    handDetected: false
  });

  const handleInteractionUpdate = (detected: boolean, strength: number) => {
    setAppState(prev => ({
      ...prev,
      handDetected: detected,
      interactionStrength: strength
    }));
  };

  return (
    <div className="relative w-full h-screen bg-gradient-to-br from-gray-900 via-black to-slate-900 overflow-hidden">
      
      {/* 3D Scene */}
      <div className="absolute inset-0 z-0">
        <Canvas camera={{ position: [0, 0, 8], fov: 60 }}>
          <Suspense fallback={null}>
            <color attach="background" args={['#050505']} />
            
            <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
            
            <ambientLight intensity={0.5} />
            <pointLight position={[10, 10, 10]} intensity={1} />
            
            <ParticleSystem appState={appState} />
            
            <OrbitControls 
              enableZoom={true} 
              enablePan={false} 
              autoRotate={!appState.handDetected} 
              autoRotateSpeed={0.5}
            />
          </Suspense>
        </Canvas>
      </div>

      {/* Logic & UI Layers */}
      <HandController onInteractionUpdate={handleInteractionUpdate} />
      <UIOverlay appState={appState} setAppState={setAppState} />
      
    </div>
  );
}

export default App;
