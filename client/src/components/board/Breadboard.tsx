import React, { useRef, useEffect } from 'react';
import { useSimulationStore } from '../../store/useSimulationStore';
import { RenderComponent } from './RenderComponent';

const Breadboard = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const { wires, components, selectComponent, selectedComponentId, updateComponentRotation, updateComponentPosition, isDebugMode } = useSimulationStore();
  
  // Basic Breadboard rendering constants
  const cols = 30; // standard half breadboard size
  const rows = 5;  // a-e
  const pitch = 16;
  const startX = 60;
  const startY = 100;

  useEffect(() => {
    // Canvas Wire Renderer
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const render = () => {
      // clear
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Draw wires based on store
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      wires.forEach(w => {
        // Mock drawing logic
        ctx.strokeStyle = w.color;
        ctx.beginPath();
        // Since we don't have exact coordinates mapped yet, this is a placeholder
        ctx.stroke();
      });
      
      requestAnimationFrame(render);
    };
    
    const animationId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animationId);
  }, [wires, components]);

  // Adjust canvas size
  useEffect(() => {
    const updateSize = () => {
      if (canvasRef.current && containerRef.current) {
        canvasRef.current.width = containerRef.current.clientWidth;
        canvasRef.current.height = containerRef.current.clientHeight;
      }
    };
    window.addEventListener('resize', updateSize);
    updateSize();
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  return (
    <div ref={containerRef} style={{ position: 'relative', width: '100%', height: '100%' }}>
      {/* Underlying SVG Breadboard Holes */}
      <svg style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: 1 }}>
        <g id="breadboard-board">
          <rect x={20} y={20} width={cols*pitch + 80} height={320} rx={12} fill="#e5e5e5" stroke="#ccc" strokeWidth={2} />
          
          {/* Top Power Rail (Red + / Blue -) */}
          <line x1={40} y1={40} x2={cols*pitch + 60} y2={40} stroke="#ef4444" strokeWidth={2} />
          <line x1={40} y1={60} x2={cols*pitch + 60} y2={60} stroke="#3b82f6" strokeWidth={2} />
          
          {Array.from({length: cols}).map((_, c) => (
             <React.Fragment key={`power-top-${c}`}>
               <circle cx={startX + c * pitch} cy={40} r={4} fill="#222" />
               <circle cx={startX + c * pitch} cy={60} r={4} fill="#222" />
             </React.Fragment>
          ))}

          {/* Upper Terminal Strips (a-e) */}
          {Array.from({length: cols}).map((_, c) => (
            <g key={`col-start-${c}`}>
               {Array.from({length: rows}).map((_, r) => (
                 <circle key={`t-upper-${c}-${r}`} cx={startX + c * pitch} cy={startY + r * pitch} r={4} fill="#222" />
               ))}
            </g>
          ))}
          
          {/* Middle Trench */}
          <rect x={40} y={190} width={cols*pitch + 40} height={10} fill="#d4d4d4" />
          
          {/* Lower Terminal Strips (f-j) */}
          {Array.from({length: cols}).map((_, c) => (
            <g key={`col-lower-${c}`}>
               {Array.from({length: rows}).map((_, r) => (
                 <circle key={`t-lower-${c}-${r}`} cx={startX + c * pitch} cy={startY + 110 + r * pitch} r={4} fill="#222" />
               ))}
            </g>
          ))}

          {/* Bottom Power Rail */}
          <line x1={40} y1={300} x2={cols*pitch + 60} y2={300} stroke="#ef4444" strokeWidth={2} />
          <line x1={40} y1={320} x2={cols*pitch + 60} y2={320} stroke="#3b82f6" strokeWidth={2} />
          
          {Array.from({length: cols}).map((_, c) => (
             <React.Fragment key={`power-bottom-${c}`}>
               <circle cx={startX + c * pitch} cy={300} r={4} fill="#222" />
               <circle cx={startX + c * pitch} cy={320} r={4} fill="#222" />
             </React.Fragment>
          ))}
        </g>
        
        {/* Rendered Components */}
        <g id="components-layer">
          {components.map(c => (
            <RenderComponent 
              key={c.id} 
              component={c} 
              isSelected={selectedComponentId === c.id} 
              onSelect={() => selectComponent(c.id)} 
              onRotate={(angle: number) => updateComponentRotation(c.id, angle)}
              onMove={(nx: number, ny: number) => updateComponentPosition(c.id, nx, ny)}
              isDebugMode={isDebugMode}
            />
          ))}
        </g>
      </svg>
      
      {/* Overlay Canvas for connecting Wires */}
      <canvas 
        ref={canvasRef} 
        style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: 2, pointerEvents: 'none' }}
      />
    </div>
  );
};

export default Breadboard;
