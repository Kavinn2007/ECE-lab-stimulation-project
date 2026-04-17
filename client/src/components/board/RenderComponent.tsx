import React, { useState } from 'react';

const componentAssets: Record<string, string> = {
  resistor: "/assets/components/resistor.svg",
  ceramic_capacitor: "/assets/components/ceramic_capacitor.svg",
  electrolytic_capacitor: "/assets/components/electrolytic_capacitor.svg",
  led: "/assets/components/led.svg",
  diode: "/assets/components/diode.svg",
  transistor_npn: "/assets/components/transistor_npn.svg",
  transistor_pnp: "/assets/components/transistor_pnp.svg"
};

export const RenderComponent = ({ component, isSelected, onSelect, onRotate, onMove, isDebugMode }: any) => {
  const { type, x, y, rotation, id } = component;
  const [imageError, setImageError] = useState(false);
  
  const filterStyle = isSelected ? "drop-shadow(0 0 5px var(--accent-blue))" : "drop-shadow(0 4px 6px rgba(0,0,0,0.3))";
  
  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    onSelect();
    onRotate(90);
  };
  
  const handlePointerDown = (e: React.PointerEvent) => {
    e.stopPropagation();
    onSelect();
    
    // Only drag with left click
    if (e.button !== 0) return;
    
    const startX = e.clientX;
    const startY = e.clientY;
    const origX = x;
    const origY = y;
    
    const handlePointerMove = (moveEvent: PointerEvent) => {
      const pitch = 16;
      const diffX = moveEvent.clientX - startX;
      const diffY = moveEvent.clientY - startY;
      
      const newX = Math.round((origX + diffX - 60) / pitch) * pitch + 60;
      const newY = Math.round((origY + diffY - 100) / pitch) * pitch + 100;
      
      onMove(newX, newY);
    };
    
    const handlePointerUp = () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };
    
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
  };
  
  // If resistor, override to dynamic SVG renderer
  if (type === 'resistor') {
    return (
      <g transform={`translate(${x}, ${y}) rotate(${rotation || 0})`} onPointerDown={handlePointerDown} onContextMenu={handleContextMenu} style={{ cursor: 'pointer', filter: filterStyle }}>
        <DynamicResistor params={component.params} />
      </g>
    );
  }
  
  if (type === 'ceramic_capacitor') {
    return (
      <g transform={`translate(${x}, ${y}) rotate(${rotation || 0})`} onPointerDown={handlePointerDown} onContextMenu={handleContextMenu} style={{ cursor: 'pointer', filter: filterStyle }}>
        <CeramicCapacitor params={component.params} />
      </g>
    );
  }

  const assetUri = componentAssets[type];
  const useFallback = !assetUri || imageError;

  return (
    <g transform={`translate(${x}, ${y}) rotate(${rotation || 0})`} onPointerDown={handlePointerDown} onContextMenu={handleContextMenu} style={{ cursor: 'pointer', filter: filterStyle }}>
      {!useFallback ? (
        <image 
          href={assetUri} 
          x="-20" y="-20" width="40" height="40" 
          onError={() => setImageError(true)} 
        />
      ) : (
        <FallbackShape type={type} />
      )}
      {isDebugMode && (
        <g>
          <rect x="-24" y="-24" width="48" height="48" fill="none" stroke="red" strokeWidth="1" strokeDasharray="2,2"/>
          <text x="-24" y="-26" fontSize="6" fill="red">{id} {rotation ? `${rotation}°` : ''}</text>
        </g>
      )}
    </g>
  );
};

const FallbackShape = ({ type }: { type: string }) => {
  switch(type) {
    case 'and_gate':
    case 'timer_555':
    case 'opamp_741':
      return (
        <g>
          <rect x="-20" y="-15" width="40" height="30" fill="#333" rx="2" />
          <text x="0" y="0" fill="white" fontSize="10" textAnchor="middle" dominantBaseline="middle">IC</text>
        </g>
      );
    case 'dc_source':
    case 'battery_9v':
      return (
        <g>
          <rect x="-20" y="-20" width="40" height="40" fill="#1e293b" stroke="#3b82f6" strokeWidth="2" rx="6" />
          <text x="0" y="5" fill="white" fontSize="12" textAnchor="middle" dominantBaseline="middle">9V</text>
          <circle cx="0" cy="-20" r="4" fill="#ef4444" />
          <circle cx="0" cy="20" r="4" fill="#3b82f6" />
        </g>
      );
    default:
      return (
        <g>
          <rect x="-15" y="-15" width="30" height="30" fill="#64748b" rx="4" />
          <text x="0" y="0" fill="white" fontSize="10" textAnchor="middle" dominantBaseline="middle">?</text>
        </g>
      );
  }
};

const bandColors = ["#000000", "#8b4513", "#ff0000", "#ffa500", "#ffff00", "#008000", "#0000ff", "#ee82ee", "#808080", "#ffffff"];

const DynamicResistor = ({ params }: { params: any }) => {
  const valStr = String(params?.resistance?.value || "1");
  const unit = params?.resistance?.unit || "kΩ";
  
  let numeric = parseFloat(valStr);
  if (unit === 'kΩ') numeric *= 1000;
  if (unit === 'MΩ') numeric *= 1000000;
  
  // Quick fallback to 1000 if invalid
  if (isNaN(numeric) || numeric <= 0) numeric = 1000;
  
  // Logic to find 1st, 2nd digit and multiplier
  const exp = Math.floor(Math.log10(numeric));
  const base = Math.round(numeric / Math.pow(10, exp - 1)); // 47
  
  const d1 = Math.floor(base / 10) % 10;
  const d2 = base % 10;
  const mut = exp - 1;
  
  // Guard colors array lookup
  const c1 = bandColors[d1] || "#8b4513";
  const c2 = bandColors[d2] || "#000000";
  const c3 = bandColors[Math.max(0, mut)] || "#ff0000";

  return (
    <g>
      <line x1="-30" y1="0" x2="-20" y2="0" stroke="#777" strokeWidth="3" />
      <line x1="20" y1="0" x2="30" y2="0" stroke="#777" strokeWidth="3" />
      <rect x="-20" y="-8" width="40" height="16" fill="#facc15" rx="4" stroke="#a16207" strokeWidth="1" />
      <rect x="-10" y="-8" width="4" height="16" fill={c1} />
      <rect x="0" y="-8" width="4" height="16" fill={c2} />
      <rect x="10" y="-8" width="4" height="16" fill={c3} />
      <rect x="16" y="-8" width="2" height="16" fill="#ffd700" /> {/* Gold Tolerance */}
    </g>
  );
};

const CeramicCapacitor = ({ params }: { params: any }) => {
  const cap = params?.capacitance?.value || "100";
  let label = "104";
  if (cap === "10" && params?.capacitance?.unit === "nF") label = "103";
  else if (cap === "100") label = "104";

  return (
    <g>
      <line x1="-8" y1="2" x2="-8" y2="20" stroke="#94a3b8" strokeWidth="2.5" />
      <line x1="8" y1="2" x2="8" y2="20" stroke="#94a3b8" strokeWidth="2.5" />
      <circle cx="0" cy="0" r="15" fill="#f59e0b" stroke="#b45309" strokeWidth="2" />
      <circle cx="-4" cy="-4" r="5" fill="#fbbf24" opacity="0.6" />
      <text x="0" y="4" fontSize="10" fill="#451a03" fontWeight="bold" textAnchor="middle" fontFamily="monospace">{label}</text>
    </g>
  );
};
