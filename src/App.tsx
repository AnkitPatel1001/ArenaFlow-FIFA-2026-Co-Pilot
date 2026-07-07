import { useState } from 'react';
import Sidebar from './components/Sidebar';
import Overview from './components/Overview';
import FanAssistant from './components/FanAssistant';
import WayfindingMap from './components/WayfindingMap';
import IncidentDesk from './components/IncidentDesk';
import EcoTracker from './components/EcoTracker';
import type { IncidentParseResult } from './services/aiEngine';

interface ActiveIncident extends IncidentParseResult {
  id: string;
  time: string;
  status: 'active' | 'resolved';
  checkedSteps: boolean[];
}

const INITIAL_INCIDENTS: ActiveIncident[] = [
  {
    id: 'inc-1',
    title: 'Crowd Congestion / Bottleneck',
    category: 'Crowd Control',
    severity: 'High',
    location: 'Gate B (East Entrance)',
    summary: 'Heavy pedestrian congestion reported due to arriving train passengers. Wait times exceed 18 mins.',
    assignedTeam: 'Crowd Marshal',
    actionSteps: [
      'Deploy Crowd Control officers to the location immediately',
      'Divert incoming flows to secondary walkways/stairs',
      'Make vocal announcements to encourage calm movement',
      'Update digital wayfinding displays to route fans away'
    ],
    time: '21:05',
    status: 'active',
    checkedSteps: [true, false, false, false]
  },
  {
    id: 'inc-2',
    title: 'Facilities Maintenance (Minor)',
    category: 'Facilities',
    severity: 'Medium',
    location: 'Food Court Area (Sec 104)',
    summary: 'Small beverage spill near counter 3, floor is wet.',
    assignedTeam: 'Janitorial & Maintenance',
    actionSteps: [
      'Dispatch maintenance crew with cleaning / plumbing kit',
      'Place "Caution: Wet Floor" signs at the site',
      'Confirm resolution and dry surface check'
    ],
    time: '21:12',
    status: 'active',
    checkedSteps: [true, true, false]
  }
];

function App() {
  const [currentView, setView] = useState<string>('overview');
  const [userRole, setRole] = useState<'fan' | 'staff'>('fan');
  const [ecoPoints, setEcoPoints] = useState<number>(115);
  const [incidents, setIncidents] = useState<ActiveIncident[]>(INITIAL_INCIDENTS);

  const activeIncidentsCount = incidents.filter(inc => inc.status === 'active').length;

  return (
    <div className="app-container">
      <Sidebar 
        currentView={currentView} 
        setView={setView} 
        userRole={userRole} 
        setRole={setRole} 
      />
      
      <main className="main-content">
        {currentView === 'overview' && (
          <Overview 
            userRole={userRole} 
            ecoPoints={ecoPoints} 
            activeIncidentsCount={activeIncidentsCount} 
            setView={setView}
          />
        )}
        
        {currentView === 'assistant' && (
          <FanAssistant />
        )}
        
        {currentView === 'map' && (
          <WayfindingMap />
        )}
        
        {currentView === 'eco' && (
          <EcoTracker 
            ecoPoints={ecoPoints} 
            setEcoPoints={setEcoPoints} 
          />
        )}
        
        {currentView === 'incidents' && userRole === 'staff' && (
          <IncidentDesk 
            incidents={incidents} 
            setIncidents={setIncidents} 
          />
        )}
      </main>
    </div>
  );
}

export default App;
