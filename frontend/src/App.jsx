import React, { useEffect, useState } from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';

function App() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const COLORS = ['#3b82f6', '#f43f5e', '#10b981', '#f59e0b'];

  // Ginawa nating function ang pagkuha ng data para madaling i-refresh mamaya
  const fetchStats = () => {
    fetch('http://127.0.0.1:5000/api/stats')
      .then((res) => res.json())
      .then((data) => {
        setData(data);
        setLoading(false);
      })
      .catch((err) => console.error("Error fetching data:", err));
  };

  useEffect(() => {
    fetchStats();
  }, []);

  // BAGO: Ang function na ito ang magpapadala ng "BLOCK" signal sa Python
  const handleBlockIp = (ipToBlock) => {
    fetch('http://127.0.0.1:5000/api/block', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ip: ipToBlock })
    })
    .then(res => res.json())
    .then(response => {
      alert(response.message); // Magpapakita ng success message sa screen
      fetchStats(); // I-re-refresh nito ang dashboard para mawala na ang kalaban sa alert list
    });
  };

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

      {/* Analytics Graph Area */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl mb-8">
        <h3 className="text-xl font-bold mb-4">📊 Network Protocol Distribution</h3>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data?.protocolData || []}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
              >
                {data?.protocolData?.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', color: '#f1f5f9' }}
                itemStyle={{ color: '#cbd5e1' }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Cybersecurity Security Alerts Area */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl">
        <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
          ⚡ System Security Status: 
          {data?.threatDetected ? (
            <span className="text-rose-500 bg-rose-500/10 px-3 py-1 rounded-full text-sm font-semibold border border-rose-500/20">
              Active Threat Vector
            </span>
          ) : (
            <span className="text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full text-sm font-semibold border border-emerald-500/20">
              All Systems Nominal / Threats Neutralized
            </span>
          )}
        </h3>

        <div className="space-y-3">
          {data?.alerts.map((ip, index) => (
            <div 
              key={index} 
              className="p-4 bg-rose-950/30 border border-rose-900/50 rounded-lg flex items-center justify-between"
            >
              <div className="flex items-center gap-3 text-rose-200 text-sm font-medium">
                <span className="flex h-3 w-3 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-rose-500"></span>
                </span>
                Potential Brute Force Attack from {ip} on port 22!
              </div>
              
              {/* BAGO: Ang Interactive Block Button */}
              <button 
                onClick={() => handleBlockIp(ip)}
                className="bg-rose-600 hover:bg-rose-500 text-white font-bold py-1.5 px-4 rounded shadow-lg transition-colors text-xs tracking-wider"
              >
                BLOCK IP
              </button>
            </div>
          ))}

          {/* Kapag na-block mo na ang lahat, ito ang lalabas */}
          {data?.alerts.length === 0 && (
            <p className="text-slate-400 text-sm">No suspicious network activities detected in current analysis sequence.</p>
          )}
        </div>

        {/* BAGO: Listahan ng mga nahuli at na-ban mo na */}
        {data?.bannedIps?.length > 0 && (
          <div className="mt-6 p-4 bg-slate-800/40 border border-slate-700/50 rounded-lg">
             <h4 className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-3">🔒 Neutralized Threats (Banned)</h4>
             <div className="flex gap-2">
                {data.bannedIps.map((ip, idx) => (
                  <span key={idx} className="px-3 py-1 bg-slate-900 border border-slate-600 text-slate-300 text-xs rounded-full shadow-inner">
                    {ip}
                  </span>
                ))}
             </div>
          </div>
        )}

      </div>
    </div>
  );
}

export default App;