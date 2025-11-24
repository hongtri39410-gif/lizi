
import React, { useState, useEffect } from 'react';
import Renderer from './components/Renderer';
import ControlPanel from './components/ControlPanel';
import AudioControl from './components/AudioControl';
import { RenderConfig, AudioData } from './types';

const App: React.FC = () => {
  const [config, setConfig] = useState<RenderConfig>({
    visualStyle: 'DIGITAL',
    pixelSize: 12, // Default "Pixel Art" resolution
    sensitivity: 0.15, // Good balance for webcam
    friction: 0.9, // Smooth slowing down
    returnSpeed: 0.15, // Snappy return to image
    explosionForce: 2.0, // Visible disruption
    scale: 0.9 // Slight gap between pixels for grid effect
  });

  const [audioData, setAudioData] = useState<AudioData>({
    bass: 0,
    mid: 0,
    treble: 0,
    isPlaying: false
  });

  const [isBroadcastMode, setIsBroadcastMode] = useState(false);
  const [selectedCameraId, setSelectedCameraId] = useState<string>('');

  // Change window title for Resolume identification
  useEffect(() => {
    if (isBroadcastMode) {
      document.title = "[SOURCE] PARTICLE GRID - OUTPUT";
    } else {
      document.title = "PARTICLE // SYSTEM_CONTROL";
    }
  }, [isBroadcastMode]);

  return (
    <div className="relative w-full h-screen bg-[#050505] overflow-hidden text-[#e0e0e0]">
      {/* Main Canvas Area */}
      <div className={`absolute inset-0 transition-all duration-500 ${isBroadcastMode ? 'z-50 cursor-none' : 'z-0'}`}>
        <Renderer 
          config={config} 
          audioData={audioData} 
          isBroadcastMode={isBroadcastMode}
          onExitBroadcast={() => setIsBroadcastMode(false)}
          cameraId={selectedCameraId}
        />
      </div>

      {/* Floating UI Layer (Hidden in Broadcast Mode) */}
      <div className={`absolute inset-0 z-10 pointer-events-none transition-opacity duration-500 ${isBroadcastMode ? 'opacity-0' : 'opacity-100'}`}>
        
        {/* Header / Audio Controls */}
        <div className="absolute top-8 left-8 pointer-events-auto">
          <div className="mb-6">
            <h1 className="font-display text-4xl font-bold text-white tracking-wider mb-2">PARTICLE<span className="text-cyan-500">GRID</span></h1>
            <div className="flex gap-2 text-[10px] text-gray-500 font-mono">
              <span>RES: {config.pixelSize}px</span>
              <span>//</span>
              <span>MODE: REACTIVE</span>
            </div>
          </div>
          
          <div className="w-64 bg-black/80 backdrop-blur border border-[#333] p-4 rounded-sm shadow-xl">
             <div className="mb-4 flex justify-between items-end">
               <span className="text-xs text-[#888] tracking-widest">AUDIO INPUT</span>
               <div className="flex gap-1 h-3 items-end">
                 <div className="w-1 bg-cyan-500" style={{ height: `${(audioData.bass / 255) * 100}%` }}></div>
                 <div className="w-1 bg-cyan-500" style={{ height: `${(audioData.mid / 255) * 100}%` }}></div>
                 <div className="w-1 bg-cyan-500" style={{ height: `${(audioData.treble / 255) * 100}%` }}></div>
               </div>
             </div>
             <AudioControl onAudioUpdate={setAudioData} />
          </div>
        </div>

        {/* Settings Panel */}
        <div className="pointer-events-auto">
           <ControlPanel 
             config={config} 
             setConfig={setConfig} 
             isBroadcastMode={isBroadcastMode}
             toggleBroadcast={() => setIsBroadcastMode(true)}
             selectedCameraId={selectedCameraId}
             onCameraChange={setSelectedCameraId}
           />
        </div>
      </div>
      
      {/* Broadcast Mode Tooltip */}
      {isBroadcastMode && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 pointer-events-none animate-pulse z-[100]">
          <div className="bg-cyan-900/80 text-cyan-200 px-4 py-1 rounded-sm text-xs font-bold tracking-widest border border-cyan-500/50">
            BROADCAST ACTIVE
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
