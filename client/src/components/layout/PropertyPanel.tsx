import React from 'react';
import { Settings, Play, Pause, Trash2 } from 'lucide-react';
import { useSimulationStore } from '../../store/useSimulationStore';
import { useLearningStore } from '../../store/useLearningStore';
import { COMPONENT_REGISTRY } from '../../registry/components';

const PropertyPanel = () => {
  const [activeTab, setActiveTab] = React.useState<'properties' | 'instructions'>('properties');
  
  const { isRunning, toggleSimulation, selectedComponentId, components, updateComponentParams, removeComponent } = useSimulationStore();
  
  const { isLearningMode, getExperiment, currentStepIndex, nextStep, prevStep } = useLearningStore();
  const currentExp = getExperiment();
  const currentStep = currentExp?.steps[currentStepIndex];

  // Auto-switch to instructions tab when learning mode becomes active
  React.useEffect(() => {
    if (isLearningMode) setActiveTab('instructions');
    else setActiveTab('properties');
  }, [isLearningMode]);
  
  const selectedComponent = components.find(c => c.id === selectedComponentId);
  const def = selectedComponent ? COMPONENT_REGISTRY[selectedComponent.type] : null;

  return (
    <div style={{
      width: '320px',
      height: '100%',
      backgroundColor: 'var(--bg-secondary)',
      borderLeft: '1px solid var(--border-color)',
      display: 'flex',
      flexDirection: 'column',
    }}>
      <div style={{
        padding: '16px 20px',
        borderBottom: '1px solid var(--border-color)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        {isLearningMode ? (
          <div style={{ display: 'flex', gap: '8px', border: '1px solid var(--border-color)', borderRadius: '6px', overflow: 'hidden' }}>
            <button
               onClick={() => setActiveTab('instructions')}
               style={{ padding: '6px 12px', border: 'none', cursor: 'pointer', fontWeight: 600, fontSize: '0.9rem', backgroundColor: activeTab === 'instructions' ? 'var(--accent-green)' : 'transparent', color: activeTab === 'instructions' ? 'white' : 'var(--text-secondary)' }}
            >
              Guide
            </button>
            <button
               onClick={() => setActiveTab('properties')}
               style={{ padding: '6px 12px', border: 'none', cursor: 'pointer', fontWeight: 600, fontSize: '0.9rem', backgroundColor: activeTab === 'properties' ? 'var(--accent-blue)' : 'transparent', color: activeTab === 'properties' ? 'white' : 'var(--text-secondary)' }}
            >
              Properties
            </button>
          </div>
        ) : (
          <h2 style={{ fontSize: '1.1rem', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Settings size={20} /> Properties
          </h2>
        )}
        <button 
          onClick={toggleSimulation}
          style={{
            backgroundColor: isRunning ? 'var(--accent-red)' : 'var(--accent-green)',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            padding: '8px 16px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontWeight: '500',
            transition: 'opacity 0.2s'
          }}
          onMouseEnter={e => e.currentTarget.style.opacity = '0.9'}
          onMouseLeave={e => e.currentTarget.style.opacity = '1'}
        >
          {isRunning ? <Pause size={16} /> : <Play size={16} />}
          {isRunning ? 'Stop' : 'Simulate'}
        </button>
      </div>

      <div style={{ padding: '20px', flex: 1, overflowY: 'auto' }}>
        {activeTab === 'instructions' && isLearningMode && currentExp && currentStep ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <h3 style={{ fontSize: '1.2rem', margin: 0, color: 'var(--text-primary)' }}>{currentExp.title}</h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', margin: 0, lineHeight: '1.5' }}>{currentExp.theory}</p>
            
            <div style={{ marginTop: '16px', padding: '16px', backgroundColor: 'var(--bg-primary)', borderRadius: '8px', border: '1px solid var(--accent-green)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                 <span style={{ fontSize: '0.8rem', color: 'var(--accent-green)', fontWeight: 600, textTransform: 'uppercase' }}>
                   Step {currentStepIndex + 1} of {currentExp.steps.length}
                 </span>
              </div>
              <h4 style={{ margin: '0 0 8px 0', fontSize: '1.05rem', color: 'white' }}>{currentStep.title}</h4>
              <p style={{ margin: 0, fontSize: '0.95rem', color: 'var(--text-secondary)', lineHeight: '1.6' }}>
                {currentStep.instruction}
              </p>
              
              {currentStep.aiHints && currentStep.aiHints.length > 0 && (
                <div style={{ marginTop: '16px', padding: '12px', backgroundColor: 'rgba(59, 130, 246, 0.1)', borderRadius: '6px', borderLeft: '3px solid var(--accent-blue)' }}>
                   <span style={{ fontSize: '0.8rem', color: 'var(--accent-blue)', fontWeight: 600, display: 'block', marginBottom: '4px' }}>AI Assistant Hint</span>
                   <ul style={{ margin: 0, paddingLeft: '16px', color: 'var(--text-primary)', fontSize: '0.85rem' }}>
                     {currentStep.aiHints.map((hint, i) => <li key={i}>{hint}</li>)}
                   </ul>
                </div>
              )}
            </div>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '16px' }}>
              <button 
                onClick={prevStep} 
                disabled={currentStepIndex === 0}
                style={{ padding: '8px 16px', borderRadius: '4px', border: '1px solid var(--border-color)', backgroundColor: 'transparent', color: currentStepIndex === 0 ? 'var(--border-color)' : 'white', cursor: currentStepIndex === 0 ? 'not-allowed' : 'pointer' }}
              >
                Previous
              </button>
              <button 
                onClick={nextStep} 
                disabled={currentStepIndex === currentExp.steps.length - 1}
                style={{ padding: '8px 16px', borderRadius: '4px', border: 'none', backgroundColor: currentStepIndex === currentExp.steps.length - 1 ? 'var(--border-color)' : 'var(--accent-green)', color: 'white', cursor: currentStepIndex === currentExp.steps.length - 1 ? 'not-allowed' : 'pointer', fontWeight: 600 }}
              >
                Next Step
              </button>
            </div>
          </div>
        ) : (
          !selectedComponent || !def ? (
            <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', textAlign: 'center', marginTop: '40px' }}>
              Select a component on the breadboard to edit its properties.
            </div>
          ) : (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <div>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--accent-blue)', margin: 0 }}>{def.name}</h3>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>ID: {selectedComponent.id}</span>
                </div>
                <button
                  onClick={() => removeComponent(selectedComponent.id)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--accent-red)',
                    cursor: 'pointer',
                    padding: '8px',
                    borderRadius: '4px',
                    backgroundColor: 'rgba(239, 68, 68, 0.1)'
                  }}
                  title="Delete Component"
                >
                  <Trash2 size={18} />
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <h4 style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px' }}>
                  Parameters
                </h4>
                
                {Object.entries(def.properties || {}).map(([key, propDef]) => (
                  <div key={key} style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label style={{ fontSize: '0.9rem', color: 'var(--text-primary)', textTransform: 'capitalize' }}>
                      {key.replace('_', ' ')}
                    </label>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <input 
                        type="number" 
                        value={selectedComponent.params[key]?.value ?? propDef.value}
                        onChange={(e) => updateComponentParams(selectedComponent.id, { [key]: { ...propDef, ...selectedComponent.params[key], value: e.target.value } })}
                        style={{
                          flex: 1,
                          padding: '8px 12px',
                          backgroundColor: 'var(--bg-primary)',
                          border: '1px solid var(--border-color)',
                          borderRadius: '6px',
                          color: 'var(--text-primary)',
                          outline: 'none'
                        }}
                      />
                      {key === 'resistance' || key === 'capacitance' ? (
                         <select 
                            value={selectedComponent.params[key]?.unit ?? propDef.unit}
                            onChange={(e) => updateComponentParams(selectedComponent.id, { [key]: { ...propDef, ...selectedComponent.params[key], unit: e.target.value } })}
                            style={{
                              padding: '8px',
                              backgroundColor: 'var(--bg-secondary)',
                              border: '1px solid var(--border-color)',
                              borderRadius: '6px',
                              color: 'white',
                              outline: 'none',
                              cursor: 'pointer'
                            }}
                         >
                            {key === 'resistance' && ['Ω', 'kΩ', 'MΩ'].map(u => <option key={u} value={u}>{u}</option>)}
                            {key === 'capacitance' && ['pF', 'nF', 'µF', 'mF'].map(u => <option key={u} value={u}>{u}</option>)}
                         </select>
                      ) : (
                         <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', minWidth: '30px' }}>
                           {propDef.unit}
                         </span>
                      )}
                    </div>
                  </div>
                ))}
                
                {Object.keys(def.properties || {}).length === 0 && (
                  <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', fontStyle: 'italic' }}>
                    No editable parameters for this component.
                  </div>
                )}
              </div>
            </div>
          )
        )}
      </div>
    </div>
  );
};

export default PropertyPanel;
