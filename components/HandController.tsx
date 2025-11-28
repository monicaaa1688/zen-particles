import React, { useEffect, useRef, useState } from 'react';
import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';

interface HandControllerProps {
  onInteractionUpdate: (detected: boolean, strength: number) => void;
}

const HandController: React.FC<HandControllerProps> = ({ onInteractionUpdate }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [loading, setLoading] = useState(true);
  const lastVideoTimeRef = useRef(-1);
  const requestRef = useRef<number>(0);
  const landmarkerRef = useRef<HandLandmarker | null>(null);

  useEffect(() => {
    let mounted = true;

    const setupMediaPipe = async () => {
      try {
        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.0/wasm"
        );
        
        if (!mounted) return;

        const landmarker = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: `https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task`,
            delegate: "GPU"
          },
          runningMode: "VIDEO",
          numHands: 1
        });

        landmarkerRef.current = landmarker;
        setLoading(false);
        startWebcam();
      } catch (error) {
        console.error("Error loading MediaPipe:", error);
        setLoading(false);
      }
    };

    setupMediaPipe();

    return () => {
      mounted = false;
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
      cancelAnimationFrame(requestRef.current);
      landmarkerRef.current?.close();
    };
  }, []);

  const startWebcam = async () => {
    if (!navigator.mediaDevices?.getUserMedia) return;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: "user" }
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.addEventListener('loadeddata', predictWebcam);
      }
    } catch (err) {
      console.error("Webcam access denied:", err);
    }
  };

  const predictWebcam = () => {
    const video = videoRef.current;
    const landmarker = landmarkerRef.current;

    if (video && landmarker) {
      const now = performance.now();
      if (video.currentTime !== lastVideoTimeRef.current) {
        lastVideoTimeRef.current = video.currentTime;
        const results = landmarker.detectForVideo(video, now);
        
        processResults(results);
      }
    }
    requestRef.current = requestAnimationFrame(predictWebcam);
  };

  const processResults = (results: any) => {
    if (results.landmarks && results.landmarks.length > 0) {
      // Get the first hand
      const landmarks = results.landmarks[0];
      
      // Calculate "Openness" or "Pinch"
      // Tip of Thumb: 4, Tip of Index: 8
      const thumbTip = landmarks[4];
      const indexTip = landmarks[8];
      
      // Calculate distance between thumb and index finger
      const dx = thumbTip.x - indexTip.x;
      const dy = thumbTip.y - indexTip.y;
      const dz = thumbTip.z - indexTip.z; 
      
      const distance = Math.sqrt(dx*dx + dy*dy + dz*dz);
      
      // Thresholds Adjustment:
      // Wider range to make 0 (Open) and 1 (Closed) easier to hit.
      // 0.02 is a very tight pinch.
      // 0.25 is a comfortable open L-shape.
      const minD = 0.02;
      const maxD = 0.25;
      
      const clamped = Math.max(minD, Math.min(distance, maxD));
      
      // Invert: Small distance = High strength (1.0), Large distance = Low strength (0.0)
      let strength = 1 - ((clamped - minD) / (maxD - minD));
      
      onInteractionUpdate(true, strength);
    } else {
      onInteractionUpdate(false, 0);
    }
  };

  return (
    <div className="fixed bottom-4 left-4 z-50 w-32 h-24 rounded-lg overflow-hidden border-2 border-white/20 shadow-lg bg-black">
        {loading && (
             <div className="absolute inset-0 flex items-center justify-center text-xs text-white/70 bg-gray-900">
                 Loading AI...
             </div>
        )}
      <video
        ref={videoRef}
        className="w-full h-full object-cover transform scale-x-[-1]" // Mirror
        autoPlay
        playsInline
        muted
      />
      <div className="absolute bottom-1 left-0 right-0 text-[10px] text-center text-white bg-black/50">
        Camera Feed
      </div>
    </div>
  );
};

export default HandController;