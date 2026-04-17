import { useEffect, useRef } from 'react';
import { useSimulationStore } from '../store/useSimulationStore';

export const useSimulationEngine = () => {
  const workerRef = useRef<Worker | null>(null);
  const { components, wires, isRunning } = useSimulationStore();

  useEffect(() => {
    const worker = new Worker(new URL('../simulation/worker.ts', import.meta.url), { type: 'module' });
    workerRef.current = worker;
    
    worker.onmessage = (e) => {
      if (e.data.type === 'SIMULATION_TICK') {
         // Future: Dispatch voltages to store
         // const payload = e.data.payload;
         // updateNodeVoltages(payload.nodes);
      }
    };
    
    return () => worker.terminate();
  }, []);
  
  useEffect(() => {
    workerRef.current?.postMessage({ type: 'UPDATE_COMPONENTS', payload: components });
  }, [components]);
  
  useEffect(() => {
    workerRef.current?.postMessage({ type: 'UPDATE_WIRES', payload: wires });
  }, [wires]);
  
  useEffect(() => {
    workerRef.current?.postMessage({ type: isRunning ? 'START' : 'STOP' });
  }, [isRunning]);
};
