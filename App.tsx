import React, { useState, Suspense, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Preload, OrbitControls } from '@react-three/drei';
import { EffectComposer, Vignette } from '@react-three/postprocessing';
import * as POST from '@react-three/postprocessing';
import { MathUtils } from 'three';
import { X } from 'lucide-react';

import { CosmicBackground } from './components/CosmicBackground';
import { TreeSystem } from './components/TreeSystem';
import { UI } from './components/UI';
import { GestureController } from './components/GestureController';
import { UploadedImage } from './types';
// Ensure global JSX augmentation is applied
import './types';

// Workaround for Bloom and Noise missing from postprocessing types
const Bloom = (POST as any).Bloom;
const Noise = (POST as any).Noise;

interface SceneContentProps {
    images: UploadedImage[];
    gestureState: { isOpen: boolean; swipeVelocity: number };
    onImageSelect: (img: UploadedImage) => void;
}

const SceneContent: React.FC<SceneContentProps> = ({ 
    images, 
    gestureState, 
    onImageSelect 
}) => {
    const expansionRef = useRef(0);
    const velocityRef = useRef(0.2);
    
    useFrame((state, delta) => {
        const targetExpansion = gestureState.isOpen ? 1.0 : 0.0;
        // Use named MathUtils import
        expansionRef.current = MathUtils.lerp(expansionRef.current, targetExpansion, Math.min(delta * 2.5, 0.1));

        const idleSpeed = 0.2;
        if (Math.abs(gestureState.swipeVelocity) > 0.01) {
             velocityRef.current += gestureState.swipeVelocity * 0.08; 
        }
        velocityRef.current = MathUtils.lerp(velocityRef.current, idleSpeed, Math.min(delta * 1.5, 0.1));
    });

    return (
        <group position={[0, -5, 0]}>
             <TreeSystem 
                images={images} 
                expansionLevel={expansionRef.current} 
                rotationVelocity={velocityRef.current}
                onImageSelect={onImageSelect}
             />
        </group>
    );
};

function App() {
  const [images, setImages] = useState<UploadedImage[]>([]);
  const [selectedImage, setSelectedImage] = useState<UploadedImage | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  
  const [isRunning, setIsRunning] = useState(true);
  const [gestureState, setGestureState] = useState({ isOpen: false, swipeVelocity: 0 });

  const handleUpload = (newImages: UploadedImage[]) => {
    setImages(prev => [...prev, ...newImages]);
  };

  return (
    <div className="relative w-full h-screen bg-[#050210] overflow-hidden">
      
      <GestureController 
        onGestureChange={setGestureState} 
        isRunning={isRunning} 
        onError={setCameraError}
      />

      <Canvas
        camera={{ position: [0, 8, 32], fov: 40 }}
        gl={{ antialias: false, powerPreference: "high-performance", stencil: false, depth: true }}
        dpr={[1, 1.5]} 
      >
        <Suspense fallback={null}>
          <CosmicBackground />
          <SceneContent 
            images={images} 
            gestureState={gestureState} 
            onImageSelect={setSelectedImage}
          />

          <ambientLight intensity={0.6} />
          <pointLight position={[10, 10, 10]} intensity={1.5} color="#fff" />
          
          <OrbitControls 
            enablePan={false}
            enableZoom={true}
            enableRotate={true}
            minDistance={15}
            maxDistance={50}
            minPolarAngle={Math.PI / 6}
            maxPolarAngle={Math.PI / 1.8}
            rotateSpeed={0.8}
          />

          <EffectComposer enableNormalPass={false} multisampling={0}>
            {Bloom && <Bloom luminanceThreshold={0.5} mipmapBlur intensity={1.5} radius={0.4} />}
            {Noise && <Noise opacity={0.03} />}
            <Vignette eskil={false} offset={0.15} darkness={1.2} />
          </EffectComposer>
          
          <Preload all />
        </Suspense>
      </Canvas>

      <UI 
        onImagesUploaded={handleUpload} 
        imageCount={images.length} 
        isRunning={isRunning}
        onToggleRun={() => setIsRunning(!isRunning)}
        cameraError={cameraError}
      />

      {/* Image Modal */}
      {selectedImage && (
          <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-xl p-4 sm:p-8" onClick={() => setSelectedImage(null)}>
              <div className="relative max-w-full sm:max-w-3xl max-h-[85vh] p-1 bg-white/10 rounded-3xl border border-white/20 shadow-[0_0_50px_rgba(0,0,0,1)] overflow-hidden" onClick={e => e.stopPropagation()}>
                  <button 
                    onClick={() => setSelectedImage(null)}
                    className="absolute top-4 right-4 z-10 bg-white/10 hover:bg-white/30 text-white p-2.5 rounded-full backdrop-blur-md transition-all shadow-lg active:scale-90"
                  >
                      <X size={20} />
                  </button>
                  <img 
                    src={selectedImage.url} 
                    alt="Memory" 
                    className="max-w-full max-h-[80vh] rounded-2xl object-contain shadow-2xl"
                  />
                  <div className="py-4 text-center text-zinc-400 font-serif italic text-xs tracking-widest uppercase">
                    Captured Memory Fragment
                  </div>
              </div>
          </div>
      )}
    </div>
  );
}

export default App;