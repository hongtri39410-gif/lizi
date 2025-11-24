
import React, { useEffect, useState } from 'react';
import { RenderConfig, VisualStyle } from '../types';

interface ControlPanelProps {
  config: RenderConfig;
  setConfig: React.Dispatch<React.SetStateAction<RenderConfig>>;
  isBroadcastMode: boolean;
  toggleBroadcast: () => void;
  selectedCameraId: string;
  onCameraChange: (id: string) => void;
}

const ControlPanel: React.FC<ControlPanelProps> = ({ 
  config, 
  setConfig, 
  isBroadcastMode, 
  toggleBroadcast,
  selectedCameraId,
  onCameraChange
}) => {
  const [videoDevices, setVideoDevices] = useState<MediaDeviceInfo[]>([]);

  useEffect(() => {
    const getDevices = async () => {
      try {
        const devices = await navigator.mediaDevices.enumerateDevices();
        const videoInputs = devices.filter(device => device.kind === 'videoinput');
        setVideoDevices(videoInputs);
        if (!selectedCameraId && videoInputs.length > 0) {
           const defaultDevice = videoInputs.find(d => d.deviceId === 'default');
           onCameraChange(defaultDevice ? defaultDevice.deviceId : videoInputs[0].deviceId);
        }
      } catch (err) { console.error(err); }
    };
    getDevices();
  }, []);

  const handleChange = (key: keyof RenderConfig, value: number) => {
    setConfig(prev => ({ ...prev, [key]: value }));
  };

  return (
    <div className={`fixed top-0 right-0 h-full w-80 bg-[#0a0a0a] border-l border-[#333] p-6 transform transition-transform duration-500 overflow-y-auto z-50 font-mono ${isBroadcastMode ? 'translate-x-full' : 'translate-x-0'}`}>
      <h2 className="text-xl font-bold text-white mb-1">SYSTEM_CONFIG</h2>
      <h3 className="text-xs text-cyan-500 mb-8 tracking-widest">PARTICLE EMITTER v2.0</h3>

      <div className="space-y-8">

        {/* SECTION: STYLE */}
        <div className="space-y-4">
          <h4 className="text-[#555] text-[10px] font-bold tracking-widest border-b border-[#222] pb-2">RENDER MODE</h4>
          <div className="grid grid-cols-3 gap-2">
            {(['DIGITAL', 'QUANTUM', 'MATRIX'] as VisualStyle[]).map(style => (
               <button 
               key={style}
               onClick={() => setConfig(prev => ({ ...prev, visualStyle: style }))}
               className={`text-[9px] font-bold py-2 border transition-all ${config.visualStyle === style ? 'bg-cyan-900/50 text-cyan-400 border-cyan-500' : 'border-[#333] text-[#666] hover:border-[#666]'}`}
             >
               {style}
             </button>
            ))}
          </div>
        </div>

        {/* SECTION: CAMERA */}
        <div className="space-y-2">
            <div className="flex justify-between text-xs text-cyan-600">
              <label>VIDEO INPUT</label>
            </div>
            <select 
              className="w-full bg-[#111] border border-[#333] text-[#e0e0e0] text-xs p-2 rounded-none focus:border-cyan-500 outline-none"
              value={selectedCameraId}
              onChange={(e) => onCameraChange(e.target.value)}
            >
              {videoDevices.map((device, idx) => (
                <option key={device.deviceId} value={device.deviceId}>
                  {device.label || `CAM_${idx}`}
                </option>
              ))}
            </select>
        </div>
        
        {/* SECTION: GRID */}
        <div className="space-y-6">
          <h4 className="text-[#555] text-[10px] font-bold tracking-widest border-b border-[#222] pb-2">GRID PROPERTIES</h4>
          
          <div className="space-y-2">
            <div className="flex justify-between text-xs text-gray-400">
              <label>RESOLUTION (BLOCK SIZE)</label>
              <span className="text-cyan-500">{config.pixelSize}px</span>
            </div>
            <input 
              type="range" min="4" max="50" step="1"
              value={config.pixelSize}
              onChange={(e) => handleChange('pixelSize', parseInt(e.target.value))} 
              className="w-full h-1 bg-[#333] appearance-none cursor-pointer [&::-webkit-slider-thumb]:bg-cyan-500 [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3"
            />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs text-gray-400">
              <label>PARTICLE SCALE</label>
              <span className="text-cyan-500">{Math.round(config.scale * 100)}%</span>
            </div>
            <input 
              type="range" min="0.1" max="1.5" step="0.1"
              value={config.scale}
              onChange={(e) => handleChange('scale', parseFloat(e.target.value))} 
              className="w-full h-1 bg-[#333] appearance-none cursor-pointer [&::-webkit-slider-thumb]:bg-cyan-500 [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3"
            />
          </div>
        </div>

        {/* SECTION: PHYSICS */}
        <div className="space-y-6">
          <h4 className="text-[#555] text-[10px] font-bold tracking-widest border-b border-[#222] pb-2">PHYSICS ENGINE</h4>

          <div className="space-y-2">
            <div className="flex justify-between text-xs text-gray-400">
              <label>MOTION SENSITIVITY</label>
              <span className="text-cyan-500">{(1 - config.sensitivity).toFixed(2)}</span>
            </div>
            <input 
              type="range" min="0.01" max="0.3" step="0.01"
              style={{ direction: 'rtl' }}
              value={config.sensitivity}
              onChange={(e) => handleChange('sensitivity', parseFloat(e.target.value))} 
              className="w-full h-1 bg-[#333] appearance-none cursor-pointer [&::-webkit-slider-thumb]:bg-cyan-500 [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3"
            />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs text-gray-400">
              <label>EXPLOSION FORCE</label>
              <span className="text-cyan-500">{config.explosionForce.toFixed(1)}</span>
            </div>
            <input 
              type="range" min="0" max="10" step="0.5"
              value={config.explosionForce}
              onChange={(e) => handleChange('explosionForce', parseFloat(e.target.value))} 
              className="w-full h-1 bg-[#333] appearance-none cursor-pointer [&::-webkit-slider-thumb]:bg-cyan-500 [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3"
            />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs text-gray-400">
              <label>ELASTICITY (SNAP BACK)</label>
              <span className="text-cyan-500">{config.returnSpeed.toFixed(2)}</span>
            </div>
            <input 
              type="range" min="0.01" max="0.5" step="0.01"
              value={config.returnSpeed}
              onChange={(e) => handleChange('returnSpeed', parseFloat(e.target.value))} 
              className="w-full h-1 bg-[#333] appearance-none cursor-pointer [&::-webkit-slider-thumb]:bg-cyan-500 [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3"
            />
          </div>

           <div className="space-y-2">
            <div className="flex justify-between text-xs text-gray-400">
              <label>AIR RESISTANCE</label>
              <span className="text-cyan-500">{config.friction.toFixed(2)}</span>
            </div>
            <input 
              type="range" min="0.5" max="0.99" step="0.01"
              value={config.friction}
              onChange={(e) => handleChange('friction', parseFloat(e.target.value))} 
              className="w-full h-1 bg-[#333] appearance-none cursor-pointer [&::-webkit-slider-thumb]:bg-cyan-500 [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3"
            />
          </div>
        </div>

        <div className="pt-8 border-t border-[#222]">
           <button 
             onClick={toggleBroadcast}
             className="w-full py-4 border border-cyan-900 text-cyan-500 bg-cyan-950/30 hover:bg-cyan-500 hover:text-black transition-all text-xs tracking-widest uppercase font-bold"
           >
             BROADCAST MODE
           </button>
           <p className="text-[9px] text-[#444] mt-2 text-center">
             Output: "[SOURCE] PARTICLE GRID"
           </p>
        </div>
      </div>
    </div>
  );
};

export default ControlPanel;
