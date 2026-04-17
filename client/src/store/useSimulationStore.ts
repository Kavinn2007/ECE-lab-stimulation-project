import { create } from 'zustand';

export interface CircuitNode {
  id: string;
  voltage: number;
}

export interface CircuitComponent {
  id: string;
  type: string;
  x: number;
  y: number;
  rotation: number;
  params: Record<string, any>;
  nodes: string[]; // Connected node IDs
}

export interface Wire {
  id: string;
  startNodeId?: string;
  endNodeId?: string;
  color: string;
  points?: { x: number, y: number, z: number }[];
}

interface SimulationState {
  nodes: CircuitNode[];
  components: CircuitComponent[];
  wires: Wire[];
  isRunning: boolean;
  draggingComponentId: string | null;
  draggingExtensionId: string | null;
  setDraggingComponentId: (id: string | null) => void;
  setDraggingExtensionId: (id: string | null) => void;
  updateComponentPosition: (id: string, x: number, y: number) => void;
  updateComponentExtension: (id: string, dx: number, dy: number) => void;
  updateComponentParams: (id: string, params: Record<string, any>) => void;
  updateComponentRotation: (id: string, angle: number) => void;
  removeComponent: (id: string) => void;
  addWire: (wire: Wire) => void;
  toggleSimulation: () => void;
  toggleDebugMode: () => void;
  toggleTransparentMode: () => void;
  
  selectedComponentId: string | null;
  selectComponent: (id: string | null) => void;
  isDebugMode: boolean;
  isTransparentMode: boolean;
  
  pendingDrop: { type: string, clientX: number, clientY: number, domRect: DOMRect } | null;
  setPendingDrop: (dropData: any) => void;
}

export const useSimulationStore = create<SimulationState>((set) => ({
  nodes: [],
  components: [],
  wires: [],
  isRunning: false,
  
  addComponent: (c) => set((state) => ({ components: [...state.components, c] })),
  
  updateComponentPosition: (id, x, y) => set((state) => ({
    components: state.components.map((c) => c.id === id ? { ...c, x, y } : c)
  })),
  updateComponentExtension: (id, dx, dy) => set((state) => ({
    components: state.components.map(c => 
      c.id === id ? { 
        ...c, 
        params: { 
          ...c.params, 
          spanX: { value: dx, unit: '' },
          spanY: { value: dy, unit: '' }
        } 
      } : c
    )
  })),
  
  removeComponent: (id) => set((state) => ({
    components: state.components.filter((c) => c.id !== id),
    selectedComponentId: state.selectedComponentId === id ? null : state.selectedComponentId
  })),

  updateComponentParams: (id, params) => set((state) => ({
    components: state.components.map((c) => c.id === id ? { ...c, params: { ...c.params, ...params } } : c)
  })),

  updateComponentRotation: (id, angle) => set((state) => ({
    components: state.components.map((c) => c.id === id ? { ...c, rotation: (c.rotation + angle) % 360 } : c)
  })),

  addWire: (w) => set((state) => ({ wires: [...state.wires, w] })),
  
  toggleSimulation: () => set((state) => ({ isRunning: !state.isRunning })),
  toggleDebugMode: () => set((state) => ({ isDebugMode: !state.isDebugMode })),
  toggleTransparentMode: () => set((state) => ({ isTransparentMode: !state.isTransparentMode })),
  
  selectedComponentId: null,
  selectComponent: (id) => set({ selectedComponentId: id }),
  isDebugMode: false,
  isTransparentMode: false,
  
  pendingDrop: null,
  setPendingDrop: (dropData) => set({ pendingDrop: dropData }),
  
  draggingComponentId: null,
  draggingExtensionId: null,
  setDraggingComponentId: (id) => set({ draggingComponentId: id }),
  setDraggingExtensionId: (id) => set({ draggingExtensionId: id })
}));
