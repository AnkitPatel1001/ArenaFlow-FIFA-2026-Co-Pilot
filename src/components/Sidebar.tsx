import React from 'react';
import { 
  LayoutDashboard, 
  MessageSquare, 
  Map, 
  AlertTriangle, 
  Leaf,
  Shield,
  User
} from 'lucide-react';

interface SidebarProps {
  currentView: string;
  setView: (view: string) => void;
  userRole: 'fan' | 'staff';
  setRole: (role: 'fan' | 'staff') => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ 
  currentView, 
  setView, 
  userRole, 
  setRole 
}) => {
  const getNavItems = () => {
    // Both roles can see some common views, but they have distinct options too
    return [
      { id: 'overview', name: 'Overview', icon: LayoutDashboard },
      { id: 'assistant', name: 'AI Stadium Assistant', icon: MessageSquare },
      { id: 'map', name: 'Wayfinding & Crowd Map', icon: Map },
      // Fan specific
      { id: 'eco', name: 'Eco-Sustain Tracker', icon: Leaf },
      // Staff specific
      { id: 'incidents', name: 'Incident Dispatch Desk', icon: AlertTriangle, staffOnly: true }
    ];
  };

  return (
    <aside className="sidebar" role="complementary" aria-label="ArenaFlow Navigation Sidebar">
      <div>
        <div className="logo-container">
          <div className="logo-icon">F</div>
          <div className="logo-text">
            <span className="logo-title">ArenaFlow</span>
            <span className="logo-subtitle">FIFA 2026 Co-Pilot</span>
          </div>
        </div>

        <nav className="nav-links" role="tablist" aria-label="Main Navigation Panels">
          {getNavItems().map((item) => {
            // If item is staff only and user is a fan, hide it (or vice-versa, keep it clean)
            if (item.staffOnly && userRole !== 'staff') {
              return null;
            }
            const Icon = item.icon;
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`Switch view to ${item.name}`}
                onClick={() => setView(item.id)}
                className={`nav-item ${isActive ? 'active' : ''}`}
                style={{ background: 'none', border: 'none', textAlign: 'left', width: '100%', cursor: 'pointer' }}
              >
                <Icon size={18} />
                <span>{item.name}</span>
                {item.staffOnly && (
                  <span 
                    style={{ 
                      marginLeft: 'auto', 
                      fontSize: '9px', 
                      background: 'rgba(6, 182, 212, 0.2)', 
                      color: '#06b6d4', 
                      padding: '2px 5px', 
                      borderRadius: '4px',
                      fontWeight: 700,
                      textTransform: 'uppercase'
                    }}
                  >
                    Ops
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="mode-toggle">
        <h4 className="mode-toggle-title">User Persona Select</h4>
        <div className="toggle-btn-group" role="group" aria-label="User Persona Selector">
          <button 
            type="button"
            className={`toggle-btn ${userRole === 'fan' ? 'active' : ''}`}
            aria-pressed={userRole === 'fan'}
            aria-label="Set user mode to FIFA Tournament Fan"
            onClick={() => {
              setRole('fan');
              if (currentView === 'incidents') {
                setView('overview');
              }
            }}
          >
            <User size={14} />
            Fan
          </button>
          <button 
            type="button"
            className={`toggle-btn ${userRole === 'staff' ? 'active' : ''}`}
            aria-pressed={userRole === 'staff'}
            aria-label="Set user mode to Stadium Operations Staff"
            onClick={() => setRole('staff')}
          >
            <Shield size={14} />
            Staff
          </button>
        </div>
      </div>
    </aside>
  );
};
export default Sidebar;
