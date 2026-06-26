import React, { useEffect, useState } from 'react';

function App() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch data from our Python Flask API
    fetch('http://127.0.0.1:5000/api/stats')
      .then((res) => res.json())
      .then((data) => {
        setData(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching data:", err);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-900 text-white">
        <p className="text-xl font-semibold animate-pulse">Loading Threat Intelligence Data...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-8 font-sans">
      <header className="mb-10 border-b border-slate-800 pb-5">
        <h1 className="text-3xl font-extrabold tracking-tight text-white">
          🛡️ Network Threat Intelligence Dashboard
        </h1>
        <p className="text-slate-400 mt-1">Real-time networking log analytics and automated intrusion detection.</p>
      </header>

      {/* Main Grid Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl shadow-xl">
          <h2 className="text-slate-400 font-medium text-sm uppercase tracking-wider">Total Connections Processed</h2>
          <p className="text-5xl font-black text-blue-400 mt-2">{data?.totalConnections || 0}</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl shadow-xl">
          <h2 className="text-slate-400 font-medium text-sm uppercase tracking-wider">Blocked Request Logs</h2>
          <p className="text-5xl font-black text-rose-500 mt-2">{data?.blockedConnections || 0}</p>
        </div>
      </div>

      {/* Cybersecurity Security Alerts Area */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl">
        <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
          ⚡ System Security Status: 
          {data?.threatDetected ? (
            <span className="text-rose-500 bg-rose-500/10 px-3 py-1 rounded-full text-sm font-semibold border border-rose-500/20">
              Threat Vector Identified
            </span>
          ) : (
            <span className="text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full text-sm font-semibold border border-emerald-500/20">
              All Systems Nominal
            </span>
          )}
        </h3>

        <div className="space-y-3">
          {data?.alerts.map((alert, index) => (
            <div 
              key={index} 
              className="p-4 bg-rose-950/30 border border-rose-900/50 rounded-lg text-rose-200 text-sm font-medium flex items-center gap-3"
            >
              <span className="flex h-3 w-3 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-rose-500"></span>
              </span>
              {alert}
            </div>
          ))}
          {data?.alerts.length === 0 && (
            <p className="text-slate-400 text-sm">No suspicious network activities detected in current analysis sequence.</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;