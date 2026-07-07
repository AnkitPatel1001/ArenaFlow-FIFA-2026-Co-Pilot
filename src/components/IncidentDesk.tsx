import React, { useState } from 'react';
import { AlertTriangle, Plus, CheckCircle, Sparkles, Send, MapPin, Clock, Hammer } from 'lucide-react';
import { AIEngine } from '../services/aiEngine';
import type { IncidentParseResult } from '../services/aiEngine';

interface IncidentDeskProps {
  incidents: (IncidentParseResult & { id: string; time: string; status: 'active' | 'resolved'; checkedSteps: boolean[] })[];
  setIncidents: React.Dispatch<React.SetStateAction<(IncidentParseResult & { id: string; time: string; status: 'active' | 'resolved'; checkedSteps: boolean[] })[]>>;
}

export const IncidentDesk: React.FC<IncidentDeskProps> = ({ incidents, setIncidents }) => {
  const [inputText, setInputText] = useState<string>('');
  const [isParsing, setIsParsing] = useState<boolean>(false);
  const [parsedPreview, setParsedPreview] = useState<IncidentParseResult | null>(null);

  const handleParseIncident = async () => {
    if (!inputText.trim()) return;
    setIsParsing(true);
    setParsedPreview(null);
    try {
      const result = await AIEngine.parseIncidentReport(inputText);
      setParsedPreview(result);
    } catch (err) {
      console.error(err);
    } finally {
      setIsParsing(false);
    }
  };

  const handleDispatch = () => {
    if (!parsedPreview) return;
    const newIncident = {
      ...parsedPreview,
      id: Date.now().toString(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'active' as const,
      checkedSteps: new Array(parsedPreview.actionSteps.length).fill(false)
    };
    setIncidents(prev => [newIncident, ...prev]);
    setParsedPreview(null);
    setInputText('');
  };

  const toggleCheckstep = (incidentId: string, stepIdx: number) => {
    setIncidents(prev => prev.map(inc => {
      if (inc.id === incidentId) {
        const updatedChecked = [...inc.checkedSteps];
        updatedChecked[stepIdx] = !updatedChecked[stepIdx];
        return { ...inc, checkedSteps: updatedChecked };
      }
      return inc;
    }));
  };

  const resolveIncident = (incidentId: string) => {
    setIncidents(prev => prev.map(inc => {
      if (inc.id === incidentId) {
        return { ...inc, status: 'resolved' as const };
      }
      return inc;
    }).filter(inc => inc.status === 'active')); // we filter out resolved for active operations
  };

  const getSeverityClass = (sev: string) => {
    return `badge-pill ${sev.toLowerCase()}`;
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '25px' }}>
      
      {/* Intro Banner */}
      <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
        <AlertTriangle size={28} style={{ color: 'var(--color-danger)' }} />
        <div>
          <h2 style={{ fontSize: '22px', color: '#fff', fontFamily: 'var(--font-header)', fontWeight: 700 }}>
            GenAI Incident Response & Dispatch Desk
          </h2>
          <p style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
            Volunteers and staff type reports in plain language. AI parses severity, identifies locations, outlines checklist instructions, and dispatches responders.
          </p>
        </div>
      </div>

      <div className="flex-row">
        
        {/* Natural Language Reporting Panel */}
        <div className="flex-col-5" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            <h3 className="panel-title">
              <Plus size={16} style={{ color: 'var(--color-ops)' }} />
              Log New Operational Incident
            </h3>
            
            <div className="incident-form">
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label htmlFor="incident-log-textarea" className="form-label">Plain Text Incident Description</label>
                <textarea
                  id="incident-log-textarea"
                  className="form-input form-textarea"
                  maxLength={500}
                  placeholder="Example: 'There is a water spill in the level 1 toilet near section 118, the floor is slippery...'"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', fontSize: '11px', color: 'var(--text-muted)', marginTop: '-8px' }}>
                <span>{500 - inputText.length} characters remaining</span>
              </div>

              <button 
                type="button"
                className="btn-primary" 
                onClick={handleParseIncident}
                disabled={isParsing || !inputText.trim()}
              >
                <Sparkles size={15} />
                {isParsing ? 'AI Model Parsing Intent...' : 'Submit to AI Incident Parser'}
              </button>
            </div>

            {/* AI Parsing loading spinner */}
            {isParsing && (
              <div className="scanner-animation">
                <div className="scan-bar" />
                <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--color-pitch)' }}>
                  Extracting entity locations, categories, and safety steps...
                </span>
              </div>
            )}

            {/* Parsed Preview Card */}
            {parsedPreview && (
              <div style={{ 
                marginTop: '10px',
                padding: '15px', 
                borderRadius: '12px', 
                background: 'rgba(6, 182, 212, 0.03)', 
                border: '1px dashed var(--color-ops)',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '11px', color: 'var(--color-ops)', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase' }}>
                    AI Parser Extraction Preview
                  </span>
                  <span className={getSeverityClass(parsedPreview.severity)}>
                    {parsedPreview.severity}
                  </span>
                </div>

                <h4 style={{ fontSize: '15px', fontWeight: 700, color: '#fff' }}>{parsedPreview.title}</h4>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '13px' }}>
                  <div>
                    <span style={{ color: 'var(--text-secondary)' }}>Category: </span>
                    <strong style={{ color: '#fff' }}>{parsedPreview.category}</strong>
                  </div>
                  <div>
                    <span style={{ color: 'var(--text-secondary)' }}>Location: </span>
                    <strong style={{ color: '#fff' }}>{parsedPreview.location}</strong>
                  </div>
                  <div style={{ gridColumn: 'span 2' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Dispatch Team: </span>
                    <strong style={{ color: 'var(--color-ops)' }}>{parsedPreview.assignedTeam}</strong>
                  </div>
                </div>

                {parsedPreview.actionSteps.length > 0 && (
                  <div>
                    <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)' }}>Generated Resolution Checklist:</span>
                    <ul style={{ paddingLeft: '20px', marginTop: '5px', fontSize: '12px', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '3px' }}>
                      {parsedPreview.actionSteps.map((step, idx) => (
                        <li key={idx}>{step}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <button 
                  type="button"
                  className="btn-primary" 
                  style={{ background: 'var(--color-pitch)', color: 'var(--bg-primary)' }}
                  onClick={handleDispatch}
                >
                  <Send size={14} />
                  Approve & Dispatch Responders
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Active Incident Log Panel */}
        <div className="glass-card flex-col-7" style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <h3 className="panel-title">
            <Hammer size={18} style={{ color: 'var(--color-ops)' }} />
            Active Operations Monitor ({incidents.length})
          </h3>
          
          {incidents.length === 0 ? (
            <div style={{ 
              display: 'flex', 
              flexDirection: 'column', 
              alignItems: 'center', 
              justifyContent: 'center', 
              padding: '60px 20px', 
              color: 'var(--text-muted)',
              gap: '10px'
            }}>
              <CheckCircle size={40} style={{ color: 'var(--color-pitch)' }} />
              <p style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>All Systems Nominal</p>
              <p style={{ fontSize: '12px' }}>No active incidents are currently logged in MetLife Stadium.</p>
            </div>
          ) : (
            <div style={{ maxHeight: '550px', overflowY: 'auto', paddingRight: '5px' }}>
              {incidents.map((inc) => {
                const allChecked = inc.checkedSteps.every(val => val === true);
                return (
                  <div key={inc.id} className="incident-card">
                    <div className="incident-header">
                      <div>
                        <h4 className="incident-title">{inc.title}</h4>
                        <div className="incident-meta" style={{ marginTop: '4px' }}>
                          <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <MapPin size={12} /> {inc.location}
                          </span>
                          <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <Clock size={12} /> {inc.time}
                          </span>
                        </div>
                      </div>
                      <span className={getSeverityClass(inc.severity)}>
                        {inc.severity}
                      </span>
                    </div>

                    <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.4', background: 'rgba(0,0,0,0.15)', padding: '8px 12px', borderRadius: '6px' }}>
                      "{inc.summary}"
                    </p>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '5px', fontSize: '12px' }}>
                      <span style={{ color: 'var(--text-secondary)' }}>Responders: <strong style={{ color: 'var(--color-ops)' }}>{inc.assignedTeam}</strong></span>
                      <span style={{ color: 'var(--text-muted)' }}>Category: <strong>{inc.category}</strong></span>
                    </div>

                    <div className="incident-checklist">
                      {inc.actionSteps.map((step, idx) => (
                        <label key={idx} className="checklist-item">
                          <input 
                            type="checkbox" 
                            className="checklist-checkbox"
                            checked={inc.checkedSteps[idx]}
                            onChange={() => toggleCheckstep(inc.id, idx)}
                          />
                          <span style={{ textDecoration: inc.checkedSteps[idx] ? 'line-through' : 'none', opacity: inc.checkedSteps[idx] ? 0.5 : 1 }}>
                            {step}
                          </span>
                        </label>
                      ))}
                    </div>

                    {allChecked && (
                      <button 
                        type="button"
                        className="btn-primary"
                        style={{ alignSelf: 'flex-end', marginTop: '10px', background: 'var(--color-pitch)', padding: '6px 14px', fontSize: '12px' }}
                        onClick={() => resolveIncident(inc.id)}
                      >
                        <CheckCircle size={13} />
                        Mark as Resolved
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
export default IncidentDesk;
