import React from 'react';
import { AppState, ShapeType } from '../types';
import { 
  Heart, 
  Flower2, 
  Globe2, 
  User, 
  Sparkles, 
  Circle,
  Maximize2
} from 'lucide-react';

interface UIOverlayProps {
  appState: AppState;
  setAppState: React.Dispatch<React.SetStateAction<AppState>>;
}

const UIOverlay: React.FC<UIOverlayProps> = ({ appState, setAppState }) => {
  
  const handleShapeChange = (shape: ShapeType) => {
    setAppState(prev => ({ ...prev, currentShape: shape }));
  };

  const handleColorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setAppState(prev => ({ ...prev, particleColor: e.target.value }));
  };
  
  const toggleFullscreen = () => {
      if (!document.fullscreenElement) {
          document.documentElement.requestFullscreen();
      } else {
          if (document.exitFullscreen) {
            document.exitFullscreen(); 
          }
      }
  };

  const shapes = [
    { type: ShapeType.HEART, icon: <Heart size={20} />, label: "Heart" },
    { type: ShapeType.FLOWER, icon: <Flower2 size={20} />, label: "Flower" },
    { type: ShapeType.SATURN, icon: <Globe2 size={20} />, label: "Saturn" },
    { type: ShapeType.BUDDHA, icon: <User size={20} />, label: "Zen Figure" },
    { type: ShapeType.FIREWORKS, icon: <Sparkles size={20} />, label: "Burst" },
    { type: ShapeType.SPHERE, icon: <Circle size={20} />, label: "Sphere" },
  ];

  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-6">
      
      {/* Header */}
      <div className="flex justify-between items-start pointer-events-auto">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tighter drop-shadow-md">Zen Particles</h1>
          <p className="text-white/60 text-sm mt-1">
            <span className="inline-block w-2 h-2 rounded-full bg-green-500 mr-2 animate-pulse"></span>
            Show your hand to control
          </p>
        </div>
        <button 
            onClick={toggleFullscreen}
            className="p-2 bg-white/10 hover:bg-white/20 rounded-full text-white transition-colors backdrop-blur-md"
        >
            <Maximize2 size={24} />
        </button>
      </div>

      {/* Interaction Status Indicator */}
      <div className="absolute top-6 left-1/2 -translate-x-1/2 flex items-center gap-4">
        <div className={`
          px-4 py-2 rounded-full backdrop-blur-md border border-white/10 transition-all duration-300
          ${appState.handDetected ? 'bg-indigo-500/30 text-white' : 'bg-black/30 text-white/40'}
        `}>
          {appState.handDetected 
            ? `Hand Detected: ${(appState.interactionStrength * 100).toFixed(0)}% Close`
            : "No Hand Detected"}
        </div>
      </div>

      {/* Controls Container */}
      <div className="pointer-events-auto bg-black/40 backdrop-blur-xl border border-white/10 rounded-2xl p-4 w-full max-w-2xl mx-auto mb-4 flex flex-col md:flex-row gap-6 items-center shadow-2xl">
        
        {/* Shape Selectors */}
        <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0 w-full md:w-auto scrollbar-hide">
          {shapes.map((item) => (
            <button
              key={item.type}
              onClick={() => handleShapeChange(item.type)}
              className={`
                flex flex-col items-center justify-center p-3 rounded-xl min-w-[80px] transition-all duration-200
                ${appState.currentShape === item.type 
                  ? 'bg-white text-black scale-105 shadow-lg' 
                  : 'bg-white/5 text-white hover:bg-white/10 hover:scale-105'}
              `}
            >
              <div className="mb-1">{item.icon}</div>
              <span className="text-xs font-medium">{item.label}</span>
            </button>
          ))}
        </div>

        <div className="h-10 w-[1px] bg-white/10 hidden md:block"></div>

        {/* Color Picker */}
        <div className="flex items-center gap-3 w-full md:w-auto">
          <label className="text-white text-sm font-medium whitespace-nowrap">Color</label>
          <div className="relative flex-1">
            <input
              type="color"
              value={appState.particleColor}
              onChange={handleColorChange}
              className="w-full h-10 rounded-lg cursor-pointer border-none bg-transparent"
            />
          </div>
        </div>

      </div>
    </div>
  );
};

export default UIOverlay;
