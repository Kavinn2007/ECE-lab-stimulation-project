import React, { useState, useMemo } from 'react';
import { Search, ChevronDown, ChevronRight, Zap, Link, AlignJustify, Cpu, Maximize, Server, Settings, Monitor, ToggleLeft, Rss, Activity, Layout } from 'lucide-react';
import { COMPONENT_CATEGORIES, COMPONENT_REGISTRY } from '../../registry/components';
import type { ComponentDefinition } from '../../registry/components';
import { EXPERIMENTS } from '../../registry/experiments';
import { useLearningStore } from '../../store/useLearningStore';

const IconMap: Record<string, any> = {
  Zap, Link, AlignJustify, Cpu, Maximize, Server, Settings, Monitor, ToggleLeft, Rss, Activity, Layout
};

const DraggableComponent = ({ comp }: { comp: ComponentDefinition }) => {
  const [showTooltip, setShowTooltip] = useState(false);
  
  return (
    <div
      style={{
        padding: '10px 14px',
        backgroundColor: 'var(--bg-panel)',
        borderRadius: '6px',
        border: '1px solid var(--border-color)',
        cursor: 'grab',
        userSelect: 'none',
        position: 'relative',
        fontSize: '0.85rem',
        transition: 'all 0.2s ease',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = 'var(--accent-blue)';
        setShowTooltip(true);
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = 'var(--border-color)';
        setShowTooltip(false);
      }}
      onDragStart={(e) => {
        e.dataTransfer.setData('componentData', JSON.stringify(comp));
      }}
      draggable
    >
      {comp.name}
      
      {showTooltip && (
        <div style={{
          position: 'absolute',
          left: '105%',
          top: '0',
          backgroundColor: 'rgba(15, 23, 42, 0.95)',
          border: '1px solid var(--border-color)',
          padding: '10px',
          borderRadius: '6px',
          width: '200px',
          zIndex: 100,
          boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.5)',
          pointerEvents: 'none'
        }}>
          <h4 style={{ margin: '0 0 4px 0', fontSize: '0.9rem', color: 'var(--accent-blue)' }}>{comp.name}</h4>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
            <strong>Func:</strong> {comp.description || 'N/A'}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
            <strong>Pins:</strong> {comp.pins}
          </div>
        </div>
      )}
    </div>
  );
};

const CategoryBlock = ({ category, components, term }: { category: any, components: ComponentDefinition[], term: string }) => {
  // If searching, auto-expand, otherwise normally closed unless clicked. Default open if first?
  const [isOpen, setIsOpen] = useState(term.length > 0);
  
  // Update open state if search term changes
  React.useEffect(() => {
    if (term.length > 0) setIsOpen(true);
  }, [term]);

  if (components.length === 0) return null;

  const IconCat = IconMap[category.icon] || Activity;

  return (
    <div style={{ marginBottom: '16px' }}>
      <div 
        onClick={() => setIsOpen(!isOpen)}
        style={{ 
          display: 'flex', alignItems: 'center', gap: '8px', 
          cursor: 'pointer', padding: '4px 0',
          color: isOpen ? 'var(--text-primary)' : 'var(--text-secondary)'
        }}>
        {isOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
        <IconCat size={16} color={isOpen ? "var(--accent-blue)" : "inherit"} />
        <h3 style={{ fontSize: '0.85rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          {category.name}
        </h3>
      </div>
      
      {isOpen && (
        <div style={{ display: 'grid', gap: '8px', marginTop: '8px', paddingLeft: '24px' }}>
          {components.map(comp => (
            <DraggableComponent key={comp.id} comp={comp} />
          ))}
        </div>
      )}
    </div>
  );
};

const Sidebar = () => {
  const [activeTab, setActiveTab] = useState<'components' | 'experiments'>('components');
  const [searchTerm, setSearchTerm] = useState('');
  const startExperiment = useLearningStore(s => s.startExperiment);
  
  const allComponents = Object.values(COMPONENT_REGISTRY);
  
  const filteredCategories = useMemo(() => {
    return COMPONENT_CATEGORIES.map(cat => ({
      ...cat,
      items: allComponents.filter(c => 
        c.category === cat.id && 
        (c.name.toLowerCase().includes(searchTerm.toLowerCase()) || c.id.toLowerCase().includes(searchTerm.toLowerCase()))
      )
    })).filter(cat => cat.items.length > 0);
  }, [searchTerm, allComponents]);

  return (
    <div style={{
      width: '320px',
      height: '100%',
      backgroundColor: 'var(--bg-secondary)',
      borderRight: '1px solid var(--border-color)',
      display: 'flex',
      flexDirection: 'column',
    }}>
      <div style={{ padding: '20px', borderBottom: '1px solid var(--border-color)' }}>
        <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
           <button 
             onClick={() => setActiveTab('components')}
             style={{
               flex: 1, padding: '8px', borderRadius: '6px', border: 'none', cursor: 'pointer',
               backgroundColor: activeTab === 'components' ? 'var(--accent-blue)' : 'var(--bg-primary)',
               color: activeTab === 'components' ? '#fff' : 'var(--text-secondary)',
               fontWeight: 600
             }}>
             Components
           </button>
           <button 
             onClick={() => setActiveTab('experiments')}
             style={{
               flex: 1, padding: '8px', borderRadius: '6px', border: 'none', cursor: 'pointer',
               backgroundColor: activeTab === 'experiments' ? 'var(--accent-green)' : 'var(--bg-primary)',
               color: activeTab === 'experiments' ? '#fff' : 'var(--text-secondary)',
               fontWeight: 600
             }}>
             Experiments
           </button>
        </div>
        
        {/* Search Bar */}
        <div style={{ position: 'relative' }}>
          <Search size={16} color="var(--text-secondary)" style={{ position: 'absolute', left: '12px', top: '10px' }} />
          <input 
            type="text" 
            placeholder={activeTab === 'components' ? "Search components..." : "Search experiments..."}

            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              width: '100%',
              padding: '8px 12px 8px 36px',
              backgroundColor: 'var(--bg-primary)',
              border: '1px solid var(--border-color)',
              borderRadius: '6px',
              color: 'var(--text-primary)',
              fontSize: '0.9rem',
              outline: 'none'
            }}
          />
        </div>
      </div>

      <div style={{ padding: '20px', overflowY: 'auto', flex: 1 }}>
        {activeTab === 'components' ? (
           filteredCategories.length > 0 ? (
             filteredCategories.map(cat => (
               <CategoryBlock key={cat.id} category={cat} components={cat.items} term={searchTerm} />
             ))
           ) : (
             <div style={{ color: 'var(--text-secondary)', textAlign: 'center', marginTop: '20px', fontSize: '0.9rem' }}>
               No components found.
             </div>
           )
        ) : (
           <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
             {Object.values(EXPERIMENTS)
               .filter(exp => exp.title.toLowerCase().includes(searchTerm.toLowerCase()))
               .map(exp => (
                 <div 
                   key={exp.id}
                   onClick={() => startExperiment(exp.id)}
                   style={{
                     padding: '16px',
                     backgroundColor: 'var(--bg-panel)',
                     borderRadius: '8px',
                     border: '1px solid var(--border-color)',
                     cursor: 'pointer',
                     transition: 'all 0.2s ease',
                   }}
                   onMouseEnter={(e) => e.currentTarget.style.borderColor = 'var(--accent-green)'}
                   onMouseLeave={(e) => e.currentTarget.style.borderColor = 'var(--border-color)'}
                 >
                   <div style={{ fontSize: '0.75rem', color: 'var(--accent-green)', fontWeight: 600, marginBottom: '4px', textTransform: 'uppercase' }}>
                     {exp.category}
                   </div>
                   <h3 style={{ margin: '0 0 8px 0', fontSize: '1rem', color: 'var(--text-primary)' }}>{exp.title}</h3>
                   <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
                     {exp.description}
                   </p>
                 </div>
             ))}
           </div>
        )}
      </div>
    </div>
  );
};

export default Sidebar;
