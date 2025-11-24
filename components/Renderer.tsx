
import React, { useRef, useEffect } from 'react';
import { RenderConfig, AudioData, Particle } from '../types';

interface RendererProps {
  config: RenderConfig;
  audioData: AudioData;
  isBroadcastMode: boolean;
  onExitBroadcast: () => void;
  cameraId: string;
}

const Renderer: React.FC<RendererProps> = ({ config, audioData, isBroadcastMode, onExitBroadcast, cameraId }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const animationRef = useRef<number>(0);
  const streamRef = useRef<MediaStream | null>(null);
  
  // Grid System State
  const particlesRef = useRef<Particle[]>([]);
  const prevFrameDataRef = useRef<Uint8ClampedArray | null>(null);
  const colsRef = useRef(0);
  const rowsRef = useRef(0);

  // Handle ESC key to exit broadcast
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isBroadcastMode) {
        onExitBroadcast();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isBroadcastMode, onExitBroadcast]);

  // Webcam Setup
  useEffect(() => {
    let isMounted = true;

    const startVideo = async () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }

      try {
        const constraints: MediaStreamConstraints = {
          video: { 
            width: { ideal: 1280 },
            height: { ideal: 720 },
            frameRate: { ideal: 30 },
            deviceId: cameraId ? { exact: cameraId } : undefined
          } 
        };

        const stream = await navigator.mediaDevices.getUserMedia(constraints);
        if (!isMounted) {
            stream.getTracks().forEach(t => t.stop());
            return;
        }

        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          try { await videoRef.current.play(); } catch (e) {}
        }
      } catch (err) {
        console.error("Camera error:", err);
        // Fallback
        try {
            const fallback = await navigator.mediaDevices.getUserMedia({ video: true });
            if (isMounted && videoRef.current) {
                streamRef.current = fallback;
                videoRef.current.srcObject = fallback;
                videoRef.current.play();
            }
        } catch(e) {}
      }
    };
    
    startVideo();

    return () => {
      isMounted = false;
      if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());
    };
  }, [cameraId]);

  // Initialize Particle Grid
  const initGrid = (width: number, height: number, pixelSize: number) => {
    const cols = Math.floor(width / pixelSize);
    const rows = Math.floor(height / pixelSize);
    
    // Only re-init if grid dimensions change to preserve physics state if possible
    if (cols === colsRef.current && rows === rowsRef.current && particlesRef.current.length > 0) return;

    colsRef.current = cols;
    rowsRef.current = rows;
    
    const newParticles: Particle[] = [];
    
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const posX = x * pixelSize + pixelSize / 2;
        const posY = y * pixelSize + pixelSize / 2;
        
        newParticles.push({
          x: posX,
          y: posY,
          originX: posX,
          originY: posY,
          vx: 0,
          vy: 0,
          color: 'rgb(0,0,0)',
          active: false
        });
      }
    }
    particlesRef.current = newParticles;
    prevFrameDataRef.current = null; // Reset motion diff buffer
  };

  const draw = () => {
    const canvas = canvasRef.current;
    const video = videoRef.current;
    if (!canvas || !video || video.readyState < 2) {
      animationRef.current = requestAnimationFrame(draw);
      return;
    }

    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    // Maintain aspect ratio
    if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      // Force re-init on resize
      colsRef.current = 0; 
    }

    // Initialize Grid if settings changed
    initGrid(canvas.width, canvas.height, config.pixelSize);

    // 1. Draw video to a small offscreen canvas to get pixel data efficiently
    // We only need 1 pixel per particle
    const cols = colsRef.current;
    const rows = rowsRef.current;
    const w = canvas.width;
    const h = canvas.height;

    // Use a temporary canvas to scale down the video to our grid size
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = cols;
    tempCanvas.height = rows;
    const tempCtx = tempCanvas.getContext('2d');
    if (!tempCtx) return;

    // Mirror the video horizontally
    tempCtx.translate(cols, 0);
    tempCtx.scale(-1, 1);
    tempCtx.drawImage(video, 0, 0, cols, rows);
    
    const frameData = tempCtx.getImageData(0, 0, cols, rows).data;
    
    // 2. Motion Detection & Physics Loop
    const particles = particlesRef.current;
    const threshold = config.sensitivity * 255 * 3; // RGB sum threshold
    
    // Clear Screen
    ctx.fillStyle = '#050505';
    ctx.fillRect(0, 0, w, h);

    const bassKick = audioData.bass > 200 ? 5 : 0;

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const r = frameData[i * 4];
      const g = frameData[i * 4 + 1];
      const b = frameData[i * 4 + 2];
      
      // Update Color
      p.color = `rgb(${r},${g},${b})`;

      // Calculate Motion
      let isMoving = false;
      if (prevFrameDataRef.current) {
        const pr = prevFrameDataRef.current[i * 4];
        const pg = prevFrameDataRef.current[i * 4 + 1];
        const pb = prevFrameDataRef.current[i * 4 + 2];
        
        const diff = Math.abs(r - pr) + Math.abs(g - pg) + Math.abs(b - pb);
        if (diff > threshold) {
          isMoving = true;
        }
      }

      // Physics Logic
      if (isMoving) {
        p.active = true;
        
        // When moving, particles get chaotic
        // Random direction + slight push away from center of movement (simplified as random here)
        const angle = Math.random() * Math.PI * 2;
        const force = config.explosionForce + (audioData.bass / 255);
        
        p.vx += Math.cos(angle) * force;
        p.vy += Math.sin(angle) * force;
        
        // Z-Index illusion: Bright particles pop out more
        const bright = (r + g + b) / 765;
        p.vx += (Math.random() - 0.5) * bright * 5; 
      } else {
        p.active = false;
      }

      // Apply Spring force back to Origin
      const dx = p.originX - p.x;
      const dy = p.originY - p.y;
      
      // Spring stiffness
      p.vx += dx * config.returnSpeed;
      p.vy += dy * config.returnSpeed;

      // Friction
      p.vx *= config.friction;
      p.vy *= config.friction;

      // Update Position
      p.x += p.vx;
      p.y += p.vy;

      // Draw
      const size = config.pixelSize * config.scale;
      
      // Dynamic sizing based on audio/velocity
      const speed = Math.abs(p.vx) + Math.abs(p.vy);
      const dynamicSize = p.active ? size * (0.5 + speed * 0.1) : size;

      ctx.fillStyle = p.color;
      
      if (config.visualStyle === 'DIGITAL') {
        // Squares
        ctx.fillRect(p.x - dynamicSize / 2, p.y - dynamicSize / 2, dynamicSize, dynamicSize);
      } else if (config.visualStyle === 'QUANTUM') {
        // Circles
        ctx.beginPath();
        ctx.arc(p.x, p.y, dynamicSize / 2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Matrix / Glitch style
        // Only draw if active or bright
        if (p.active || (r+g+b) > 100) {
            ctx.fillRect(p.x - size/4, p.y - size/2, size/2, size);
        }
      }
    }

    // Save current frame for next loop's diff
    // We must clone the data because ImageData is a reference to the canvas buffer which changes
    prevFrameDataRef.current = new Uint8ClampedArray(frameData);

    animationRef.current = requestAnimationFrame(draw);
  };

  useEffect(() => {
    animationRef.current = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(animationRef.current);
  }, [config, audioData]);

  return (
    <div className={`relative w-full h-full flex items-center justify-center bg-black ${isBroadcastMode ? 'cursor-none' : ''}`}>
      <video ref={videoRef} className="hidden" muted playsInline />
      <canvas 
        ref={canvasRef} 
        className="block"
      />
    </div>
  );
};

export default Renderer;
