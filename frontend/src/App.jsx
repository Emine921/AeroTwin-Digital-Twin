import React, { useState, useEffect } from 'react';
import { AreaChart, Area, LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, ReferenceLine } from 'recharts';
import { io } from 'socket.io-client';

function App() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [activeMenu, setActiveMenu] = useState('dashboard');
  const [selectedEngine, setSelectedEngine] = useState(1); 
  const [theme, setTheme] = useState('dark');
  
  const [sensorStream, setSensorStream] = useState([]);
  const [rulStream, setRulStream] = useState([]); 
  const [eventLog, setEventLog] = useState([]);
  const [actionTakenEngines, setActionTakenEngines] = useState([]); 
  const [modal, setModal] = useState({ isOpen: false, title: '', message: '' });

  const [users, setUsers] = useState([
    { id: 1, name: 'Emine Özkök', email: 'emine.ozkok@agu.edu.tr', role: 'System Administrator', location: 'Kayseri Data Center', status: 'active', lastLogin: 'Just now' },
    { id: 2, name: 'Ahmet Yilmaz', email: 'ahmet.y@aerotwin.local', role: 'Hangar Manager', location: 'Operations Center', status: 'active', lastLogin: '10 mins ago' },
    { id: 3, name: 'Zeynep Kaya', email: 'zeynep.k@aerotwin.local', role: 'Data Analyst', location: 'Kayseri Data Center', status: 'offline', lastLogin: '2 hours ago' }
  ]);

  const [isStaffFormOpen, setIsStaffFormOpen] = useState(false);
  const [newStaff, setNewStaff] = useState({ name: '', email: '', role: 'Technician', location: '' });

  // 248 Engines dynamic fleet for NASA FD004 Test Set
  const [fleetData, setFleetData] = useState(
    Array.from({ length: 248 }, (_, i) => ({
      id: i + 1,
      rul: 150, 
      status: 'healthy',
      maxRul: 150,
      cycles: 0,
      model: 'NASA-FD004'
    }))
  );

  const themes = {
    dark: { background: '#0A0A0A', sidebarBg: '#0F131D', panelBg: '#171717', lightPanel: '#262626', accent: '#A855F7', text: '#F9FAFB', textMuted: '#9CA3AF', critical: '#EF4444', warning: '#F59E0B', healthy: '#10B981', blueAccent: '#3B82F6' },
    light: { background: '#F3F4F6', sidebarBg: '#1E293B', panelBg: '#FFFFFF', lightPanel: '#E5E7EB', accent: '#7E22CE', text: '#111827', textMuted: '#4B5563', critical: '#DC2626', warning: '#D97706', healthy: '#059669', blueAccent: '#2563EB' }
  };
  const colors = themes[theme];

  const getStatusColor = (status) => {
    if (status === 'critical') return colors.critical;
    if (status === 'warning') return colors.warning;
    return colors.healthy;
  };

  const activeEngineDetails = fleetData.find(m => m.id === selectedEngine) || { id: selectedEngine, rul: 0, status: 'healthy', maxRul: 150, cycles: 0, model: 'NASA-FD004' };
  const healthPercentage = activeEngineDetails.maxRul > 0 ? Math.round((activeEngineDetails.rul / activeEngineDetails.maxRul) * 100) : 0;

  const menuStructure = [
    { title: 'GENERAL', items: [{ id: 'dashboard', name: 'Dashboard', icon: '🏠' }, { id: 'engines', name: 'Engines', icon: '⚙️' }, { id: 'alerts', name: 'Alerts', icon: '🚨' }, { id: 'reports', name: 'Reports', icon: '📋' }, { id: 'maintenance_plan', name: 'Maintenance Plan', icon: '📅' }] },
    { title: 'ANALYSIS', items: [{ id: 'time_series', name: 'Time Series', icon: '📈' }, { id: 'trend_analysis', name: 'Trend Analysis', icon: '📊' }, { id: 'predictive_model', name: 'Predictive Model', icon: '🧠' }] },
    { title: 'SYSTEM', items: [{ id: 'users', name: 'Users', icon: '👥' }, { id: 'settings', name: 'Settings', icon: '🛠️' }] }
  ];

  // WEBSOCKET LISTENER (Kept 'sensor_verisi' to match your Node.js backend)
  useEffect(() => {
    const socket = io('http://127.0.0.1:5000'); 

    socket.on('connect', () => {
      console.log('Node.js WebSocket Connection Successful!');
      setEventLog([{ id: Date.now(), type: 'healthy', message: `NASA FD004 system active. AI Core is ready for inference...`, time: new Date().toLocaleTimeString('en-US', { hour12: false }) }]);
    });

    socket.on('sensor_verisi', (incomingData) => {
      const now = new Date().toLocaleTimeString('en-US', { hour12: false });
      
      // MAPPING: Converting Turkish keys from backend to English for the UI
      const formattedData = {
        time: now,
        temperature: incomingData.sicaklik, 
        pressure: incomingData.basinc,       
        bypass: incomingData.bypass        
      };

      if (incomingData.motor_id === selectedEngine) {
          setSensorStream(prev => {
            const current = [...prev, formattedData];
            return current.length > 20 ? current.slice(1) : current;
          });

          setRulStream(prev => {
             const current = [...prev, { cycle: prev.length + 1, rul: Math.round(incomingData.rul) }];
             return current.length > 50 ? current.slice(1) : current;
          });
      }

      setFleetData(prevFleet => {
          const engineExists = prevFleet.find(m => m.id === incomingData.motor_id);
          const roundedRul = Math.max(0, Math.round(incomingData.rul)); 
          const newStatus = roundedRul <= 30 ? 'critical' : (roundedRul <= 60 ? 'warning' : 'healthy');

          if (engineExists) {
              return prevFleet.map(engine => {
                  if (engine.id === incomingData.motor_id) {
                      const newMaxRul = Math.max(engine.maxRul, roundedRul); 
                      return { ...engine, rul: roundedRul, status: newStatus, maxRul: newMaxRul, cycles: engine.cycles + 1 };
                  }
                  return engine;
              });
          } else {
              return [...prevFleet, {
                  id: incomingData.motor_id,
                  rul: roundedRul,
                  status: newStatus,
                  maxRul: Math.max(150, roundedRul),
                  cycles: 1,
                  model: 'NASA-FD004'
              }];
          }
      });

      if (incomingData.rul <= 30) {
        setEventLog(prev => {
          const message = `Engine #${incomingData.motor_id} at Critical RUL Threshold! (${Math.round(incomingData.rul)} Cycles)`;
          if(prev.length > 0 && prev[0].message === message) return prev;
          return [{ id: Date.now(), type: 'critical', message, time: now }, ...prev].slice(0, 8);
        });
      }
    });

    return () => socket.disconnect();
  }, [selectedEngine]);

  const currentSensorData = sensorStream.length > 0 ? sensorStream[sensorStream.length - 1] : { temperature: 1400, pressure: 550, bypass: 8.4 };
  const fanStatus = currentSensorData.bypass < 8.45 ? 'healthy' : 'warning';
  const compressorStatus = currentSensorData.pressure < 552 ? 'critical' : 'healthy';
  const turbineStatus = currentSensorData.temperature > 1420 ? 'critical' : (currentSensorData.temperature > 1415 ? 'warning' : 'healthy');

  useEffect(() => {
    const style = document.createElement('style');
    style.innerHTML = `@keyframes pulseAnimation { 0% { transform: scale(1); opacity: 1; } 50% { transform: scale(1.5); opacity: 0.5; } 100% { transform: scale(1); opacity: 1; } }`;
    document.head.appendChild(style);
    return () => document.head.removeChild(style);
  }, []);

  const Hotspot = ({ left, top, name, status }) => {
    const color = status === 'critical' ? colors.critical : status === 'warning' ? colors.warning : colors.healthy;
    return (
      <div style={{ position: 'absolute', left: left, top: top, display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: 10 }}>
        <div style={{ color: '#FFFFFF', backgroundColor: 'rgba(0, 0, 0, 0.7)', padding: '4px 10px', borderRadius: '12px', fontSize: '11px', fontWeight: 'bold', textTransform: 'uppercase', marginBottom: '6px', letterSpacing: '1px', border: `1px solid ${colors.accent}`, backdropFilter: 'blur(4px)', boxShadow: '0 4px 6px rgba(0,0,0,0.5)' }}>
          {name}
        </div>
        <div style={{ position: 'relative', width: '16px', height: '16px' }}>
          <div style={{ position: 'absolute', width: '100%', height: '100%', backgroundColor: color, borderRadius: '50%', animation: status !== 'healthy' ? 'pulseAnimation 1s infinite' : 'none', opacity: 0.4 }} />
          <div style={{ position: 'absolute', top: '4px', left: '4px', width: '8px', height: '8px', backgroundColor: color, borderRadius: '50%', boxShadow: `0 0 10px ${color}` }} />
        </div>
      </div>
    );
  };

  const KpiCard = ({ title, value, icon }) => (
    <div style={{ flex: 1, backgroundColor: colors.panelBg, border: `1px solid ${colors.lightPanel}`, borderRadius: '12px', padding: '15px', display: 'flex', alignItems: 'center', gap: '15px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
      <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: theme === 'light' ? '#F1F5F9' : colors.lightPanel, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px' }}>{icon}</div>
      <div>
        <div style={{ color: colors.textMuted, fontSize: '11px', textTransform: 'uppercase' }}>{title}</div>
        <div style={{ color: colors.text, fontSize: '16px', fontWeight: 'bold' }}>{value}</div>
      </div>
    </div>
  );

  const handleAction = (motorId) => {
    setModal({ isOpen: true, title: 'Work Order Created', message: `Emergency maintenance work order has been logged for Engine #${motorId}.` });
    setActionTakenEngines([...actionTakenEngines, motorId]);
  };

  const saveUser = () => {
    if (!newStaff.name || !newStaff.email) return;
    const userToAdd = { id: Date.now(), name: newStaff.name, email: newStaff.email, role: newStaff.role, location: newStaff.location || 'Not Specified', status: 'active', lastLogin: 'Just now' };
    setUsers([userToAdd, ...users]);
    setIsStaffFormOpen(false);
    setNewStaff({ name: '', email: '', role: 'Technician', location: '' }); 
  };

  const deleteUser = (id) => {
    setUsers(users.filter(u => u.id !== id));
  };

  const renderDashboard = () => (
    <div style={{ display: 'flex', gap: '20px', height: 'calc(100vh - 120px)' }}>
      <div style={{ flex: '3', display: 'flex', flexDirection: 'column', gap: '15px' }}>
        <div style={{ display: 'flex', gap: '15px' }}>
          <KpiCard title="Selected Engine" value={`Engine #${activeEngineDetails.id}`} icon="⚙️" />
          <KpiCard title="Engine Model" value={activeEngineDetails.model} icon="🏷️" />
          <KpiCard title="Processed Cycles" value={`${activeEngineDetails.cycles} Cycles`} icon="⏱️" />
          <div style={{ flex: 1, backgroundColor: colors.panelBg, border: `1px solid ${getStatusColor(activeEngineDetails.status)}40`, borderRadius: '12px', padding: '15px', display: 'flex', alignItems: 'center', gap: '15px', position: 'relative', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: '4px', backgroundColor: getStatusColor(activeEngineDetails.status) }} />
            <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: `${getStatusColor(activeEngineDetails.status)}20`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px' }}>
              {activeEngineDetails.status === 'healthy' ? '✅' : activeEngineDetails.status === 'warning' ? '⚠️' : '🚨'}
            </div>
            <div>
              <div style={{ color: colors.textMuted, fontSize: '11px', textTransform: 'uppercase' }}>System Status</div>
              <div style={{ color: getStatusColor(activeEngineDetails.status), fontSize: '16px', fontWeight: 'bold', textTransform: 'capitalize' }}>{activeEngineDetails.status}</div>
            </div>
          </div>
        </div>

        <div style={{ flex: 1, backgroundColor: colors.panelBg, borderRadius: '12px', border: `1px solid ${colors.lightPanel}`, display: 'flex', flexDirection: 'column', overflow: 'hidden', boxShadow: '0 10px 30px rgba(0,0,0,0.2)' }}>
          <div style={{ padding: '15px 15px 0 15px', color: colors.accent, fontSize: '11px', textTransform: 'uppercase', fontWeight: 'bold', letterSpacing: '1px' }}>3D DIGITAL TWIN MODEL</div>
          <div style={{ flex: 1, position: 'relative', display: 'flex', justifyContent: 'center', alignItems: 'center', backgroundImage: 'radial-gradient(circle at 50% 50%, #0d121f 0%, transparent 70%)' }}>
            <img src="/motor.png" alt="Turbofan Engine" style={{ position: 'absolute', width: '90%', height: '90%', objectFit: 'contain', zIndex: 1, filter: 'drop-shadow(0 10px 20px rgba(0,0,0,0.8))' }} />
            <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: 5 }}>
              <Hotspot left="32%" top="40%" name="FAN" status={fanStatus} />
              <Hotspot left="55%" top="60%" name="COMPRESSOR" status={compressorStatus} />
              <Hotspot left="78%" top="40%" name="TURBINE" status={turbineStatus} />
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '15px', height: '160px' }}>
          {[
            { title: 'LPC Outlet Temp', key: 'temperature', color: '#FB923C', domain: ['auto', 'auto'] }, 
            { title: 'Static Pressure', key: 'pressure', color: '#22D3EE', domain: ['auto', 'auto'] },           
            { title: 'Bypass Ratio', key: 'bypass', color: '#EC4899', domain: ['auto', 'auto'] }             
          ].map((chart, index) => (
            <div key={index} style={{ flex: 1, backgroundColor: colors.panelBg, borderRadius: '12px', padding: '10px 15px', border: `1px solid ${colors.lightPanel}` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                <span style={{ color: colors.textMuted, fontSize: '10px', textTransform: 'uppercase' }}>{chart.title}</span>
                <span style={{ color: chart.color, fontSize: '12px', fontWeight: 'bold' }}>{sensorStream.length > 0 ? Number(sensorStream[sensorStream.length-1][chart.key]).toFixed(2) : '-'}</span>
              </div>
              <div style={{ height: '110px' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={sensorStream} margin={{ top: 5, right: 0, left: -25, bottom: 0 }}>
                    <XAxis dataKey="time" stroke={colors.textMuted} fontSize={8} tickLine={false} axisLine={false} />
                    <YAxis stroke={colors.textMuted} fontSize={8} domain={chart.domain} tickLine={false} axisLine={false} />
                    <Tooltip contentStyle={{ backgroundColor: colors.panelBg, border: `1px solid ${colors.lightPanel}`, borderRadius: '8px' }} />
                    <Line type="monotone" dataKey={chart.key} stroke={chart.color} strokeWidth={2} dot={false} isAnimationActive={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ flex: '1', display: 'flex', flexDirection: 'column', gap: '15px' }}>
        <div style={{ backgroundColor: colors.panelBg, borderRadius: '16px', padding: '20px', border: `1px solid ${colors.lightPanel}`, display: 'flex', flexDirection: 'column', alignItems: 'center', boxShadow: '0 10px 30px rgba(0,0,0,0.1)' }}>
          <h3 style={{ margin: '0 0 10px 0', color: colors.textMuted, fontSize: '12px', width: '100%', textAlign: 'center' }}>REMAINING USEFUL LIFE (RUL)</h3>
          <div style={{ width: '100%', height: '140px', position: 'relative' }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={[{ value: activeEngineDetails.rul }, { value: Math.max(0, activeEngineDetails.maxRul - activeEngineDetails.rul) }]} cx="50%" cy="100%" startAngle={180} endAngle={0} innerRadius={80} outerRadius={100} stroke="none" dataKey="value" isAnimationActive={true}>
                  <Cell fill={getStatusColor(activeEngineDetails.status)} />
                  <Cell fill={colors.lightPanel} />
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div style={{ position: 'absolute', bottom: '0', left: '0', width: '100%', textAlign: 'center' }}>
              <div style={{ fontSize: '48px', fontWeight: '900', color: getStatusColor(activeEngineDetails.status), lineHeight: '1' }}>{activeEngineDetails.rul}</div>
            </div>
          </div>
          <div style={{ width: '100%', height: '6px', backgroundColor: colors.lightPanel, borderRadius: '4px', overflow: 'hidden', marginTop: '20px' }}>
            <div style={{ width: `${Math.max(0, Math.min(100, healthPercentage))}%`, height: '100%', backgroundColor: getStatusColor(activeEngineDetails.status), transition: 'width 0.5s' }} />
          </div>
          <div style={{ color: colors.textMuted, fontSize: '11px', marginTop: '5px' }}>Health Score: {Math.max(0, Math.min(100, healthPercentage))}%</div>
        </div>

        <div style={{ flex: 1, backgroundColor: colors.panelBg, borderRadius: '16px', padding: '15px', border: `1px solid ${colors.lightPanel}`, display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ margin: '0 0 10px 0', color: colors.textMuted, fontSize: '11px', display: 'flex', justifyContent: 'space-between' }}>
            SYSTEM LOGS <span style={{ color: colors.healthy }}>● Live</span>
          </h3>
          <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {eventLog.map(log => (
              <div key={log.id} style={{ display: 'flex', gap: '8px', fontSize: '10px', paddingBottom: '8px', borderBottom: `1px solid ${colors.lightPanel}50` }}>
                <div style={{ width: '16px', height: '16px', borderRadius: '50%', backgroundColor: `${getStatusColor(log.type)}20`, color: getStatusColor(log.type), display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  {log.type === 'healthy' ? '✓' : log.type === 'warning' ? '!' : '×'}
                </div>
                <div>
                  <div style={{ color: colors.text, marginBottom: '2px', lineHeight: '1.2' }}>{log.message}</div>
                  <div style={{ color: colors.textMuted }}>{log.time}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderEngines = () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
      {fleetData.map(engine => (
        <div key={engine.id} onClick={() => { setSelectedEngine(engine.id); setActiveMenu('dashboard'); setSensorStream([]); setRulStream([]); }} 
             style={{ backgroundColor: colors.panelBg, border: `1px solid ${colors.lightPanel}`, borderRadius: '16px', padding: '20px', cursor: 'pointer', transition: 'transform 0.2s', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: `1px solid ${colors.lightPanel}`, paddingBottom: '10px', marginBottom: '15px' }}>
            <h3 style={{ margin: 0, fontSize: '18px' }}>Engine #{engine.id}</h3>
            <span style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: getStatusColor(engine.status), boxShadow: `0 0 10px ${getStatusColor(engine.status)}` }}></span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: colors.textMuted, fontSize: '13px', marginBottom: '5px' }}><span>Model:</span> <span style={{ color: colors.text }}>{engine.model}</span></div>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: colors.textMuted, fontSize: '13px', marginBottom: '5px' }}><span>Processed Cycles:</span> <span style={{ color: colors.text }}>{engine.cycles} Cycles</span></div>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: colors.textMuted, fontSize: '13px', marginTop: '15px', paddingTop: '10px', borderTop: `1px solid ${colors.lightPanel}50` }}>
            <span>Remaining Useful Life (RUL):</span> <span style={{ color: getStatusColor(engine.status), fontWeight: 'bold', fontSize: '16px' }}>{engine.rul}</span>
          </div>
        </div>
      ))}
    </div>
  );

  const renderAlerts = () => {
    const atRiskEngines = fleetData.filter(m => m.status === 'critical' || m.status === 'warning');
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
        {atRiskEngines.length === 0 ? (
          <div style={{ color: colors.healthy, textAlign: 'center', padding: '40px', backgroundColor: colors.panelBg, borderRadius: '12px' }}>There are currently no engines at critical levels.</div>
        ) : (
          atRiskEngines.map(engine => {
            const isActionTaken = actionTakenEngines.includes(engine.id);
            const cardColor = isActionTaken ? colors.healthy : getStatusColor(engine.status);
            return (
              <div key={engine.id} style={{ backgroundColor: colors.panelBg, border: `1px solid ${colors.lightPanel}`, borderLeft: `6px solid ${cardColor}`, borderRadius: '12px', padding: '25px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', transition: 'all 0.3s' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                  <div style={{ width: '50px', height: '50px', borderRadius: '12px', backgroundColor: `${cardColor}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px' }}>
                    {isActionTaken ? '🛠️' : (engine.status === 'critical' ? '🚨' : '⚠️')}
                  </div>
                  <div>
                    <h3 style={{ margin: '0 0 5px 0', color: colors.text }}>
                      Engine #{engine.id} - <span style={{ color: cardColor }}>{isActionTaken ? 'Maintenance Initiated' : 'Emergency Maintenance Alert'}</span>
                    </h3>
                    <p style={{ margin: 0, color: colors.textMuted, fontSize: '14px' }}>
                      {isActionTaken ? 'Work order dispatched to the technical team and engine removed from flight plan.' : `RUL has dropped to a critical level (${engine.rul} Cycles). Must be immediately removed from flight plan and taken to the hangar.`}
                    </p>
                  </div>
                </div>
                <button onClick={() => handleAction(engine.id)} disabled={isActionTaken} style={{ backgroundColor: isActionTaken ? 'transparent' : `${cardColor}10`, color: isActionTaken ? colors.healthy : cardColor, border: `1px solid ${isActionTaken ? colors.healthy : cardColor}`, padding: '10px 20px', borderRadius: '8px', fontWeight: 'bold', cursor: isActionTaken ? 'not-allowed' : 'pointer', transition: '0.3s' }}>
                  {isActionTaken ? '✓ Team Dispatched' : 'Take Action'}
                </button>
              </div>
            );
          })
        )}
      </div>
    );
  };

  const renderReports = () => (
    <div style={{ backgroundColor: colors.panelBg, borderRadius: '16px', padding: '30px', border: `1px solid ${colors.lightPanel}` }}>
      <h2 style={{ color: colors.accent, margin: '0 0 20px 0' }}>📋 Fleet Status Report</h2>
      <div style={{ display: 'flex', gap: '20px', marginBottom: '30px' }}>
        <KpiCard title="Total Engines" value={fleetData.length} icon="✈️" />
        <KpiCard title="Critical Engines" value={fleetData.filter(m=>m.status==='critical').length} icon="🚨" />
        <KpiCard title="Average RUL" value={`${Math.round(fleetData.reduce((a,b)=>a+b.rul,0)/fleetData.length)} C`} icon="🔋" />
      </div>
      <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
        <thead>
          <tr style={{ borderBottom: `2px solid ${colors.lightPanel}`, color: colors.textMuted }}>
            <th style={{ padding: '15px' }}>Engine ID</th><th style={{ padding: '15px' }}>Status</th><th style={{ padding: '15px' }}>RUL</th><th style={{ padding: '15px' }}>Recommendation</th>
          </tr>
        </thead>
        <tbody>
          {[...fleetData].sort((a,b)=>a.rul-b.rul).slice(0, 50).map(engine => ( 
            <tr key={engine.id} style={{ borderBottom: `1px solid ${colors.lightPanel}50` }}>
              <td style={{ padding: '15px', fontWeight: 'bold' }}>Engine #{engine.id}</td>
              <td style={{ padding: '15px', color: getStatusColor(engine.status), fontWeight: 'bold', textTransform: 'uppercase' }}>{engine.status}</td>
              <td style={{ padding: '15px' }}>{engine.rul}</td>
              <td style={{ padding: '15px', color: colors.textMuted }}>{engine.status === 'healthy' ? 'Continue Operation' : 'Plan Maintenance'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  const renderMaintenancePlan = () => (
    <div style={{ backgroundColor: colors.panelBg, borderRadius: '16px', padding: '30px', border: `1px solid ${colors.lightPanel}` }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <h2 style={{ color: colors.accent, margin: 0 }}>📅 Upcoming Maintenance Schedule</h2>
        <button onClick={() => setModal({ isOpen: true, title: 'Module Pending', message: 'New maintenance log form module is being integrated into the interface.' })} style={{ backgroundColor: colors.blueAccent, color: '#fff', border: 'none', padding: '10px 20px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}>
          + Add New Maintenance
        </button>
      </div>
      <div style={{ borderLeft: `2px solid ${colors.lightPanel}`, marginLeft: '20px', paddingLeft: '20px' }}>
        <div style={{ position: 'relative', marginBottom: '30px' }}>
          <div style={{ position: 'absolute', left: '-27px', top: '0', width: '12px', height: '12px', borderRadius: '50%', backgroundColor: colors.critical }}></div>
          <h4 style={{ margin: '0 0 5px 0', color: colors.text }}>June 05, 2026 - Hangar A</h4>
          <p style={{ margin: 0, color: colors.textMuted, fontSize: '14px' }}>Engine #6 - Urgent Turbine Inspection (RUL: 8)</p>
        </div>
      </div>
    </div>
  );

  const renderTimeSeries = () => {
    const chartData = rulStream.length > 0 ? rulStream : [{ cycle: 0, rul: activeEngineDetails.rul }];
    
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', height: 'calc(100vh - 130px)' }}>
        <div style={{ backgroundColor: colors.panelBg, borderRadius: '16px', padding: '30px', border: `1px solid ${colors.lightPanel}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 10px 30px rgba(0,0,0,0.15)' }}>
          <div>
            <h2 style={{ color: colors.text, margin: '0 0 8px 0', fontSize: '24px', fontWeight: '900', letterSpacing: '1px', textTransform: 'uppercase' }}>
              🛫 RUL Degradation Projection
            </h2>
            <p style={{ color: colors.textMuted, margin: 0, fontSize: '14px' }}>Estimated engine life (RUL) degradation curve over flight cycles.</p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
            <span style={{ color: colors.textMuted, fontSize: '13px', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '1px' }}>Analyzed Engine:</span>
            <select 
              value={selectedEngine}
              onChange={(e) => { setSelectedEngine(Number(e.target.value)); setRulStream([]); }}
              style={{ backgroundColor: colors.lightPanel, color: colors.text, border: `1px solid ${colors.accent}`, padding: '12px 35px 12px 15px', borderRadius: '10px', cursor: 'pointer', fontWeight: 'bold', fontSize: '15px', outline: 'none', maxWidth: '200px' }}
            >
              {fleetData.map(engine => (
                <option key={engine.id} value={engine.id}>Engine #{engine.id}</option>
              ))}
            </select>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '20px' }}>
          <div style={{ flex: 1, backgroundColor: colors.panelBg, borderRadius: '12px', padding: '20px', border: `1px solid ${colors.lightPanel}`, borderLeft: `4px solid ${getStatusColor(activeEngineDetails.status)}` }}>
            <div style={{ color: colors.textMuted, fontSize: '11px', textTransform: 'uppercase', marginBottom: '5px' }}>Current System Status</div>
            <div style={{ color: getStatusColor(activeEngineDetails.status), fontSize: '20px', fontWeight: 'bold', textTransform: 'capitalize' }}>{activeEngineDetails.status}</div>
          </div>
          <div style={{ flex: 1, backgroundColor: colors.panelBg, borderRadius: '12px', padding: '20px', border: `1px solid ${colors.lightPanel}` }}>
            <div style={{ color: colors.textMuted, fontSize: '11px', textTransform: 'uppercase', marginBottom: '5px' }}>Current RUL</div>
            <div style={{ color: colors.text, fontSize: '20px', fontWeight: 'bold', fontFamily: 'monospace' }}>{activeEngineDetails.rul} <span style={{fontSize:'12px', color:colors.textMuted}}>Cycles</span></div>
          </div>
        </div>

        <div style={{ flex: 1, backgroundColor: colors.panelBg, borderRadius: '16px', padding: '30px', border: `1px solid ${colors.lightPanel}`, display: 'flex', flexDirection: 'column', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 20, right: 30, left: 0, bottom: 40 }}>
              <defs>
                <linearGradient id="colorRul" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={colors.accent} stopOpacity={0.5}/>
                  <stop offset="95%" stopColor={colors.accent} stopOpacity={0.0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={colors.lightPanel} vertical={false} />
              <XAxis dataKey="cycle" stroke={colors.textMuted} fontSize={12} tickLine={false} axisLine={false} tickMargin={12} minTickGap={25} label={{ value: 'Flight Cycle', position: 'bottom', offset: 20, fill: colors.textMuted, fontSize: 13, fontWeight: 'bold' }} />
              <YAxis stroke={colors.textMuted} fontSize={12} domain={['auto', 'auto']} tickLine={false} axisLine={false} tickMargin={10} label={{ value: 'Remaining Useful Life (RUL)', angle: -90, position: 'insideLeft', offset: -10, fill: colors.textMuted, fontSize: 13, fontWeight: 'bold' }} />
              <Tooltip contentStyle={{ backgroundColor: colors.panelBg, border: `1px solid ${colors.lightPanel}`, borderRadius: '12px' }} itemStyle={{ fontWeight: 'bold', color: colors.accent }} />
              <ReferenceLine y={30} stroke={colors.critical} strokeDasharray="5 5" label={{ position: 'top', value: 'CRITICAL MAINTENANCE THRESHOLD (30)', fill: colors.critical, fontSize: 11, fontWeight: 'bold' }} />
              <Area type="monotone" dataKey="rul" stroke={colors.accent} strokeWidth={4} fillOpacity={1} fill="url(#colorRul)" activeDot={{ r: 8, strokeWidth: 0, fill: '#fff', stroke: colors.accent }} isAnimationActive={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    );
  };

  const renderTrendAnalysis = () => {
    const barData = [
      { name: 'Operational (Healthy)', count: fleetData.filter(m => m.status === 'healthy').length, colorId: 'url(#colorHealthy)', strokeColor: colors.healthy },
      { name: 'Under Surveillance (Warning)', count: fleetData.filter(m => m.status === 'warning').length, colorId: 'url(#colorWarning)', strokeColor: colors.warning },
      { name: 'AOG / Hangar (Critical)', count: fleetData.filter(m => m.status === 'critical').length, colorId: 'url(#colorCritical)', strokeColor: colors.critical }
    ];
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', height: 'calc(100vh - 130px)' }}>
        <div style={{ display: 'flex', gap: '20px' }}>
          <KpiCard title="Total Monitored Engines" value={fleetData.length} icon="⚙️" />
          <KpiCard title="Urgent Maintenance Required" value={fleetData.filter(m => m.status === 'critical').length} icon="🚨" />
          <KpiCard title="Average Fleet Life" value={`${Math.round(fleetData.reduce((a,b)=>a+b.rul,0)/fleetData.length)} Cycles`} icon="🔋" />
        </div>
        <div style={{ flex: 1, backgroundColor: colors.panelBg, borderRadius: '16px', padding: '35px', border: `1px solid ${colors.lightPanel}`, display: 'flex', flexDirection: 'column' }}>
          <div style={{ marginBottom: '30px', textAlign: 'center' }}>
            <h3 style={{ margin: '0 0 10px 0', color: colors.text, fontSize: '22px', fontWeight: '800', letterSpacing: '3px', textTransform: 'uppercase' }}>FLEET HEALTH PROFILE</h3>
          </div>
          <div style={{ flex: 1, padding: '0 20px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} margin={{ top: 20, right: 30, left: 0, bottom: 20 }}>
                <defs>
                  <linearGradient id="colorHealthy" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={colors.healthy} stopOpacity={0.8}/><stop offset="95%" stopColor={colors.healthy} stopOpacity={0.1}/></linearGradient>
                  <linearGradient id="colorWarning" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={colors.warning} stopOpacity={0.8}/><stop offset="95%" stopColor={colors.warning} stopOpacity={0.1}/></linearGradient>
                  <linearGradient id="colorCritical" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={colors.critical} stopOpacity={0.8}/><stop offset="95%" stopColor={colors.critical} stopOpacity={0.1}/></linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={colors.lightPanel} vertical={false} />
                <XAxis dataKey="name" stroke={colors.textMuted} fontSize={14} fontWeight="600" tickLine={false} axisLine={false} tickMargin={15} />
                <YAxis stroke={colors.textMuted} fontSize={14} tickLine={false} axisLine={false} allowDecimals={false} />
                <Tooltip cursor={{ fill: `${colors.lightPanel}30` }} contentStyle={{ backgroundColor: colors.panelBg, border: `1px solid ${colors.lightPanel}`, borderRadius: '12px' }} />
                <Bar dataKey="count" radius={[8, 8, 0, 0]} maxBarSize={160}>
                  {barData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.colorId} stroke={entry.strokeColor} strokeWidth={2} /> )}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    );
  };

  const renderPredictiveModel = () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', height: 'calc(100vh - 130px)' }}>
      <div style={{ backgroundColor: colors.panelBg, borderRadius: '16px', padding: '25px 30px', border: `1px solid ${colors.lightPanel}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '8px' }}>
            <div style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: colors.healthy, animation: 'pulseAnimation 2s infinite', boxShadow: `0 0 15px ${colors.healthy}` }}></div>
            <h2 style={{ color: colors.text, fontSize: '22px', fontWeight: '800', letterSpacing: '2px', margin: 0, textTransform: 'uppercase' }}>Aero-Twin AI Core</h2>
          </div>
          <p style={{ color: colors.textMuted, fontSize: '14px', margin: 0 }}>Model is active in "Inference" mode. Predictions are processed in real-time.</p>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ color: colors.accent, fontSize: '16px', fontWeight: 'bold', fontFamily: 'monospace', padding: '6px 12px', backgroundColor: `${colors.accent}15`, borderRadius: '8px', border: `1px solid ${colors.accent}40` }}>v2.4 (LSTM_KMEANS)</div>
        </div>
      </div>
    </div>
  );

  const renderUsers = () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', height: 'calc(100vh - 130px)' }}>
      <div style={{ backgroundColor: colors.panelBg, borderRadius: '16px', padding: '30px', border: `1px solid ${colors.lightPanel}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ color: colors.text, margin: '0 0 8px 0', fontSize: '26px', fontWeight: '900', letterSpacing: '-0.5px' }}>Authorized Personnel Management</h2>
        </div>
      </div>
    </div>
  );

  const renderSettings = () => (
    <div style={{ backgroundColor: colors.panelBg, borderRadius: '16px', padding: '30px', border: `1px solid ${colors.lightPanel}`, maxWidth: '800px' }}>
      <h2 style={{ color: colors.accent, margin: '0 0 20px 0' }}>🛠️ System Configuration</h2>
      <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} style={{ backgroundColor: colors.accent, color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}>
        {theme === 'dark' ? '☀️ Switch to Light Mode' : '🌙 Switch to Dark Mode'}
      </button>
    </div>
  );

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: colors.background, color: colors.text, fontFamily: '"SF Pro Display", -apple-system, sans-serif' }}>
      
      {/* Sidebar */}
      <div style={{ width: isSidebarOpen ? '260px' : '80px', backgroundColor: colors.sidebarBg, borderRight: `1px solid ${colors.lightPanel}`, transition: 'width 0.3s ease', display: 'flex', flexDirection: 'column', zIndex: 100 }}>
        <div style={{ height: '80px', display: 'flex', alignItems: 'center', justifyContent: isSidebarOpen ? 'space-between' : 'center', padding: '0 20px', borderBottom: `1px solid ${colors.lightPanel}` }}>
          {isSidebarOpen && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: `linear-gradient(135deg, ${colors.accent}, #4C1D95)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px', color: '#fff' }}>🚀</div>
              <h2 style={{ margin: 0, fontSize: '18px', fontWeight: '800', letterSpacing: '1px', color: '#fff' }}>AERO-TWIN</h2>
            </div>
          )}
          <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} style={{ background: 'transparent', border: 'none', color: '#9CA3AF', cursor: 'pointer', fontSize: '20px' }}>☰</button>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: '20px 0' }}>
          {menuStructure.map((group, index) => (
            <div key={index} style={{ marginBottom: '25px' }}>
              {isSidebarOpen && <div style={{ padding: '0 25px', marginBottom: '10px', fontSize: '11px', color: '#6B7280', fontWeight: 'bold', letterSpacing: '1.5px' }}>{group.title}</div>}
              {group.items.map(item => (
                <div key={item.id} onClick={() => setActiveMenu(item.id)} style={{ display: 'flex', alignItems: 'center', padding: '12px 25px', cursor: 'pointer', backgroundColor: activeMenu === item.id ? `${colors.accent}20` : 'transparent', borderRight: activeMenu === item.id ? `4px solid ${colors.accent}` : '4px solid transparent', color: activeMenu === item.id ? (theme === 'light' ? colors.accent : colors.text) : colors.textMuted }}>
                  <span style={{ fontSize: '18px', marginRight: isSidebarOpen ? '15px' : '0' }}>{item.icon}</span>
                  {isSidebarOpen && <span style={{ fontSize: '14px', fontWeight: activeMenu === item.id ? '600' : '500' }}>{item.name}</span>}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <div style={{ height: '80px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 30px', borderBottom: `1px solid ${colors.lightPanel}`, backgroundColor: colors.panelBg, boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>
          <div>
            <h2 style={{ margin: 0, fontSize: '20px', fontWeight: '600' }}>{menuStructure.flatMap(g => g.items).find(e => e.id === activeMenu)?.name || 'Page'}</h2>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: `${colors.healthy}20`, padding: '6px 12px', borderRadius: '20px', border: `1px solid ${colors.healthy}40` }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: colors.healthy, animation: 'pulse 1.5s infinite' }}></span>
              <span style={{ color: colors.healthy, fontSize: '12px', fontWeight: 'bold', letterSpacing: '1px' }}>LIVE</span>
            </div>
          </div>
        </div>

        <div style={{ flex: 1, padding: '25px 30px', overflowY: 'auto' }}>
          {activeMenu === 'dashboard' && renderDashboard()}
          {activeMenu === 'engines' && renderEngines()}
          {activeMenu === 'alerts' && renderAlerts()}
          {activeMenu === 'reports' && renderReports()}
          {activeMenu === 'maintenance_plan' && renderMaintenancePlan()}
          {activeMenu === 'time_series' && renderTimeSeries()}
          {activeMenu === 'trend_analysis' && renderTrendAnalysis()}
          {activeMenu === 'predictive_model' && renderPredictiveModel()}
          {activeMenu === 'users' && renderUsers()}
          {activeMenu === 'settings' && renderSettings()}
        </div>
      </div>
    </div>
  );
}

export default App;