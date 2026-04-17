import React from 'react';
import { Grid, Bug, Eye } from 'lucide-react';
import Breadboard3D from '../board/Breadboard3D';

import { useSimulationStore } from '../../store/useSimulationStore';
import { useLearningStore } from '../../store/useLearningStore';

const EditorArea = () => {
  const isDebugMode = useSimulationStore(state => state.isDebugMode);
  const toggleDebugMode = useSimulationStore(state => state.toggleDebugMode);
  const isTransparentMode = useSimulationStore(state => state.isTransparentMode);
  const toggleTransparentMode = useSimulationStore(state => state.toggleTransparentMode);
  const setPendingDrop = useSimulationStore(state => state.setPendingDrop);
  
  const { isLearningMode, exitExperiment } = useLearningStore();

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const dataString = e.dataTransfer.getData('componentData');
    if (dataString) {
      try {
        const compDef = JSON.parse(dataString);
        const rect = e.currentTarget.getBoundingClientRect();
        
        // Pass generic drop coordinate request to the 3D Raycaster context
        setPendingDrop({
          type: compDef.id,
          clientX: e.clientX,
          clientY: e.clientY,
          domRect: rect
        });
        
      } catch (err) {
        console.error("Failed to parse dropped component data", err);
      }
    }
  };

  return (
    <div style={{
      flex: 1,
      height: '100%',
      backgroundColor: 'var(--bg-primary)',
      display: 'flex',
      flexDirection: 'column',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Top Bar for Tool options */}
      <div style={{
        height: '56px',
        borderBottom: '1px solid var(--border-color)',
        display: 'flex',
        alignItems: 'center',
        padding: '0 20px',
        backgroundColor: 'rgba(30, 41, 59, 0.8)',
        backdropFilter: 'blur(10px)',
        zIndex: 10
      }}>
        <div style={{ color: 'var(--text-secondary)', display: 'flex', gap: '16px', alignItems: 'center' }}>
          {isLearningMode && (
             <span style={{ 
               display: 'flex', alignItems: 'center', gap: '8px', 
               padding: '4px 12px', backgroundColor: 'var(--accent-green)', 
               color: 'white', borderRadius: '4px', fontWeight: 600, fontSize: '0.85rem'
             }}>
               Learning Mode Active
               <span 
                 onClick={exitExperiment} 
                 style={{ marginLeft: '8px', cursor: 'pointer', opacity: 0.8, textDecoration: 'underline' }}
               >
                 Exit
               </span>
             </span>
          )}
          <span style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
            <Grid size={18} /> Toggle Grid
          </span>
          <span onClick={toggleDebugMode} style={{ display: 'flex', alignItems: 'center', gap: '4px', cursor: 'pointer', color: isDebugMode ? 'var(--accent-red)' : 'var(--text-secondary)' }}>
            <Bug size={18} /> Debug {isDebugMode ? 'On' : 'Off'}
          </span>
          <span onClick={toggleTransparentMode} style={{ display: 'flex', alignItems: 'center', gap: '4px', cursor: 'pointer', color: isTransparentMode ? 'var(--accent-blue)' : 'var(--text-secondary)' }}>
            <Eye size={18} /> X-Ray
          </span>
        </div>
      </div>

      {/* Main 3D Canvas Area */}
      <div 
        style={{
          flex: 1,
          position: 'relative',
        }}
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleDrop}
      >
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          overflow: 'hidden', 
        }}>
           <Breadboard3D />
        </div>
      </div>
    </div>
  );
};

export default EditorArea;
