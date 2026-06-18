import React, { useState, useEffect } from 'react';
import SockJS from 'sockjs-client';
import { Client } from '@stomp/stompjs';

interface AlertMessage {
  status: string;
  message: string;
  host: string;
  timestamp: string;
}

const App: React.FC = () => {
  const [status, setStatus] = useState<string>('NOMINAL');
  const [alerts, setAlerts] = useState<AlertMessage[]>([]);

  useEffect(() => {
    const socket = new SockJS('http://localhost:8080/ws');
    const stompClient = new Client({
      webSocketFactory: () => socket,
      reconnectDelay: 5000,
      onConnect: () => {
        stompClient.subscribe('/topic/alerts', (message) => {
          if (message.body) {
            const newAlert: AlertMessage = JSON.parse(message.body);
            setAlerts((prevAlerts) => [newAlert, ...prevAlerts]);
            if (newAlert.status === 'CRITICAL') {
              setStatus('CRITICAL');
            } else if (newAlert.status === 'WARNING' && status !== 'CRITICAL') {
              setStatus('WARNING');
            }
          }
        });
      },
    });

    stompClient.activate();

    return () => {
      stompClient.deactivate();
    };
  }, [status]);

  const handleClearAlerts = () => {
    setAlerts([]);
    setStatus('NOMINAL');
  };

  const getStatusColor = () => {
    switch (status) {
      case 'CRITICAL': return '#ff0055';
      case 'WARNING': return '#ffcc00';
      default: return '#00ff66';
    }
  };

  return (
    <div style={{ padding: '30px', fontFamily: '"Segoe UI", Roboto, sans-serif', backgroundColor: '#0d0f12', color: '#e3e8ed', minHeight: '100vh' }}>
      
      <div style={{ borderBottom: '1px solid #1f262e', paddingBottom: '20px', marginBottom: '30px' }}>
        <h1 style={{ margin: 0, fontSize: '28px', fontWeight: 600, letterSpacing: '0.5px', color: '#ffffff' }}>
          AIOps Hybrid Intelligent Dashboard
        </h1>
        <p style={{ margin: '5px 0 0 0', color: '#8a99a8', fontSize: '14px' }}>
          Real-time Anomaly Detection & Intelligent Forecasting Engine
        </p>
      </div>
      
      <div style={{ backgroundColor: '#161b22', padding: '20px', borderRadius: '12px', border: '1px solid #21262d', marginBottom: '30px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h3 style={{ margin: 0, color: '#8a99a8', fontSize: '13px', textTransform: 'uppercase', letterSpacing: '1px' }}>
            Infrastructure Health Status
          </h3>
          <h2 style={{ margin: '5px 0 0 0', fontSize: '32px', fontWeight: 'bold', color: getStatusColor(), display: 'flex', alignItems: 'center', gap: '12px' }}>
            {status}
            {status === 'CRITICAL' && (
              <span style={{ width: '12px', height: '12px', backgroundColor: '#ff0055', borderRadius: '50%', display: 'inline-block', animation: 'pulse 1.5s infinite alternate' }} />
            )}
          </h2>
        </div>
        
        <div>
          <button 
            onClick={handleClearAlerts} 
            style={{ padding: '10px 24px', backgroundColor: 'transparent', border: '1px solid #30363d', color: '#c9d1d9', borderRadius: '6px', cursor: 'pointer', fontWeight: '6px', fontSize: '14px', transition: 'all 0.2s' }}
            onMouseOver={(e) => { e.currentTarget.style.backgroundColor = '#21262d'; e.currentTarget.style.borderColor = '#8b949e'; }}
            onMouseOut={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.borderColor = '#30363d'; }}
          >
            Clear Incident Logs
          </button>
        </div>
      </div>

      <h3 style={{ fontSize: '16px', color: '#ffffff', marginBottom: '15px', fontWeight: 500 }}>Telemetry Analytics & Holt-Winters Prediction</h3>
      <div style={{ display: 'flex', gap: '20px', marginBottom: '40px', height: '420px' }}>
        
        <div style={{ flex: 1, backgroundColor: '#161b22', padding: '20px', borderRadius: '12px', border: '1px solid #21262d', display: 'flex', flexDirection: 'column' }}>
          <h4 style={{ color: '#c9d1d9', marginTop: 0, marginBottom: '15px', fontSize: '14px', fontWeight: 500 }}>CPU Utilization & Forecast</h4>
          <iframe
            src="http://localhost:3000/d-solo/adtn2np/ram-usage?orgId=1&from=1781780082997&to=1781780382997&timezone=browser&panelId=panel-1&theme=dark"
            width="100%"
            height="100%"
            frameBorder="0"
            style={{ border: 'none', borderRadius: '4px', display: 'block', backgroundColor: '#161b22' }}
            title="Grafana CPU Metrics"
          ></iframe>
        </div>

        <div style={{ flex: 1, backgroundColor: '#161b22', padding: '20px', borderRadius: '12px', border: '1px solid #21262d', display: 'flex', flexDirection: 'column' }}>
          <h4 style={{ color: '#c9d1d9', marginTop: 0, marginBottom: '15px', fontSize: '14px', fontWeight: 500 }}>RAM Utilization & Forecast</h4>
          <iframe
            src="http://localhost:3000/d-solo/adgpz9w/cpu-usage?orgId=1&from=1781778280000&to=1781778390000&timezone=browser&panelId=panel-1"
            width="100%"
            height="100%"
            frameBorder="0"
            style={{ border: 'none', borderRadius: '4px', display: 'block', backgroundColor: '#161b22' }}
            title="Grafana RAM Metrics"
          ></iframe>
        </div>
        
      </div>

      <h3 style={{ fontSize: '16px', color: '#ffffff', marginBottom: '15px', fontWeight: 500 }}>AIOps Real-time Engine Alerts</h3>
      <div style={{ backgroundColor: '#161b22', borderRadius: '12px', border: '1px solid #21262d', padding: '20px' }}>
        {alerts.length === 0 ? (
          <p style={{ color: '#8a99a8', margin: 0, fontSize: '14px', textAlign: 'center', padding: '20px 0' }}>
            No anomalies detected. System infrastructure health is optimal.
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {alerts.map((alert, index) => (
              <div 
                key={index} 
                style={{ padding: '15px', borderLeft: `4px solid ${alert.status === 'CRITICAL' ? '#ff0055' : '#ffcc00'}`, backgroundColor: '#0d0f12', borderRadius: '0 8px 8px 0', borderTop: '1px solid #21262d', borderRight: '1px solid #21262d', borderBottom: '1px solid #21262d' }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                  <span style={{ fontWeight: 'bold', color: alert.status === 'CRITICAL' ? '#ff0055' : '#ffcc00', fontSize: '14px' }}>{alert.status}</span>
                  <span style={{ color: '#8a99a8', fontSize: '12px' }}>{alert.timestamp || 'Just now'}</span>
                </div>
                <div style={{ color: '#c9d1d9', fontSize: '14px', marginBottom: '5px' }}>{alert.message}</div>
                <div style={{ color: '#8a99a8', fontSize: '12px' }}>Source Host: <span style={{ color: '#58a6ff' }}>{alert.host}</span></div>
              </div>
            ))}
          </div>
        )}
      </div>

      <style>{`
        body {
          margin: 0;
          padding: 0;
          background-color: #0d0f12;
        }
        @keyframes pulse {
          0% { transform: scale(0.9); opacity: 0.6; }
          100% { transform: scale(1.2); opacity: 1; }
        }
      `}</style>

    </div>
  );
};

export default App;