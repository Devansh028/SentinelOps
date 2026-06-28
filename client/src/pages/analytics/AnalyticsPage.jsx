import React, { useState, useEffect } from "react";
import api from "../../services/api";
import { BarChart3, Clock, Flame, Users, RefreshCw, Sparkles, TrendingUp, Compass } from "lucide-react";

const AnalyticsPage = () => {
  const [loading, setLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState(null);
  const [trendsData, setTrendsData] = useState([]);
  const [teamsData, setTeamsData] = useState([]);
  const [usersData, setUsersData] = useState([]);
  const [msg, setMsg] = useState(null);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const [dashRes, trendsRes, teamsRes, usersRes] = await Promise.all([
        api.get("/analytics/dashboard"),
        api.get("/analytics/trends?interval=daily"),
        api.get("/analytics/teams"),
        api.get("/analytics/users")
      ]);
      setDashboardData(dashRes.data?.data || null);
      setTrendsData(trendsRes.data?.data?.trends || []);
      setTeamsData(teamsRes.data?.data?.teams || []);
      setUsersData(usersRes.data?.data?.users || []);
    } catch (err) {
      console.error("Error fetching analytics data:", err);
      setMsg({ type: "error", text: "Failed to fetch analytics payload. Admin or Manager role required." });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const formatDuration = (seconds) => {
    if (!seconds) return "0s";
    if (seconds < 60) return `${Math.round(seconds)}s`;
    const mins = Math.round(seconds / 60);
    if (mins < 60) return `${mins}m`;
    return `${Math.floor(mins / 60)}h ${mins % 60}m`;
  };

  // SVG calculations for Volumetric Trends
  const trendMax = Math.max(...trendsData.map(t => t.count || 0), 10) * 1.1;
  const padding = 30;
  const w = 550;
  const h = 200;
  const graphW = w - padding * 2;
  const graphH = h - padding * 2;

  const trendCoords = trendsData.map((d, i) => {
    const x = padding + (i / Math.max(1, trendsData.length - 1)) * graphW;
    const y = padding + graphH - ((d.count || 0) / trendMax) * graphH;
    return `${x},${y}`;
  }).join(" ");

  const areaCoords = trendCoords ? `${padding},${h - padding} ${trendCoords} ${w - padding},${h - padding}` : "";

  return (
    <div className="space-y-6 text-left">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-extrabold tracking-tight text-text-primary">
            SRE Efficiency Analytics
          </h1>
          <p className="text-text-secondary text-sm mt-1">
            Real-time reporting on Mean Time To Acknowledge (MTTA), Mean Time To Resolve (MTTR), and team efficiencies
          </p>
        </div>

        <button
          onClick={fetchAnalytics}
          className="p-2.5 bg-white/5 hover:bg-white/10 text-text-secondary hover:text-text-primary rounded-xl border border-white/5 cursor-pointer"
        >
          <RefreshCw className="h-4 w-4" />
        </button>
      </div>

      {msg && (
        <div className={`p-4 rounded-2xl text-xs font-semibold border ${msg.type === "success" ? "bg-success/10 border-success/20 text-success" : "bg-danger/10 border-danger/20 text-danger"}`}>
          {msg.text}
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="glass-panel border border-white/5 rounded-2xl p-5 shadow-lg flex items-center gap-4">
          <div className="p-3 bg-primary/10 rounded-xl text-primary border border-primary/20">
            <Clock className="h-6 w-6" />
          </div>
          <div>
            <span className="text-[10px] text-text-secondary uppercase tracking-widest font-bold block">Mean Time to Acknowledge</span>
            <span className="text-xl font-bold font-display text-text-primary mt-1 block">
              {loading ? "..." : formatDuration(dashboardData?.mtta || 0)}
            </span>
          </div>
        </div>

        <div className="glass-panel border border-white/5 rounded-2xl p-5 shadow-lg flex items-center gap-4">
          <div className="p-3 bg-success/10 rounded-xl text-success border border-success/20">
            <TrendingUp className="h-6 w-6" />
          </div>
          <div>
            <span className="text-[10px] text-text-secondary uppercase tracking-widest font-bold block">Mean Time to Resolve</span>
            <span className="text-xl font-bold font-display text-text-primary mt-1 block">
              {loading ? "..." : formatDuration(dashboardData?.mttr || 0)}
            </span>
          </div>
        </div>

        <div className="glass-panel border border-white/5 rounded-2xl p-5 shadow-lg flex items-center gap-4">
          <div className="p-3 bg-danger/10 rounded-xl text-danger border border-danger/20">
            <Flame className="h-6 w-6" />
          </div>
          <div>
            <span className="text-[10px] text-text-secondary uppercase tracking-widest font-bold block">Total Outages</span>
            <span className="text-xl font-bold font-display text-text-primary mt-1 block">
              {loading ? "..." : dashboardData?.totalIncidents || 0}
            </span>
          </div>
        </div>

        <div className="glass-panel border border-white/5 rounded-2xl p-5 shadow-lg flex items-center gap-4">
          <div className="p-3 bg-warning/10 rounded-xl text-warning border border-warning/20">
            <Users className="h-6 w-6" />
          </div>
          <div>
            <span className="text-[10px] text-text-secondary uppercase tracking-widest font-bold block">Open Issues</span>
            <span className="text-xl font-bold font-display text-text-primary mt-1 block">
              {loading ? "..." : dashboardData?.openIncidents || 0}
            </span>
          </div>
        </div>
      </div>

      {/* Charts section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Incident volumetric trends */}
        <div className="lg:col-span-2 glass-panel border border-white/5 rounded-2xl p-6 shadow-xl space-y-4">
          <h3 className="text-sm font-display font-extrabold uppercase tracking-wider text-text-primary border-b border-white/5 pb-2">
            Incident Volumetric trends
          </h3>

          {trendsData.length > 0 ? (
            <div className="pt-4 overflow-x-auto">
              <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-auto min-w-[500px]">
                {/* Defs */}
                <defs>
                  <linearGradient id="trendAreaGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#2563FF" />
                    <stop offset="100%" stopColor="#2563FF" stopOpacity="0" />
                  </linearGradient>
                </defs>

                {/* Grid Lines */}
                {Array.from({ length: 4 }).map((_, i) => {
                  const y = padding + (i / 3) * graphH;
                  const val = (trendMax - (i / 3) * (trendMax - 0)).toFixed(0);
                  return (
                    <g key={i} className="opacity-30">
                      <line x1={padding} y1={y} x2={w - padding} y2={y} stroke="rgba(255, 255, 255, 0.05)" />
                      <text x={padding - 10} y={y + 3} textAnchor="end" fill="#94A3B8" fontSize="8">{val}</text>
                    </g>
                  );
                })}

                {/* X labels */}
                {trendsData.map((t, i) => {
                  if (i % Math.ceil(trendsData.length / 5) !== 0 && i !== trendsData.length - 1) return null;
                  const x = padding + (i / Math.max(1, trendsData.length - 1)) * graphW;
                  return (
                    <text key={i} x={x} y={h - padding + 15} textAnchor="middle" fill="rgba(148, 163, 184, 0.4)" fontSize="8" fontFamily="monospace">
                      {t.date || t._id}
                    </text>
                  );
                })}

                {/* Area Fill */}
                {areaCoords && (
                  <polygon points={areaCoords} fill="url(#trendAreaGradient)" opacity="0.15" />
                )}

                {/* Line */}
                {trendCoords && (
                  <polyline points={trendCoords} fill="none" stroke="#2563FF" strokeWidth="2" strokeLinecap="round" />
                )}
              </svg>
            </div>
          ) : (
            <div className="text-center py-12 text-text-secondary/60 text-xs">
              Insufficient timeline data to map incident volumes.
            </div>
          )}
        </div>

        {/* Team breakdown efficiency */}
        <div className="glass-panel border border-white/5 rounded-2xl p-6 shadow-xl space-y-4">
          <h3 className="text-sm font-display font-extrabold uppercase tracking-wider text-text-primary border-b border-white/5 pb-2">
            MTTR breakdown by Team
          </h3>
          
          <div className="space-y-4 pt-2">
            {teamsData.length > 0 ? (
              teamsData.map((team, idx) => {
                const mttrVal = team.averageResolutionTime || 30; // in minutes
                const percentage = Math.min(100, (mttrVal / 180) * 100);
                return (
                  <div key={idx} className="space-y-2">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-text-primary">{team.teamName || "Platform Engineering"}</span>
                      <span className="text-primary font-mono">{Math.round(mttrVal)} mins</span>
                    </div>
                    <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                      <div
                        style={{ width: `${percentage}%` }}
                        className="h-full bg-gradient-to-r from-primary to-primary-hover rounded-full"
                      />
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="text-center py-8 text-text-secondary/60 text-xs">
                No team resolutions logged.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Engineer Activity performance */}
      <div className="glass-panel border border-white/5 rounded-2xl p-6 shadow-xl space-y-4">
        <h3 className="text-sm font-display font-extrabold uppercase tracking-wider text-text-primary border-b border-white/5 pb-2">
          SRE Personnel Recovery Performance
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/5 text-[9px] font-bold text-text-secondary/50 uppercase tracking-widest">
                <th className="pb-3">Engineer</th>
                <th className="pb-3">Closed Issues</th>
                <th className="pb-3 text-right">Avg Response Time</th>
                <th className="pb-3 text-right">Avg Resolution Time</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="4" className="text-center py-4 text-text-secondary">Loading statistics...</td>
                </tr>
              ) : usersData.length > 0 ? (
                usersData.map((usr, idx) => (
                  <tr key={idx} className="border-b border-white/5 text-xs hover:bg-white/[0.01]">
                    <td className="py-3.5 font-semibold text-text-primary">{usr.name}</td>
                    <td className="py-3.5 font-mono text-text-secondary">{usr.incidentsClosed || 0} Incidents</td>
                    <td className="py-3.5 text-right font-mono text-text-primary">
                      {formatDuration(usr.mtta || 0)}
                    </td>
                    <td className="py-3.5 text-right font-mono text-success font-bold">
                      {formatDuration(usr.mttr || 0)}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="text-center py-6 text-text-secondary/65">
                    No individual recovery telemetry logged.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsPage;
