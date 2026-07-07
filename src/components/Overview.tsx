import React from 'react';
import { 
  Users, 
  Clock, 
  MapPin, 
  Leaf, 
  AlertCircle, 
  Flame, 
  Sparkles, 
  CloudSun,
  Bell
} from 'lucide-react';

interface OverviewProps {
  userRole: 'fan' | 'staff';
  ecoPoints: number;
  activeIncidentsCount: number;
  setView: (view: string) => void;
}

export const Overview: React.FC<OverviewProps> = ({ 
  userRole, 
  ecoPoints, 
  activeIncidentsCount,
  setView
}) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '25px' }}>
      {/* Welcome Banner */}
      <div className="header-banner">
        <div>
          <span className="badge">
            <Sparkles size={13} /> FIFA World Cup 2026 Live Operations
          </span>
          <h2 style={{ marginTop: '10px', fontSize: '28px', color: '#fff', fontFamily: 'var(--font-header)', fontWeight: 800 }}>
            {userRole === 'fan' ? 'Welcome to MetLife Stadium!' : 'Ops Control Center'}
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginTop: '4px' }}>
            {userRole === 'fan' 
              ? 'Your personalized GenAI-enabled tournament guide and stadium assistant.' 
              : 'Real-time stadium analytics, resource allocation, and AI incident dispatch.'}
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Kickoff Time</span>
            <span style={{ fontFamily: 'var(--font-header)', fontWeight: 700, fontSize: '18px', color: 'var(--color-gold)' }}>20:00 local</span>
          </div>
          <div style={{ width: '1px', height: '40px', background: 'var(--border-color)' }} />
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <CloudSun size={24} className="trend-up" />
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '14px', fontWeight: 700 }}>22°C</span>
              <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Clear</span>
            </div>
          </div>
        </div>
      </div>

      {/* Metric Cards Grid */}
      <div className="dashboard-grid">
        <div className="glass-card metric-card">
          <div className="metric-icon ops">
            <Users size={22} />
          </div>
          <div className="metric-info">
            <span className="metric-label">Stadium Occupancy</span>
            <span className="metric-val">74,210 <span style={{ fontSize: '14px', color: 'var(--text-muted)' }}>/ 82,500</span></span>
            <span className="metric-trend trend-up">▲ 8.3% last 15 min</span>
          </div>
        </div>

        <div className="glass-card metric-card">
          <div className="metric-icon gold">
            <Clock size={22} />
          </div>
          <div className="metric-info">
            <span className="metric-label">Avg. Restroom Wait</span>
            <span className="metric-val">4.5 min</span>
            <span className="metric-trend trend-down">▼ 1.2 min from peak</span>
          </div>
        </div>

        {userRole === 'fan' ? (
          <div className="glass-card metric-card" style={{ cursor: 'pointer' }} onClick={() => setView('eco')}>
            <div className="metric-icon pitch">
              <Leaf size={22} />
            </div>
            <div className="metric-info">
              <span className="metric-label">Your Eco-Points</span>
              <span className="metric-val">{ecoPoints} PTS</span>
              <span className="metric-trend trend-up">Green Fan Badge Active</span>
            </div>
          </div>
        ) : (
          <div className="glass-card metric-card" style={{ cursor: 'pointer' }} onClick={() => setView('incidents')}>
            <div className="metric-icon danger">
              <AlertCircle size={22} />
            </div>
            <div className="metric-info">
              <span className="metric-label">Active Incidents</span>
              <span className="metric-val">{activeIncidentsCount}</span>
              <span className="metric-trend" style={{ color: activeIncidentsCount > 0 ? 'var(--color-danger)' : 'var(--color-pitch)' }}>
                {activeIncidentsCount > 0 ? 'Action Required' : 'All Clear'}
              </span>
            </div>
          </div>
        )}

        <div className="glass-card metric-card" style={{ cursor: 'pointer' }} onClick={() => setView('map')}>
          <div className="metric-icon ops" style={{ color: 'var(--color-gold)', backgroundColor: 'var(--color-gold-glow)', border: '1px solid rgba(234, 179, 8, 0.25)' }}>
            <Flame size={22} />
          </div>
          <div className="metric-info">
            <span className="metric-label">Gate C Wait Time</span>
            <span className="metric-val">5 min</span>
            <span className="metric-trend trend-up">Fastest Entry Gate</span>
          </div>
        </div>
      </div>

      {/* Main section: GenAI Tips & Match Schedule */}
      <div className="flex-row">
        {/* GenAI Smart Recommendations */}
        <div className="glass-card flex-col-7" style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <h3 className="panel-title">
            <Sparkles size={18} style={{ color: 'var(--color-ops)' }} />
            GenAI Real-time Intelligence Recommendations
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ 
              display: 'flex', 
              gap: '15px', 
              padding: '15px', 
              borderRadius: '10px', 
              background: 'rgba(6, 182, 212, 0.04)', 
              border: '1px solid rgba(6, 182, 212, 0.15)' 
            }}>
              <Bell size={20} style={{ color: 'var(--color-ops)', flexShrink: 0 }} />
              <div>
                <h4 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)' }}>
                  Crowd Flow & Navigation Optimization
                </h4>
                <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                  {userRole === 'fan' 
                    ? "GenAI advises fans located in seating Sections 100-112 to proceed through the West Deck Concourse via Gate C. Gate B is currently seeing a surge in entry line wait times." 
                    : "GenAI detects queue times at Gate B reaching 18 minutes. It is highly recommended to redirect incoming fans via digital signs to Gate C, and redeploy 3 volunteers from Gate D."}
                </p>
              </div>
            </div>

            <div style={{ 
              display: 'flex', 
              gap: '15px', 
              padding: '15px', 
              borderRadius: '10px', 
              background: 'rgba(16, 185, 129, 0.04)', 
              border: '1px solid rgba(16, 185, 129, 0.15)' 
            }}>
              <Leaf size={20} style={{ color: 'var(--color-pitch)', flexShrink: 0 }} />
              <div>
                <h4 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)' }}>
                  Sustainability Alert
                </h4>
                <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                  "Bring your reusable World Cup cup to Section 104 or 122 Beverage stations to avoid plastic surcharge and instantly get 15 Eco-points inside the Eco Tracker tab!"
                </p>
              </div>
            </div>

            {userRole === 'staff' && (
              <div style={{ 
                display: 'flex', 
                gap: '15px', 
                padding: '15px', 
                borderRadius: '10px', 
                background: 'rgba(239, 68, 68, 0.04)', 
                border: '1px solid rgba(239, 68, 68, 0.15)' 
              }}>
                <AlertCircle size={20} style={{ color: 'var(--color-danger)', flexShrink: 0 }} />
                <div>
                  <h4 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)' }}>
                    Operations Safety Recommendation
                  </h4>
                  <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                    "AI predictive modeling estimates restroom capacity in Level 1 (Section 118) will exceed comfortable wait limits in 15 minutes due to proximity to the Fan Zone. Advise staff to display guidance to Level 2 facilities."
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Tournament Info & Match Cards */}
        <div className="glass-card flex-col-5" style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <h3 className="panel-title">
            <MapPin size={18} style={{ color: 'var(--color-gold)' }} />
            Matchday Schedule
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ 
              padding: '15px', 
              borderRadius: '12px', 
              background: 'rgba(255, 255, 255, 0.02)', 
              border: '1px solid var(--border-color)',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--text-muted)', fontWeight: 600 }}>
                <span>METLIFE STADIUM • GROUP STAGE</span>
                <span style={{ color: 'var(--color-pitch)' }}>LIVE PRE-MATCH</span>
              </div>
              <div style={{ display: 'flex', justifyItems: 'center', alignItems: 'center', justifyContent: 'space-around', padding: '10px 0' }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
                  <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#006a4e', display: 'flex', alignItems: 'center', justifyItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '16px' }}>MX</div>
                  <span style={{ fontSize: '13px', fontWeight: 600 }}>MEXICO</span>
                </div>
                <span style={{ fontSize: '16px', fontWeight: 800, color: 'var(--text-secondary)' }}>VS</span>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
                  <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#75aadb', display: 'flex', alignItems: 'center', justifyItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '16px', color: '#000' }}>AR</div>
                  <span style={{ fontSize: '13px', fontWeight: 600 }}>ARGENTINA</span>
                </div>
              </div>
              <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '8px', display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--text-secondary)' }}>
                <span>Gates Open: 17:00</span>
                <span>Kickoff: 20:00</span>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px', fontSize: '13px', borderBottom: '1px solid var(--border-color)' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Volunteer Briefing</span>
              <span>16:30 (Done)</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px', fontSize: '13px', borderBottom: '1px solid var(--border-color)' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Opening Ceremony Drill</span>
              <span>18:00 (Done)</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px', fontSize: '13px' }}>
              <span style={{ color: 'var(--text-secondary)' }}>National Anthems</span>
              <span>19:48 (Upcoming)</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default Overview;
