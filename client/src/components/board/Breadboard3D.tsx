import React, { useMemo, useEffect, useState } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls, Grid as DreiGrid, Line, Text } from '@react-three/drei';
import { useSimulationStore } from '../../store/useSimulationStore';
import { COMPONENT_REGISTRY } from '../../registry/components';
import * as THREE from 'three';

const bandColors = ["#000000", "#8b4513", "#ff0000", "#ffa500", "#ffff00", "#008000", "#0000ff", "#ee82ee", "#808080", "#ffffff"];

const DynamicResistor3D = ({ component }: any) => {
  const { params } = component;
  const valStr = String(params?.resistance?.value || "1");
  const unit = params?.resistance?.unit || "kΩ";
  let numeric = parseFloat(valStr);
  if (unit === 'kΩ') numeric *= 1000;
  if (unit === 'MΩ') numeric *= 1000000;
  if (isNaN(numeric) || numeric <= 0) numeric = 1000;
  
  const exp = Math.floor(Math.log10(numeric));
  const base = Math.round(numeric / Math.pow(10, exp - 1));
  const c1 = bandColors[Math.floor(base / 10) % 10] || "#8b4513";
  const c2 = bandColors[base % 10] || "#000000";
  const c3 = bandColors[Math.max(0, exp - 1)] || "#ff0000";

  return (
    <group position={[0, 0.2, 0]}>
      {/* Resistor Body (Scaled down slightly) */}
      <mesh castShadow rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.3, 0.3, 1.6, 16]} />
        <meshStandardMaterial color="#d4a373" roughness={0.8} />
      </mesh>
      {/* Bands */}
      <mesh position={[-0.5, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.31, 0.31, 0.15, 16]} />
        <meshStandardMaterial color={c1} roughness={0.9} />
      </mesh>
      <mesh position={[-0.15, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.31, 0.31, 0.15, 16]} />
        <meshStandardMaterial color={c2} roughness={0.9} />
      </mesh>
      <mesh position={[0.2, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.31, 0.31, 0.15, 16]} />
        <meshStandardMaterial color={c3} roughness={0.9} />
      </mesh>
      <mesh position={[0.6, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.31, 0.31, 0.1, 16]} />
        <meshStandardMaterial color="#ffd700" roughness={0.4} metalness={0.6} />
      </mesh>
      
      {/* Leads (Horizontal outward span) */}
      <mesh position={[-1.125, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.05, 0.05, 0.65, 8]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.2} />
      </mesh>
      <mesh position={[1.125, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.05, 0.05, 0.65, 8]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.2} />
      </mesh>
      
      {/* Leads (Vertical downward plunging to exactly 3 pitch spreads: -1.3 and +1.3 = 2.6 spread (4 * 0.65 holes) or -1.95 and +1.95 (6 holes) */}
      {/* Pitch = 0.65.  1.3 is exactly 2 pitches away from center */}
      <mesh position={[-1.3, -0.35, 0]}>
        <cylinderGeometry args={[0.05, 0.05, 0.8, 8]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.2} />
      </mesh>
      <mesh position={[1.3, -0.35, 0]}>
        <cylinderGeometry args={[0.05, 0.05, 0.8, 8]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.2} />
      </mesh>
    </group>
  );
};

const CeramicCapacitor3D = () => {
  return (
    <group position={[0, 0.5, 0]}>
      {/* Disc Component */}
      <mesh castShadow position={[0, 0.5, 0]}>
        <cylinderGeometry args={[0.5, 0.5, 0.2, 32]} />
        <meshStandardMaterial color="#fb923c" roughness={0.5} />
      </mesh>
      {/* Leads plunging directly down cleanly into holes (pitch = 0.65 -> Leg offset = 0.65) */}
      <mesh position={[-0.65, -0.2, 0]}>
        <cylinderGeometry args={[0.05, 0.05, 1.4, 8]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.2} />
      </mesh>
      <mesh position={[0.65, -0.2, 0]}>
        <cylinderGeometry args={[0.05, 0.05, 1.4, 8]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.2} />
      </mesh>
    </group>
  )
};

const Battery9V3D = () => {
  return (
    <group position={[0, 0, 0]}>
      {/* Main Battery Body (resting perfectly flushed at y=1.2 for 2.4 height) */}
      <mesh castShadow position={[0, 1.2, 0]}>
        <boxGeometry args={[1.6, 2.4, 1.0]} />
        <meshStandardMaterial color="#1e293b" roughness={0.6} metalness={0.2} />
      </mesh>
      {/* Copper accent band */}
      <mesh position={[0, 0.2, 0]}>
        <boxGeometry args={[1.62, 0.4, 1.02]} />
        <meshStandardMaterial color="#b45309" roughness={0.4} metalness={0.5} />
      </mesh>
      
      {/* Visual Terminal Connectors targeting holes (spread by 2 pitches = 1.3 units) */}
      {/* Negative terminal */}
      <mesh position={[-0.65, -0.2, 0]}>
        <cylinderGeometry args={[0.06, 0.06, 0.8, 8]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.1} />
      </mesh>
      {/* Positive terminal */}
      <mesh position={[0.65, -0.2, 0]}>
        <cylinderGeometry args={[0.06, 0.06, 0.8, 8]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.1} />
      </mesh>
    </group>
  )
};

const DCPowerSupply3D = () => {
  return (
    <group position={[0, 0, 0]}>
      {/* Power Supply Box */}
      <mesh castShadow position={[0, 1.25, 0]}>
        <boxGeometry args={[3, 2.5, 2]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.3} metalness={0.4} />
      </mesh>
      {/* Screen panel */}
      <mesh position={[0, 1.8, 1.01]}>
        <boxGeometry args={[2.4, 0.8, 0.05]} />
        <meshStandardMaterial color="#020617" emissive="#10b981" emissiveIntensity={0.2} />
      </mesh>
      {/* Red Terminal output */}
      <mesh position={[0.65, 0.5, 1]}>
        <cylinderGeometry args={[0.15, 0.15, 0.4, 16]} />
        <meshStandardMaterial color="#ef4444" roughness={0.5} />
      </mesh>
      {/* Black Terminal output */}
      <mesh position={[-0.65, 0.5, 1]}>
        <cylinderGeometry args={[0.15, 0.15, 0.4, 16]} />
        <meshStandardMaterial color="#000000" roughness={0.5} />
      </mesh>
      
      {/* Pins mapping to board (pitch 0.65) */}
      <mesh position={[0.65, -0.2, 0.65]}>
        <cylinderGeometry args={[0.06, 0.06, 1.4, 8]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.9} />
      </mesh>
      <mesh position={[-0.65, -0.2, 0.65]}>
        <cylinderGeometry args={[0.06, 0.06, 1.4, 8]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.9} />
      </mesh>
    </group>
  )
};

const JumperWire3D = ({ component }: any) => {
  const setDraggingExtensionId = useSimulationStore(s => s.setDraggingExtensionId);
  const isSelected = useSimulationStore(s => s.selectedComponentId === component.id);

  // By default, components spawn with 0 span. Default local jump is purely visual if undefined
  const spanX = component.params?.spanX?.value ?? 4; 
  const spanZ = component.params?.spanY?.value ?? 0;

  // Local coordinate definitions (origin is left grip)
  const p1 = new THREE.Vector3(0, 0, 0); 
  const p2 = new THREE.Vector3(spanX * 0.65, 0, spanZ * 0.65); // pitch = 0.65

  // Compute curved Catmull spline arch
  const mid = new THREE.Vector3().addVectors(p1, p2).multiplyScalar(0.5);
  mid.y = Math.max(0.6, p1.distanceTo(p2) * 0.3); // Responsive arch height
  const path = new THREE.CatmullRomCurve3([p1, mid, p2]);

  return (
    <group position={[- (spanX*0.65)/2, 0, - (spanZ*0.65)/2]}> 
      {/* Dynamic Curved Tube Wire */}
      <mesh position={[0, 0.05, 0]}>
         <tubeGeometry args={[path, 16, 0.06, 8, false]} />
         <meshStandardMaterial color="#facc15" roughness={0.3} />
      </mesh>
      
      {/* Start Base Grip (moves entire component) */}
      <mesh position={p1} position-y={0.15}>
         <boxGeometry args={[0.18, 0.4, 0.18]} />
         <meshStandardMaterial color="#1e293b" roughness={0.8} />
      </mesh>
      
      {/* End Extension Grip (drags to extend wire bound) */}
      <mesh 
         position={p2} 
         position-y={0.15}
         onPointerDown={(e) => {
           e.stopPropagation();
           setDraggingExtensionId(component.id);
         }}
      >
         <boxGeometry args={[0.22, 0.45, 0.22]} />
         <meshStandardMaterial color={isSelected ? "#3b82f6" : "#1e293b"} roughness={0.8} />
      </mesh>
      
      {/* Plunging pins */}
      <mesh position={p1} position-y={-0.2}>
         <cylinderGeometry args={[0.04, 0.04, 0.6, 8]} />
         <meshStandardMaterial color="#cbd5e1" metalness={0.9} />
      </mesh>
      <mesh position={p2} position-y={-0.2}>
         <cylinderGeometry args={[0.04, 0.04, 0.6, 8]} />
         <meshStandardMaterial color="#cbd5e1" metalness={0.9} />
      </mesh>
    </group>
  );
};

const Multimeter3D = ({ component }: any) => {
  // Extract custom meter readout based on mode or defaults
  const mode = component?.params?.mode?.value || "V";
  const readout = mode === "V" ? "2.13V" : (mode === "A" ? "47mA" : "1.0kΩ");

  return (
    <group position={[0, 0, 0]}>
      {/* Chassis Base */}
      <mesh position={[0, 2.0, 0]} castShadow>
        <boxGeometry args={[3.2, 4.2, 1.0]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.4} />
      </mesh>

      {/* Top White Screen/Dial Area */}
      <mesh position={[0, 3.0, 0.51]}>
        <boxGeometry args={[2.8, 1.8, 0.05]} />
        <meshStandardMaterial color="#f8fafc" />
      </mesh>
      {/* Dial Ticks Arc marking measurement scales */}
      <mesh position={[0, 2.4, 0.54]} rotation={[0, 0, 0]}>
        <torusGeometry args={[1.0, 0.02, 4, 32, Math.PI]} />
        <meshBasicMaterial color="#0f172a" />
      </mesh>
      <mesh position={[0, 2.2, 0.54]} rotation={[0, 0, 0]}>
        <torusGeometry args={[0.8, 0.015, 4, 32, Math.PI]} />
        <meshBasicMaterial color="#16a34a" />
      </mesh>
      
      {/* Analog Needle - Rotated slightly off center to mimic dynamic readings */}
      {/* Needle pivots from center base of the screen */}
      <mesh position={[0, 2.4, 0.56]} rotation={[0, 0, -Math.PI / 6]}>
         {/* Shift cylinder geometry so it rotates around bottom instead of middle */}
         <group position={[0, 0.5, 0]}>
           <cylinderGeometry args={[0.02, 0.03, 1.2, 8]} />
           <meshBasicMaterial color="#ef4444" />
         </group>
      </mesh>
      <mesh position={[0, 2.4, 0.57]} rotation={[Math.PI/2, 0, 0]}>
        <cylinderGeometry args={[0.08, 0.08, 0.02, 16]} />
        <meshBasicMaterial color="#1e293b" />
      </mesh>

      {/* Central Blue Selection Knob */}
      <mesh position={[0, 1.0, 0.55]} rotation={[Math.PI/2, 0, 0]}>
        <cylinderGeometry args={[0.7, 0.7, 0.2, 32]} />
        <meshStandardMaterial color="#3b82f6" roughness={0.3} metalness={0.1} />
      </mesh>
      {/* White Selection Marker on the Knob */}
      <mesh position={[-0.35, 1.0, 0.6]} rotation={[0, 0, Math.PI/4]}>
        <boxGeometry args={[0.5, 0.1, 0.1]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>

      {/* Digital Text display showing exact simulated value block */}
      <Text
        position={[0, 2.0, 0.55]}
        color="#0f172a"
        fontSize={0.4}
        maxWidth={2.8}
        lineHeight={1}
        textAlign="center"
        anchorX="center"
        anchorY="middle"
        font="https://fonts.gstatic.com/s/roboto/v30/KFOmCnqEu92Fr1Mu4mxK.woff"
      >
        {readout}
      </Text>
      
      {/* Probe connection holes visually (red / black) */}
      <mesh position={[0.65, 0.2, 0.52]} rotation={[Math.PI/2, 0, 0]}>
         <cylinderGeometry args={[0.1, 0.1, 0.1, 16]} />
         <meshStandardMaterial color="#ef4444" />
      </mesh>
      <mesh position={[-0.65, 0.2, 0.52]} rotation={[Math.PI/2, 0, 0]}>
         <cylinderGeometry args={[0.1, 0.1, 0.1, 16]} />
         <meshStandardMaterial color="#000000" />
      </mesh>

      {/* Thick connecting cables plunging down seamlessly into board mappings (Span 1.3 units = 2 pitches apart) */}
      <mesh position={[-0.65, -0.2, 0]}>
         <cylinderGeometry args={[0.06, 0.06, 1.0, 8]} />
         <meshStandardMaterial color="#1e293b" />
      </mesh>
      <mesh position={[0.65, -0.2, 0]}>
         <cylinderGeometry args={[0.06, 0.06, 1.0, 8]} />
         <meshStandardMaterial color="#ef4444" />
      </mesh>
    </group>
  );
};

const RenderComponent3D = ({ component }: any) => {
  const { type, x, y, rotation, id } = component;
  const selectComponent = useSimulationStore(s => s.selectComponent);
  const selectedComponentId = useSimulationStore(s => s.selectedComponentId);
  const setDraggingComponentId = useSimulationStore(s => s.setDraggingComponentId);
  const updateComponentRotation = useSimulationStore(s => s.updateComponentRotation);
  const isSelected = selectedComponentId === id;
  
  // Convert 2D coordinates to 3D space: standard breadboard holes mapping (approx 1.6 units pitch)
  const tx = (x - 60) * 0.1; 
  const tz = (y - 100) * 0.1;
  const rotY = rotation ? (-rotation * Math.PI) / 180 : 0;

  let MeshRenderer = <mesh><boxGeometry args={[1,1,1]} /><meshStandardMaterial color="gray"/></mesh>;
  
  if (type === 'resistor') {
    MeshRenderer = <DynamicResistor3D component={component} />;
  } else if (type === 'ceramic_capacitor' || type === 'electrolytic_capacitor') {
    MeshRenderer = <CeramicCapacitor3D />;
  } else if (type === 'battery_9v' || type === 'battery') {
    MeshRenderer = <Battery9V3D />;
  } else if (type === 'dc_power_supply' || type === 'power_supply') {
    MeshRenderer = <DCPowerSupply3D />;
  } else if (type === 'jumper_mm' || type === 'wire_mm') {
    MeshRenderer = <JumperWire3D component={component} />;
  } else if (type === 'multimeter') {
    MeshRenderer = <Multimeter3D component={component} />;
  } else {
    // Fallback block
    MeshRenderer = (
      <mesh castShadow position={[0, 0.5, 0]}>
        <boxGeometry args={[3, 1, 2]} />
        <meshStandardMaterial color="#334155" />
      </mesh>
    );
  }

  return (
    <group 
       position={[tx, 0.05, tz]} 
       rotation={[0, rotY, 0]}
       onPointerDown={(e) => {
         // Standard edit / select
         e.stopPropagation();
         // If right click, rotate!
         if (e.nativeEvent.button === 2) {
             updateComponentRotation(id, 90);
             return;
         }
         selectComponent(id);
         // Begin true drag phase if not holding wire spline button
         if (!e.shiftKey) {
             setDraggingComponentId(id);
         }
       }}
       onContextMenu={(e) => {
         // Prevent real browser context menu blocking rotate behavior
         e.stopPropagation();
       }}
    >
      {/* Highlighting selected component */}
      {isSelected && (
         <mesh position={[0, -0.4, 0]}>
           <boxGeometry args={[3.2, 0.2, 3.2]} />
           <meshBasicMaterial color="#3b82f6" wireframe opacity={0.8} transparent />
         </mesh>
      )}
      {MeshRenderer}
    </group>
  );
};

const BreadboardHoles = () => {
  const meshRef = React.useRef<THREE.InstancedMesh>(null);
  
  useEffect(() => {
    if (meshRef.current) {
      const dummy = new THREE.Object3D();
      let index = 0;
      const cols = 61;
      const pitch = 0.65;
      const startX = -19.5; // Standard center-aligned offset (-30 * pitch)

      for (let col = 0; col < cols; col++) {
         const x = startX + col * pitch;
         
         // Top block (A-E)
         for (let row = 1; row <= 5; row++) {
            dummy.position.set(x, 0.51, row * pitch);
            dummy.updateMatrix();
            meshRef.current.setMatrixAt(index++, dummy.matrix);
         }
         // Bottom block (F-J)
         for (let row = 1; row <= 5; row++) {
            dummy.position.set(x, 0.51, -row * pitch);
            dummy.updateMatrix();
            meshRef.current.setMatrixAt(index++, dummy.matrix);
         }
         
         // Power rails
         if (col % 6 !== 5) { // Visual gaps every 5 nodes
             dummy.position.set(x, 0.51, 7 * pitch);
             dummy.updateMatrix();
             meshRef.current.setMatrixAt(index++, dummy.matrix);
             
             dummy.position.set(x, 0.51, 8 * pitch);
             dummy.updateMatrix();
             meshRef.current.setMatrixAt(index++, dummy.matrix);
             
             dummy.position.set(x, 0.51, -7 * pitch);
             dummy.updateMatrix();
             meshRef.current.setMatrixAt(index++, dummy.matrix);
             
             dummy.position.set(x, 0.51, -8 * pitch);
             dummy.updateMatrix();
             meshRef.current.setMatrixAt(index++, dummy.matrix);
         }
      }
      meshRef.current.count = index;
      meshRef.current.instanceMatrix.needsUpdate = true;
    }
  }, []);

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, 1000]} castShadow receiveShadow>
      <cylinderGeometry args={[0.12, 0.12, 0.05, 16]} />
      <meshStandardMaterial color="#0f172a" />
    </instancedMesh>
  );
};

const Breadboard3D = () => {
  const { components, wires, addWire, isDebugMode, isTransparentMode, 
          draggingComponentId, setDraggingComponentId, updateComponentPosition,
          draggingExtensionId, setDraggingExtensionId, updateComponentExtension } = useSimulationStore();
  
  const [wireStart, setWireStart] = useState<THREE.Vector3 | null>(null);
  const [wireEnd, setWireEnd] = useState<THREE.Vector3 | null>(null);

  const handlePointerDown = (e: any) => {
    if (e.shiftKey && !draggingComponentId && !draggingExtensionId) {
      e.stopPropagation();
      setWireStart(e.point);
      setWireEnd(e.point);
    }
  };

  const handlePointerMove = (e: any) => {
    const pitch = 0.65;
    if (wireStart && e.shiftKey) {
      e.stopPropagation();
      setWireEnd(e.point);
    } else if (draggingComponentId) {
      e.stopPropagation();
      // Snap real-time component root coordinates
      const snapX = Math.round(e.point.x / pitch) * pitch;
      const snapZ = Math.round(e.point.z / pitch) * pitch;
      updateComponentPosition(draggingComponentId, Math.round((snapX / 0.1) + 60), Math.round((snapZ / 0.1) + 100));
    } else if (draggingExtensionId) {
      e.stopPropagation();
      // Snap real-time extension bounds mapping local offset
      const comp = components.find(c => c.id === draggingExtensionId);
      if (comp) {
         const tX = (comp.x - 60) * 0.1;
         const tZ = (comp.y - 100) * 0.1;
         
         const curSpanX = comp.params?.spanX?.value ?? 4;
         const curSpanZ = comp.params?.spanY?.value ?? 0;
         const rootOffsetX = tX - (curSpanX * pitch) / 2;
         const rootOffsetZ = tZ - (curSpanZ * pitch) / 2;

         const pointSnapX = Math.round(e.point.x / pitch) * pitch;
         const pointSnapZ = Math.round(e.point.z / pitch) * pitch;

         // Dynamic grid delta calculation based on true anchor root
         const gridDeltaX = Math.round((pointSnapX - rootOffsetX) / pitch);
         const gridDeltaZ = Math.round((pointSnapZ - rootOffsetZ) / pitch);

         updateComponentExtension(draggingExtensionId, gridDeltaX, gridDeltaZ);
      }
    }
  };

  const handlePointerUp = (e: any) => {
    if (draggingComponentId) setDraggingComponentId(null);
    if (draggingExtensionId) setDraggingExtensionId(null);
    
    if (wireStart && wireEnd) {
      e.stopPropagation();
      // Translate true 3D spatial points back to arbitrary store coordinate system format
      addWire({
        id: Math.random().toString(36).substr(2, 9),
        color: 'red', // Example default
        points: [
          { x: (wireStart.x / 0.1) + 60, y: (wireStart.z / 0.1) + 100, z: wireStart.y },
          { x: (wireEnd.x / 0.1) + 60, y: (wireEnd.z / 0.1) + 100, z: wireEnd.y }
        ]
      });
      setWireStart(null);
      setWireEnd(null);
    }
  };

  return (
    <Canvas 
       camera={{ position: [0, 20, 30], fov: 45 }} shadows dpr={[1, 2]}
    >
      {/* Disable orbiting when user drags something to avoid spiky camera issues */}
      <OrbitControls makeDefault minDistance={5} maxDistance={100} maxPolarAngle={Math.PI / 2 - 0.05} enabled={!draggingComponentId && !draggingExtensionId && !wireStart} />
      
      <DropReceiver />
      
      <color attach="background" args={['#0f172a']} />
      <ambientLight intensity={0.6} />
      <directionalLight position={[10, 30, 20]} intensity={1.5} castShadow shadow-mapSize={1024} />
      
      {/* Visual reference plane for debugging / scale */}
      {isDebugMode && <DreiGrid args={[100, 100]} infiniteGrid fadeDistance={100} cellColor="red" />}

      {/* Main Breadboard Chassis Model with Transparent X-Ray capability */}
      <group name="breadboard" position={[0, -0.5, 0]}>
        {/* Main box */}
        <mesh receiveShadow onPointerDown={handlePointerDown} onPointerMove={handlePointerMove} onPointerUp={handlePointerUp}>
          <boxGeometry args={[40, 1, 15]} />
          <meshPhysicalMaterial 
            color={isTransparentMode ? "#ffffff" : "#e2e8f0"} 
            metalness={0.1} 
            roughness={isTransparentMode ? 0.1 : 0.4} 
            transparent={isTransparentMode}
            opacity={isTransparentMode ? 0.25 : 1}
            transmission={isTransparentMode ? 0.9 : 0} // Glass look
            ior={1.5}
          />
        </mesh>
        
        {/* Render precise standard Breadboard Holes */}
        <BreadboardHoles />
        
        {/* Internal Metallic Terminal Strips mapping representing holes connectivity */}
        {isTransparentMode && (
          <group position={[0, 0, 0]}>
             {/* Center gap dividing top bottom, render lines horizontally */}
             {Array.from({length: 60}).map((_, i) => (
                <React.Fragment key={i}>
                  <mesh position={[-19.5 + i*0.65, -0.4, 2.5]}>
                    <boxGeometry args={[0.4, 0.1, 4.5]} />
                    <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.2} />
                  </mesh>
                  <mesh position={[-19.5 + i*0.65, -0.4, -2.5]}>
                    <boxGeometry args={[0.4, 0.1, 4.5]} />
                    <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.2} />
                  </mesh>
                </React.Fragment>
             ))}
             {/* Power rails */}
             <mesh position={[0, -0.4, 6]}>
                <boxGeometry args={[39, 0.1, 0.4]} />
                <meshStandardMaterial color="#ef4444" metalness={0.9} roughness={0.2} />
             </mesh>
             <mesh position={[0, -0.4, -6]}>
                <boxGeometry args={[39, 0.1, 0.4]} />
                <meshStandardMaterial color="#3b82f6" metalness={0.9} roughness={0.2} />
             </mesh>
          </group>
        )}
      </group>

      {/* Renders components in 3D */}
      <group name="components">
         {components.map(c => (
            <RenderComponent3D key={c.id} component={c} />
         ))}
      </group>
      
      {/* Dynamic Splines for Wires */}
      <group name="wires">
         {wires.map((w: any) => {
           // Provide basic arch arc calculation for CatmullRom Curve
           const p1 = new THREE.Vector3((w.points[0].x - 60) * 0.1, 0.2, (w.points[0].y - 100) * 0.1);
           const p2 = new THREE.Vector3((w.points[1].x - 60) * 0.1, 0.2, (w.points[1].y - 100) * 0.1);
           const mid = new THREE.Vector3().addVectors(p1, p2).multiplyScalar(0.5);
           mid.y += p1.distanceTo(p2) * 0.3; // Arch height based on distance
           const path = new THREE.CatmullRomCurve3([p1, mid, p2]);
           
           return (
             <group key={w.id}>
               <mesh position={p1}>
                 <sphereGeometry args={[0.2]} />
                 <meshStandardMaterial color={w.color} />
               </mesh>
               <mesh position={p2}>
                 <sphereGeometry args={[0.2]} />
                 <meshStandardMaterial color={w.color} />
               </mesh>
               {/* 3D Tube generation over the path */}
               <mesh>
                 <tubeGeometry args={[path, 20, 0.1, 8, false]} />
                 <meshStandardMaterial color={w.color} roughness={0.3} />
               </mesh>
             </group>
           )
         })}
         
         {/* Live wire drawing preview */}
         {wireStart && wireEnd && (
            <Line 
               points={[wireStart, wireEnd]}
               color="orange"
               lineWidth={3}
               dashed
            />
         )}
      </group>
    </Canvas>
  );
};

const DropReceiver = () => {
  const { pendingDrop, setPendingDrop, addComponent } = useSimulationStore();
  const { camera } = useThree();

  useEffect(() => {
    if (pendingDrop) {
      const { clientX, clientY, type, domRect } = pendingDrop;
      const x = ((clientX - domRect.left) / domRect.width) * 2 - 1;
      const y = -((clientY - domRect.top) / domRect.height) * 2 + 1;
      
      const raycaster = new THREE.Raycaster();
      raycaster.setFromCamera(new THREE.Vector2(x, y), camera);
      const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
      const target = new THREE.Vector3();
      raycaster.ray.intersectPlane(plane, target);
      
      if (target) {
        // Snap to grid
        const snapPitch = 0.65; // Internal breadboard line mapping distance
        const tX = Math.round(target.x / snapPitch) * snapPitch;
        const tZ = Math.round(target.z / snapPitch) * snapPitch;
        
        // Recover properties base on registry defaults
        const registryDef = COMPONENT_REGISTRY[type];
        
        addComponent({
          id: Math.random().toString(36).substr(2, 9),
          type,
          x: (tX / 0.1) + 60, // Convert back to unified store grid
          y: (tZ / 0.1) + 100,
          rotation: 0,
          params: registryDef?.properties ? Object.fromEntries(
            Object.entries(registryDef.properties).map(([k, v]: any) => [k, { ...v }])
          ) : {},
          nodes: []
        });
      }
      setPendingDrop(null);
    }
  }, [pendingDrop, camera, addComponent, setPendingDrop]);

  return null;
};

export default Breadboard3D;
