import React, { useEffect, useRef, useState } from 'react';
import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';

interface GestureControllerProps {
  onGestureChange: (state: { isOpen: boolean; swipeVelocity: number }) => void;
  isRunning: boolean;
  onError: (msg: string) => void;
}

export const GestureController: React.FC<GestureControllerProps> = ({ onGestureChange, isRunning, onError }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const lastVideoTime = useRef(-1);
  const handLandmarker = useRef<HandLandmarker | null>(null);
  const requestRef = useRef<number>(0);
  const [modelLoaded, setModelLoaded] = useState(false);
  
  const [cameraActive, setCameraActive] = useState(false);
  const previousHandX = useRef<number | null>(null);
  const isExpandedRef = useRef(false);

  // 1. Initialize Model immediately but cautiously
  useEffect(() => {
    let active = true;
    const initMediaPipe = async () => {
      try {
        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm"
        );
        const landmarker = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task",
            delegate: "GPU"
          },
          runningMode: "VIDEO",
          numHands: 1
        });
        if (active) {
          handLandmarker.current = landmarker;
          setModelLoaded(true);
        }
      } catch (error) {
        console.error("MediaPipe Init Error:", error);
        if (active) onError("AI Model Failed to Load");
      }
    };

    initMediaPipe();
    return () => { 
      active = false;
      stopCamera();
    };
  }, []);

  // 2. Handle Running State
  useEffect(() => {
    if (isRunning && modelLoaded) {
      startCamera();
    } else {
      stopCamera();
    }
  }, [isRunning, modelLoaded]);

  const startCamera = async () => {
    if (!videoRef.current) return;
    try {
      // Use efficient constraints for mobile
      const constraints = { 
        video: { 
          facingMode: "user",
          width: { ideal: 640 },
          height: { ideal: 480 }
        } 
      };
      
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.onloadedmetadata = () => {
          videoRef.current?.play();
          setCameraActive(true);
          requestRef.current = requestAnimationFrame(predictWebcam);
        };
      }
    } catch (err: any) {
      const errorMsg = err.name === 'NotAllowedError' ? 'Permission Denied' : 'Access Failed';
      onError(errorMsg);
      setCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
      tracks.forEach(t => t.stop());
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
    if (requestRef.current) cancelAnimationFrame(requestRef.current);
    
    previousHandX.current = null;
    isExpandedRef.current = false;
    onGestureChange({ isOpen: false, swipeVelocity: 0 });
  };

  const predictWebcam = () => {
    if (!handLandmarker.current || !videoRef.current || !videoRef.current.srcObject) return;

    const video = videoRef.current;
    if (video.readyState === video.HAVE_ENOUGH_DATA && video.currentTime !== lastVideoTime.current) {
      lastVideoTime.current = video.currentTime;
      try {
        const results = handLandmarker.current.detectForVideo(video, performance.now());
        processResults(results);
      } catch (e) {
        // Silently handle occasional frame drop
      }
    }
    requestRef.current = requestAnimationFrame(predictWebcam);
  };

  const processResults = (results: any) => {
    let swipeVel = 0;
    let newIsOpenState = isExpandedRef.current;

    if (results.landmarks && results.landmarks.length > 0) {
      const landmarks = results.landmarks[0];
      const wrist = landmarks[0];
      const tips = [8, 12, 16, 20];
      let extendedFingers = 0;

      const getDist = (a: any, b: any) => Math.hypot(a.x - b.x, a.y - b.y);

      tips.forEach((tipIdx) => {
          const pipIdx = tipIdx - 2;
          const distTip = getDist(landmarks[tipIdx], wrist);
          const distPip = getDist(landmarks[pipIdx], wrist);
          if (distTip > distPip * 1.15) extendedFingers++;
      });

      if (extendedFingers >= 3) newIsOpenState = true;
      else if (extendedFingers <= 1) newIsOpenState = false;

      const currentX = wrist.x;
      if (previousHandX.current !== null) {
        const delta = currentX - previousHandX.current;
        if (Math.abs(delta) > 0.003) swipeVel = delta * 40;
      }
      previousHandX.current = currentX;
    } else {
        previousHandX.current = null;
    }

    if (newIsOpenState !== isExpandedRef.current || Math.abs(swipeVel) > 0) {
      isExpandedRef.current = newIsOpenState;
      onGestureChange({ isOpen: newIsOpenState, swipeVelocity: swipeVel });
    }
  };

  return (
    <video 
      id="gesture-video"
      ref={videoRef} 
      autoPlay 
      playsInline
      muted
      style={{ display: (cameraActive && isRunning) ? 'block' : 'none' }}
    />
  );
};