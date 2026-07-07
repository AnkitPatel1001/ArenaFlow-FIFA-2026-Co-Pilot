import React, { useState } from 'react';
import { MapPin, Sparkles, RefreshCw, Eye } from 'lucide-react';

interface MapNode {
  id: string;
  name: string;
  type: 'gate' | 'restroom' | 'transit' | 'food';
  x: number; // percentage
  y: number; // percentage
  density: 'low' | 'medium' | 'high';
  queueTime: number; // minutes
  capacity: number; // percentage
  description: string;
  aiTip: string;
}

const INITIAL_NODES: MapNode[] = [
  {
    id: 'gate-a',
    name: 'Gate A (North Entrance)',
    type: 'gate',
    x: 50,
    y: 10,
    density: 'medium',
    queueTime: 12,
    capacity: 65,
    description: 'Main entrance for north ticket holders. Access to Sections 100-110 & 200-210.',
    aiTip: 'Queue is moderate. Proceed through the left security lanes for faster processing.'
  },
  {
    id: 'gate-b',
    name: 'Gate B (East Entrance)',
    type: 'gate',
    x: 85,
    y: 50,
    density: 'high',
    queueTime: 18,
    capacity: 88,
    description: 'Entrance nearest to Transit Station A. High fan volume from trains.',
    aiTip: 'High congestion. If commuting via train, walk 3 minutes north to enter through Gate A instead.'
  },
  {
    id: 'gate-c',
    name: 'Gate C (West Entrance)',
    type: 'gate',
    x: 15,
    y: 50,
    density: 'low',
    queueTime: 5,
    capacity: 30,
    description: 'Main entrance for west parking lot. Access to Sections 125-140.',
    aiTip: 'Highly recommended. Minimal crowd lines. Ideal access for immediate entrance.'
  },
  {
    id: 'gate-d',
    name: 'Gate D (South Entrance)',
    type: 'gate',
    x: 50,
    y: 90,
    density: 'medium',
    queueTime: 8,
    capacity: 45,
    description: 'South ticket entrance. Ramps to upper levels.',
    aiTip: 'Queue is stable. Regular flow. Wheelchair ramp accessible with no wait.'
  },
  {
    id: 'restroom-1',
    name: 'Restroom Block L1 (Sec 118)',
    type: 'restroom',
    x: 35,
    y: 35,
    density: 'low',
    queueTime: 2,
    capacity: 20,
    description: 'Level 1 gender-neutral and accessible restrooms near concession area.',
    aiTip: 'Extremely clear. Restrooms in Section 112 are heavily crowded; walk here to save 10 min.'
  },
  {
    id: 'restroom-2',
    name: 'Restroom Block L2 (Sec 205)',
    type: 'restroom',
    x: 65,
    y: 65,
    density: 'high',
    queueTime: 11,
    capacity: 90,
    description: 'Level 2 restroom block near active bars.',
    aiTip: 'Restroom wait is 11 minutes. Try taking the stairs down to Level 1, Section 118 for a 2-minute wait.'
  },
  {
    id: 'food-court',
    name: 'Pitchside Food Oasis (Sec 104)',
    type: 'food',
    x: 30,
    y: 70,
    density: 'high',
    queueTime: 15,
    capacity: 85,
    description: 'Major food court. Serves Pitchside Burgers, World Cup Tacos, Beverages.',
    aiTip: 'High queues. Use the FIFA pre-order feature on the app to pick up at counter 4 without queueing.'
  },
  {
    id: 'transit-hub',
    name: 'Shuttle Pickup Zone B',
    type: 'transit',
    x: 82,
    y: 82,
    density: 'low',
    queueTime: 4,
    capacity: 25,
    description: 'Stadium express buses to downtown. Shuttles arrive every 8 minutes.',
    aiTip: 'Buses are running on time. Excellent eco-friendly transport option.'
  },
  {
    id: 'transit-station',
    name: 'Transit Station A (Train Line)',
    type: 'transit',
    x: 90,
    y: 20,
    density: 'high',
    queueTime: 22,
    capacity: 95,
    description: 'Regional train platform linking directly to Manhattan/New York Central.',
    aiTip: 'Peak congestion expected post-match. Consider taking express shuttle Zone B to bypass train congestion.'
  }
];

export const WayfindingMap: React.FC = () => {
  const [selectedNode, setSelectedNode] = useState<MapNode>(INITIAL_NODES[2]); // Default Gate C
  const [nodes, setNodes] = useState<MapNode[]>(INITIAL_NODES);
  const [filterType, setFilterType] = useState<string>('all');
  const [isSimulating, setIsSimulating] = useState<boolean>(false);

  const handleSimulateChange = () => {
    setIsSimulating(true);
    setTimeout(() => {
      // Alter queue times and density randomly for demonstration
      const modified = nodes.map(node => {
        const changes: Partial<MapNode> = {};
        if (node.id === 'gate-b') {
          changes.density = 'medium';
          changes.queueTime = 10;
          changes.capacity = 55;
          changes.aiTip = 'Congestion cleared! Train flow has normalized. Proceed for entry.';
        } else if (node.id === 'gate-c') {
          changes.density = 'medium';
          changes.queueTime = 9;
          changes.capacity = 60;
          changes.aiTip = 'Gate C capacity rising. Suggest using Gate D for lower queue times.';
        } else {
          // generic small adjustments
          const randomVal = Math.random() > 0.5 ? 1 : -1;
          const newQueue = Math.max(1, node.queueTime + randomVal);
          changes.queueTime = newQueue;
          changes.density = newQueue > 12 ? 'high' : newQueue > 6 ? 'medium' : 'low';
        }
        return { ...node, ...changes };
      });
      setNodes(modified);
      
      // Update selected node references
      const currentSelected = modified.find(n => n.id === selectedNode.id);
      if (currentSelected) {
        setSelectedNode(currentSelected);
      }
      setIsSimulating(false);
    }, 1000);
  };

  const getDensityColor = (density: string) => {
    if (density === 'low') return 'green';
    if (density === 'medium') return 'amber';
    return 'red';
  };

  const filteredNodes = nodes.filter(node => filterType === 'all' || node.type === filterType);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      
      {/* Map Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px' }}>
        <div>
          <h2 style={{ fontSize: '22px', color: '#fff', fontFamily: 'var(--font-header)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
            Interactive Wayfinding & Crowd Monitor
          </h2>
          <p style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
            Real-time heatmaps, queue telemetries, and dynamic path recommendations.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button 
            className="btn-primary" 
            style={{ padding: '8px 16px', background: 'transparent', border: '1px solid var(--border-color)', color: '#fff' }}
            onClick={handleSimulateChange}
            disabled={isSimulating}
          >
            <RefreshCw size={14} className={isSimulating ? 'spin-anim' : ''} />
            {isSimulating ? 'Analyzing...' : 'AI Recalculate Flow'}
          </button>
        </div>
      </div>

      {/* Layer Filter buttons */}
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        {['all', 'gate', 'restroom', 'transit', 'food'].map((type) => (
          <button
            key={type}
            className={`suggestion-pill ${filterType === type ? 'active' : ''}`}
            style={{ 
              backgroundColor: filterType === type ? 'var(--color-ops-glow)' : 'rgba(255,255,255,0.05)',
              borderColor: filterType === type ? 'var(--color-ops)' : 'var(--border-color)',
              color: filterType === type ? 'var(--color-ops)' : 'var(--text-secondary)',
              fontWeight: 600,
              textTransform: 'capitalize'
            }}
            onClick={() => setFilterType(type)}
          >
            <Eye size={12} style={{ marginRight: '6px', display: 'inline' }} />
            {type === 'all' ? 'All Stadium Zones' : `${type}s`}
          </button>
        ))}
      </div>

      {/* Map Dashboard Layout */}
      <div className="map-container" role="region" aria-label="Interactive Wayfinding Map Dashboard">
        
        {/* Stadium Diagram representation */}
        <div 
          className="stadium-vector" 
          role="img" 
          aria-label="MetLife Stadium map showing gates, restrooms, food, and transit locations with live wait times. Use Tab key to focus nodes, and press Enter to select."
        >
          <div className="stadium-pitch">
            <div className="pitch-inner">METLIFE ARENA</div>
          </div>

          {/* Render nodes dynamically */}
          {filteredNodes.map((node) => {
            const color = getDensityColor(node.density);
            const isSelected = selectedNode.id === node.id;
            return (
              <div
                key={node.id}
                className={`map-node ${color}`}
                tabIndex={0}
                role="button"
                aria-pressed={isSelected}
                aria-label={`${node.name}, Congestion is ${node.density}, Current queue wait time is ${node.queueTime} minutes.`}
                style={{ 
                  left: `${node.x}%`, 
                  top: `${node.y}%`,
                  transform: isSelected ? 'scale(1.35) translate(-50%, -50%)' : 'translate(-50%, -50%)',
                  boxShadow: isSelected ? `0 0 20px 5px rgba(255, 255, 255, 0.4)` : '',
                  border: isSelected ? '3px solid #fff' : '2px solid rgba(255,255,255,0.8)',
                  zIndex: isSelected ? 11 : 5
                }}
                onClick={() => setSelectedNode(node)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedNode(node);
                  }
                }}
              >
                {node.type === 'gate' && 'G'}
                {node.type === 'restroom' && 'WC'}
                {node.type === 'food' && 'F'}
                {node.type === 'transit' && 'T'}
                
                <span className="map-label" aria-hidden="true">
                  {node.name.split(' ')[0]} ({node.queueTime}m)
                </span>
              </div>
            );
          })}
        </div>

        {/* Selected Zone Side Panel */}
        <div className="map-sidebar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid var(--border-color)', paddingBottom: '10px' }}>
            <MapPin size={18} style={{ color: 'var(--color-gold)' }} />
            <h4 style={{ fontSize: '15px', color: '#fff', fontWeight: 700 }}>Zone Diagnostics</h4>
          </div>

          <div>
            <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#fff' }}>{selectedNode.name}</h3>
            <span style={{ 
              display: 'inline-block',
              marginTop: '5px',
              fontSize: '11px',
              fontWeight: 600,
              padding: '2px 8px',
              borderRadius: '4px',
              textTransform: 'uppercase',
              backgroundColor: selectedNode.density === 'low' ? 'rgba(16,185,129,0.15)' : selectedNode.density === 'medium' ? 'rgba(249,115,22,0.15)' : 'rgba(239,68,68,0.15)',
              color: selectedNode.density === 'low' ? 'var(--color-pitch)' : selectedNode.density === 'medium' ? 'var(--color-warning)' : 'var(--color-danger)'
            }}>
              {selectedNode.density} Congestion
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '10px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Current Queue:</span>
              <span style={{ fontWeight: 700, color: '#fff' }}>{selectedNode.queueTime} mins wait</span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Flow Capacity:</span>
              <span style={{ fontWeight: 700, color: '#fff' }}>{selectedNode.capacity}%</span>
            </div>

            <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '3px', overflow: 'hidden' }}>
              <div style={{ 
                width: `${selectedNode.capacity}%`, 
                height: '100%', 
                background: selectedNode.density === 'low' ? 'var(--color-pitch)' : selectedNode.density === 'medium' ? 'var(--color-warning)' : 'var(--color-danger)' 
              }} />
            </div>

            <div style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: '1.4', background: 'rgba(0,0,0,0.15)', padding: '10px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.02)' }}>
              {selectedNode.description}
            </div>

            {/* AI Recommendation Section */}
            <div style={{ 
              padding: '12px', 
              borderRadius: '8px', 
              background: 'rgba(6, 182, 212, 0.05)', 
              border: '1px solid rgba(6, 182, 212, 0.2)',
              display: 'flex',
              flexDirection: 'column',
              gap: '6px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 700, color: 'var(--color-ops)' }}>
                <Sparkles size={13} />
                <span>GenAI Direct Routing</span>
              </div>
              <p style={{ fontSize: '11px', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
                "{selectedNode.aiTip}"
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* CSS Spin effect styles */}
      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .spin-anim {
          animation: spin 1s linear infinite;
        }
      `}</style>
    </div>
  );
};
export default WayfindingMap;
