import React from 'react';
import Sidebar from './components/layout/Sidebar';
import PropertyPanel from './components/layout/PropertyPanel';
import EditorArea from './components/layout/EditorArea';
import { useSimulationEngine } from './hooks/useSimulationEngine';
import './index.css';

function App() {
  useSimulationEngine();
  
  return (
    <div style={{
      display: 'flex',
      width: '100vw',
      height: '100vh',
      flexDirection: 'row',
      backgroundColor: 'var(--bg-primary)',
      color: 'var(--text-primary)'
    }}>
      <Sidebar />
      <EditorArea />
      <PropertyPanel />
    </div>
  );
}

export default App;
