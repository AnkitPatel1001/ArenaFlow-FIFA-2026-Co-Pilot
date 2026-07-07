import React, { useState } from 'react';
import { Leaf, Award, Trophy, Sparkles, RefreshCw, CheckCircle } from 'lucide-react';
import { AIEngine } from '../services/aiEngine';

interface EcoTrackerProps {
  ecoPoints: number;
  setEcoPoints: React.Dispatch<React.SetStateAction<number>>;
}

interface LeaderboardUser {
  rank: number;
  username: string;
  points: number;
  isSelf?: boolean;
}

export const EcoTracker: React.FC<EcoTrackerProps> = ({ ecoPoints, setEcoPoints }) => {
  const [actionType, setActionType] = useState<string>('plastic');
  const [note, setNote] = useState<string>('');
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [scanResult, setScanResult] = useState<{ success: boolean; feedback: string; points: number } | null>(null);

  // Leaderboard Mock Database
  const [leaderboard, setLeaderboard] = useState<LeaderboardUser[]>([
    { rank: 1, username: 'GreenGoal_99', points: 320 },
    { rank: 2, username: 'EcoMarshal_26', points: 280 },
    { rank: 3, username: 'CarbonClipper', points: 240 },
    { rank: 4, username: 'You', points: ecoPoints, isSelf: true },
    { rank: 5, username: 'RecycleRanger', points: 190 },
    { rank: 6, username: 'ZeroWasteHero', points: 150 }
  ]);

  const handleScanAction = async () => {
    setIsScanning(true);
    setScanResult(null);
    try {
      const result = await AIEngine.scanEcoContribution(actionType, note);
      if (result.success) {
        // Update user points
        const updatedPoints = ecoPoints + result.points;
        setEcoPoints(updatedPoints);
        
        // Update leaderboard
        setLeaderboard(prev => {
          const updated = prev.map(user => {
            if (user.isSelf) {
              return { ...user, points: updatedPoints };
            }
            return user;
          });
          
          // Re-sort and re-rank
          return updated
            .sort((a, b) => b.points - a.points)
            .map((user, idx) => ({ ...user, rank: idx + 1 }));
        });
      }
      setScanResult(result);
      setNote('');
    } catch (err) {
      console.error(err);
    } finally {
      setIsScanning(false);
    }
  };

  const getEcoBadge = (pts: number) => {
    if (pts >= 300) return { name: 'Sustainability Champion', color: 'var(--color-gold)' };
    if (pts >= 150) return { name: 'Eco Marshal', color: 'var(--color-ops)' };
    return { name: 'Green Cadet', color: 'var(--color-pitch)' };
  };

  const badge = getEcoBadge(ecoPoints);

  const actions = [
    { id: 'plastic', title: 'Plastic Recycle', desc: 'Deposit drink bottles in blue bins.', pts: 25 },
    { id: 'compost', title: 'Food Compost', desc: 'Deposit food scraps in green bins.', pts: 20 },
    { id: 'transit', title: 'Public Transit', desc: 'Verify train/bus transit tickets.', pts: 50 },
    { id: 'cup', title: 'Reusable Cup', desc: 'Refill soda in your souvenir cup.', pts: 15 }
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '25px' }}>
      
      {/* Intro Header */}
      <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
        <Leaf size={28} style={{ color: 'var(--color-pitch)' }} />
        <div>
          <h2 style={{ fontSize: '22px', color: '#fff', fontFamily: 'var(--font-header)', fontWeight: 700 }}>
            Green Fan Sustainability Tracker
          </h2>
          <p style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
            Log eco-friendly behaviors. The AI Vision engine validates contributions to award points and ranking spots on the stadium leaderboard.
          </p>
        </div>
      </div>

      <div className="flex-row">
        
        {/* Recycle/Action Form Panel */}
        <div className="flex-col-7" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            <h3 className="panel-title">
              <Sparkles size={16} style={{ color: 'var(--color-pitch)' }} />
              Log an Eco Contribution
            </h3>

            {/* Selector Grid */}
            <div className="eco-action-grid">
              {actions.map((act) => (
                <button
                  key={act.id}
                  type="button"
                  className={`eco-btn ${actionType === act.id ? 'active' : ''}`}
                  onClick={() => setActionType(act.id)}
                >
                  <span className="eco-btn-title">
                    <span style={{ color: actionType === act.id ? 'var(--color-pitch)' : 'var(--text-secondary)' }}>●</span>
                    {act.title}
                  </span>
                  <span className="eco-btn-desc">{act.desc}</span>
                  <span className="eco-badge-points">+{act.pts} PTS</span>
                </button>
              ))}
            </div>

            <div className="incident-form" style={{ marginTop: '10px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label htmlFor="eco-scan-input" className="form-label">Scan Description / Ticket Reference</label>
                <input
                  type="text"
                  id="eco-scan-input"
                  className="form-input"
                  maxLength={500}
                  placeholder="Describe your bin recycling location or paste train ticket reference code."
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', fontSize: '11px', color: 'var(--text-muted)', marginTop: '-8px' }}>
                <span>{500 - note.length} characters remaining</span>
              </div>

              <button 
                type="button"
                className="btn-primary" 
                style={{ background: 'var(--color-pitch)', color: 'var(--bg-primary)' }}
                onClick={handleScanAction}
                disabled={isScanning}
              >
                <RefreshCw size={14} className={isScanning ? 'spin-anim' : ''} />
                {isScanning ? 'AI Vision Scanning Photo...' : 'Scan & Validate with GenAI'}
              </button>
            </div>

            {/* Scan animation overlay */}
            {isScanning && (
              <div className="scanner-animation">
                <div className="scan-bar" />
                <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--color-pitch)' }}>
                  Processing AI photo scan & database ticket cross-matching...
                </span>
              </div>
            )}

            {/* Scan Feedback result */}
            {scanResult && (
              <div style={{ 
                padding: '15px', 
                borderRadius: '12px', 
                background: scanResult.success ? 'rgba(16, 185, 129, 0.03)' : 'rgba(239, 68, 68, 0.03)',
                border: scanResult.success ? '1px dashed var(--color-pitch)' : '1px dashed var(--color-danger)',
                display: 'flex',
                gap: '12px',
                alignItems: 'flex-start'
              }}>
                <CheckCircle size={20} style={{ color: scanResult.success ? 'var(--color-pitch)' : 'var(--color-danger)', flexShrink: 0 }} />
                <div>
                  <h4 style={{ fontSize: '14px', fontWeight: 700, color: '#fff' }}>
                    {scanResult.success ? 'Submission Validated!' : 'Validation Failed'}
                  </h4>
                  <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px', lineHeight: '1.4' }}>
                    {scanResult.feedback}
                  </p>
                  {scanResult.success && (
                    <span style={{ display: 'inline-block', marginTop: '6px', fontSize: '12px', fontWeight: 700, color: 'var(--color-pitch)' }}>
                      Earned +{scanResult.points} points!
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Leaderboard Panel */}
        <div className="glass-card flex-col-5" style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <h3 className="panel-title">
            <Trophy size={18} style={{ color: 'var(--color-gold)' }} />
            Stadium Leaderboard
          </h3>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
            Earn points to rank higher. The top 3 fans on the board win custom FIFA 2026 eco-merchandise during half-time!
          </p>

          {/* User badge display */}
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '12px', 
            padding: '12px 15px', 
            borderRadius: '12px', 
            background: 'rgba(234, 179, 8, 0.04)', 
            border: '1px solid rgba(234, 179, 8, 0.15)',
            marginTop: '5px'
          }}>
            <Award size={24} style={{ color: badge.color }} />
            <div>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>Your Current Rank Badge</span>
              <h4 style={{ fontSize: '14px', color: '#fff', fontWeight: 700 }}>{badge.name}</h4>
            </div>
            <span style={{ marginLeft: 'auto', fontSize: '16px', fontWeight: 800, color: 'var(--color-gold)' }}>
              {ecoPoints} <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>PTS</span>
            </span>
          </div>

          <table className="leaderboard-table">
            <thead>
              <tr>
                <th style={{ width: '50px' }}>Rank</th>
                <th>Username</th>
                <th style={{ textAlign: 'right' }}>Points</th>
              </tr>
            </thead>
            <tbody>
              {leaderboard.map((user) => (
                <tr 
                  key={user.username}
                  style={{ 
                    backgroundColor: user.isSelf ? 'rgba(16, 185, 129, 0.05)' : 'transparent',
                    fontWeight: user.isSelf ? 700 : 400
                  }}
                >
                  <td style={{ color: user.rank <= 3 ? 'var(--color-gold)' : 'var(--text-secondary)' }}>
                    {user.rank === 1 && '🥇 '}
                    {user.rank === 2 && '🥈 '}
                    {user.rank === 3 && '🥉 '}
                    {user.rank > 3 && `#${user.rank}`}
                  </td>
                  <td style={{ color: user.isSelf ? 'var(--color-pitch)' : '#fff' }}>
                    {user.username} {user.isSelf && '(You)'}
                  </td>
                  <td style={{ textAlign: 'right', fontFamily: 'var(--mono)', fontSize: '13px' }}>
                    {user.points}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      </div>
    </div>
  );
};
export default EcoTracker;
