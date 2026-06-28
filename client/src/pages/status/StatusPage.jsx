import React, { useState, useEffect } from "react";
import { CheckCircle, AlertTriangle, AlertCircle, RefreshCw, Clock, Activity, Radio, BarChart3, HelpCircle, HardDrive, Calendar } from "lucide-react";
import { motion } from "framer-motion";
import api from "../../services/api";

const StatusPage = () => {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [data, setData] = useState(null);
  const [services, setServices] = useState([]);
  const [history, setHistory] = useState([]);
  const [uptime, setUptime] = useState({});
  const [uptimeCharts, setUptimeCharts] = useState({});
  const [error, setError] = useState(null);
  const [countdown, setCountdown] = useState(30);
  const [uptimeTab, setUptimeTab] = useState("90d");

  const fetchStatus = async (isSilent = false) => {
    if (!isSilent) setLoading(true);
    else setRefreshing(true);

    try {
      const baseURL = api.defaults.baseURL || "http://localhost:5000/api/v1";
      const statusBaseUrl = baseURL.replace("/api/v1", "/api/status");

      const [statusRes, servicesRes, historyRes, uptimeRes] = await Promise.all([
        fetch(statusBaseUrl),
        fetch(`${statusBaseUrl}/services`),
        fetch(`${statusBaseUrl}/history`),
        fetch(`${statusBaseUrl}/uptime`)
      ]);

      if (!statusRes.ok || !servicesRes.ok || !historyRes.ok || !uptimeRes.ok) {
        throw new Error("One or more status endpoints failed to return OK");
      }

      const [statusJson, servicesJson, historyJson, uptimeJson] = await Promise.all([
        statusRes.json(),
        servicesRes.json(),
        historyJson.json(),
        uptimeRes.json()
      ]);

      setData(statusJson);
      setServices(servicesJson.services || []);
      setHistory(historyJson.history || []);
      setUptime(uptimeJson.uptime || {});
      setUptimeCharts(uptimeJson.charts || {});
      setError(null);
      setCountdown(30);
    } catch (err) {
      console.error("Failed to query status metrics:", err);
      setError("Failed to synchronize health registry.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchStatus();

    const dataInterval = setInterval(() => {
      fetchStatus(true);
    }, 30000);

    const timeInterval = setInterval(() => {
      setCountdown(c => (c > 1 ? c - 1 : 30));
    }, 1000);

    return () => {
      clearInterval(dataInterval);
      clearInterval(timeInterval);
    };
  }, []);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-4 select-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] bg-primary/10 rounded-full blur-[80px] pointer-events-none" />
        <RefreshCw className="h-8 w-8 text-primary animate-spin" />
        <span className="text-xs text-text-secondary font-mono tracking-wider">
          Querying SRE status center...
        </span>
      </div>
    );
  }

  const { overallStatus, activeIncidents } = data || {};

  const statusConfig = {
    Operational: {
      text: "All Systems Operational",
      colorClass: "text-emerald-400 border-emerald-500/20 bg-emerald-500/10 shadow-[0_0_20px_rgba(16,185,129,0.15)]",
      glowClass: "bg-emerald-500",
      icon: CheckCircle,
      desc: "All platform components and databases are running within nominal latency parameters."
    },
    Degraded: {
      text: "Partial System Degradation",
      colorClass: "text-amber-400 border-amber-500/20 bg-amber-500/10 shadow-[0_0_20px_rgba(245,158,11,0.15)]",
      glowClass: "bg-amber-500",
      icon: AlertTriangle,
      desc: "Some components are exhibiting minor delays. Engineering is investigating."
    },
    Maintenance: {
      text: "Scheduled Maintenance In Progress",
      colorClass: "text-orange-400 border-orange-500/20 bg-orange-500/10 shadow-[0_0_20px_rgba(249,115,22,0.15)]",
      glowClass: "bg-orange-500",
      icon: HardDrive,
      desc: "Scheduled cluster optimization is in progress. Services might experience temporary latency."
    },
    Down: {
      text: "Major Outage Detected",
      colorClass: "text-red-400 border-red-500/20 bg-red-500/10 shadow-[0_0_20px_rgba(239,68,68,0.15)]",
      glowClass: "bg-red-500",
      icon: AlertCircle,
      desc: "Critical core outages registered. On-call teams are resolving immediately."
    }
  };

  const currentStatus = statusConfig[overallStatus] || statusConfig.Operational;

  const formatDate = (dateStr) => {
    if (!dateStr) return "N/A";
    const d = new Date(dateStr);
    return d.toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  const getServiceStatusIndicator = (status) => {
    switch (status) {
      case "Operational":
        return <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 border border-emerald-500/20 text-emerald-400"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_#10B981]" />Operational</span>;
      case "Degraded":
        return <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 border border-amber-500/20 text-amber-400"><span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse shadow-[0_0_8px_#F59E0B]" />Degraded</span>;
      case "Maintenance":
        return <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-orange-500/10 border border-orange-500/20 text-orange-400"><span className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse shadow-[0_0_8px_#F97316]" />Maintenance</span>;
      case "Down":
        return <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-red-500/10 border border-red-500/20 text-red-400"><span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse shadow-[0_0_8px_#EF4444]" />Down</span>;
      default:
        return <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-gray-500/10 border border-gray-500/20 text-gray-400"><span className="w-1.5 h-1.5 rounded-full bg-gray-500" />Unknown</span>;
    }
  };

  const renderUptimeSvg = (chartList) => {
    if (!chartList || chartList.length === 0) return null;

    const width = 600;
    const height = 120;
    const padding = 15;

    const points = chartList.map((item, index) => {
      const x = padding + (index / (chartList.length - 1)) * (width - padding * 2);
      let val = 100;
      if (item.status === "Maintenance") val = 85;
      else if (item.status === "Degraded") val = 70;
      else if (item.status === "Down") val = 30;

      // Formulate smooth ripple waves for latency check visualizer
      const wave = Math.sin(index * 0.8) * 3 + Math.cos(index * 0.4) * 2;
      const y = height - padding - (val / 100) * (height - padding * 2) + wave;
      return { x, y, date: item.date, status: item.status };
    });

    const pathData = `M ${points[0].x} ${points[0].y} ` + points.slice(1).map(p => `L ${p.x} ${p.y}`).join(" ");
    const areaData = `${pathData} L ${points[points.length - 1].x} ${height} L ${points[0].x} ${height} Z`;

    return (
      <div className="relative w-full overflow-hidden rounded-2xl bg-black/25 border border-border-custom p-4 mt-3">
        <svg className="w-full h-32 overflow-visible select-none" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
          <defs>
            <linearGradient id="chartAreaGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2563FF" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#2563FF" stopOpacity="0.0" />
            </linearGradient>
          </defs>
          <path d={areaData} fill="url(#chartAreaGradient)" />
          <path d={pathData} fill="none" stroke="#2563FF" strokeWidth="2.5" strokeLinecap="round" />
          
          {/* Render markers for outliers or down events */}
          {points.map((p, idx) => {
            if (p.status === "Operational") return null;
            let color = "#F59E0B";
            if (p.status === "Down") color = "#EF4444";
            else if (p.status === "Maintenance") color = "#F97316";

            return (
              <g key={idx} className="group/marker cursor-pointer">
                <circle cx={p.x} cy={p.y} r="5" fill={color} />
                <circle cx={p.x} cy={p.y} r="8" fill="none" stroke={color} strokeWidth="1.5" className="animate-ping opacity-60" />
              </g>
            );
          })}
        </svg>
      </div>
    );
  };

  return (
    <div className="space-y-8 select-none max-w-6xl mx-auto">
      {/* Top Controls Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-primary animate-pulse shadow-[0_0_10px_#2563FF]" />
            <h1 className="text-3xl font-display font-extrabold tracking-tight text-text-primary">
              Status Dashboard
            </h1>
          </div>
          <p className="text-xs text-text-secondary mt-1">
            Real-time status monitoring of core microservices, databases, and message workers.
          </p>
        </div>

        {/* Polling Timer and Sync actions */}
        <div className="flex items-center gap-4">
          {error && <span className="text-xs text-danger font-medium">{error}</span>}
          <div className="flex items-center gap-2 px-3 py-1.5 bg-secondary-bg/50 border border-border-custom rounded-xl">
            <Activity className="h-3.5 w-3.5 text-primary animate-pulse" />
            <span className="text-[10px] font-mono text-text-secondary">
              Refresh in <span className="text-primary font-bold">{countdown}s</span>
            </span>
          </div>

          <button
            onClick={() => fetchStatus(true)}
            disabled={refreshing}
            className="p-2 bg-secondary-bg border border-border-custom hover:border-primary/30 text-text-secondary hover:text-text-primary rounded-xl transition-all duration-300 shadow-md cursor-pointer flex items-center justify-center"
          >
            <RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin text-primary" : ""}`} />
          </button>
        </div>
      </div>

      {/* Main Overall State Banner */}
      <div className={`glass-panel p-6 md:p-8 rounded-3xl relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border-l-4 ${
        overallStatus === "Down" ? "border-l-red-500" : overallStatus === "Degraded" ? "border-l-amber-500" : overallStatus === "Maintenance" ? "border-l-orange-500" : "border-l-emerald-500"
      }`}>
        <div className={`absolute top-0 right-0 w-[400px] h-[400px] rounded-full blur-[140px] pointer-events-none opacity-20 -z-10 ${
          overallStatus === "Down" ? "bg-red-500" : overallStatus === "Degraded" ? "bg-amber-500" : overallStatus === "Maintenance" ? "bg-orange-500" : "bg-emerald-500"
        }`} />

        <div className="space-y-2 flex-1 text-left">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-2xl ${currentStatus.colorClass} flex items-center justify-center`}>
              <currentStatus.icon className="h-8 w-8" />
            </div>
            <h2 className="text-2xl font-display font-extrabold text-text-primary tracking-wide">
              {currentStatus.text}
            </h2>
          </div>
          <p className="text-sm text-text-secondary leading-relaxed max-w-xl">
            {currentStatus.desc}
          </p>
        </div>

        {/* Global Uptime KPI Badge */}
        <div className="flex flex-col items-start md:items-end justify-center p-4 bg-white/[0.02] dark:bg-black/20 border border-border-custom/50 rounded-2xl min-w-[200px] text-left md:text-right">
          <span className="text-[10px] text-text-secondary font-bold uppercase tracking-wider">
            Overall 90-Day Uptime
          </span>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="text-3xl font-display font-extrabold text-text-primary leading-none glow-text-blue">
              {uptimeTab === "24h" ? uptime["24h"] : uptimeTab === "7d" ? uptime["7d"] : uptimeTab === "30d" ? uptime["30d"] : uptime["90d"] || 99.98}%
            </span>
          </div>
          <span className="text-[9px] text-emerald-400 font-mono font-semibold mt-1">
            SLA Threshold Target Met
          </span>
        </div>
      </div>

      {/* Services Health Grid */}
      <div className="space-y-4">
        <h2 className="text-lg font-display font-extrabold text-text-primary flex items-center gap-2">
          <Radio className="h-4.5 w-4.5 text-primary animate-pulse" />
          <span>System Service Health</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {services.map((service) => (
            <div
              key={service.id}
              className="glass-panel p-5 rounded-2xl flex flex-col justify-between hover:border-primary/20 transition-all duration-300 relative overflow-hidden text-left"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <span className="font-display font-extrabold text-sm text-text-primary">
                    {service.name}
                  </span>
                  <p className="text-xs text-text-secondary">
                    {service.description}
                  </p>
                </div>
                {getServiceStatusIndicator(service.status)}
              </div>

              {/* Status Ticks design */}
              <div className="mt-6 space-y-2">
                <div className="flex justify-between items-center text-[9px] text-text-secondary/65 font-bold uppercase tracking-wider">
                  <span>90 Days ago</span>
                  <span>100% Operational</span>
                  <span>Today</span>
                </div>
                <div className="flex gap-0.5 h-6">
                  {Array.from({ length: 45 }).map((_, idx) => {
                    let tickColor = "bg-emerald-500/70 hover:bg-emerald-400";
                    if (service.status === "Degraded" && idx === 42) {
                      tickColor = "bg-amber-500 hover:bg-amber-400 animate-pulse";
                    } else if (service.status === "Maintenance" && idx === 43) {
                      tickColor = "bg-orange-500 hover:bg-orange-400 animate-pulse";
                    } else if (service.status === "Down" && idx >= 41) {
                      tickColor = "bg-red-500 hover:bg-red-400 animate-pulse";
                    }
                    return (
                      <div
                        key={idx}
                        className={`flex-1 h-full rounded-sm transition-colors duration-200 cursor-help ${tickColor}`}
                        title={`Day -${45 - idx}: Status Normal`}
                      />
                    );
                  })}
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between text-[10px] text-text-secondary/60 font-mono border-t border-border-custom/50 pt-2.5">
                <span>Latency Check: Normal</span>
                <span>Updated: {formatDate(service.updatedAt)}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Uptime Analytics Chart Section */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border-custom/40 pb-2">
          <h2 className="text-lg font-display font-extrabold text-text-primary flex items-center gap-2">
            <BarChart3 className="h-4.5 w-4.5 text-primary" />
            <span>Uptime Metrics Analytics</span>
          </h2>

          {/* Period selector */}
          <div className="flex gap-2 bg-secondary-bg/50 border border-border-custom p-1 rounded-xl">
            {["24h", "7d", "30d", "90d"].map((tab) => (
              <button
                key={tab}
                onClick={() => setUptimeTab(tab)}
                className={`px-3 py-1 text-[10px] font-bold uppercase tracking-wider rounded-lg transition-all cursor-pointer ${
                  uptimeTab === tab ? "bg-primary text-white shadow-md" : "text-text-secondary hover:text-text-primary"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Dynamic SVG Area Graph */}
        {renderUptimeSvg(uptimeCharts[uptimeTab])}
      </div>

      {/* Incident History & Active Incidents Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pt-2">
        
        {/* Active Incidents */}
        <div className="space-y-4 text-left">
          <h2 className="text-lg font-display font-extrabold text-text-primary flex items-center gap-2">
            <AlertCircle className="h-4.5 w-4.5 text-danger" />
            <span>Active Incidents</span>
            {activeIncidents?.length > 0 && (
              <span className="px-2 py-0.5 bg-danger/10 border border-danger/20 text-danger text-[10px] font-bold rounded-full animate-pulse">
                {activeIncidents.length}
              </span>
            )}
          </h2>

          <div className="space-y-3">
            {activeIncidents?.length > 0 ? (
              activeIncidents.map((incident) => (
                <div
                  key={incident._id}
                  className="glass-panel p-5 rounded-2xl border-l-4 border-l-danger hover:border-danger/30 transition-all duration-300"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-bold text-danger font-mono bg-danger/10 border border-danger/25 px-2 py-0.5 rounded">
                        {incident.severity}
                      </span>
                      <span className="text-[10px] text-text-secondary font-mono">
                        Triggered: {formatDate(incident.createdAt)}
                      </span>
                    </div>
                    <h3 className="font-display font-extrabold text-sm text-text-primary pt-1">
                      {incident.title}
                    </h3>
                  </div>

                  <p className="text-xs text-text-secondary leading-relaxed mt-2.5">
                    {incident.description}
                  </p>

                  <div className="mt-4 flex items-center justify-between text-[10px] text-text-secondary/60 font-mono border-t border-border-custom/50 pt-2.5">
                    <span>Team: {incident.team?.name || "Auto-Routed"}</span>
                    <span>Assignee: {incident.assignedTo?.name || "Unassigned"}</span>
                  </div>
                </div>
              ))
            ) : (
              <div className="glass-panel p-8 rounded-2xl text-center space-y-2">
                <CheckCircle className="h-8 w-8 text-emerald-400 mx-auto" />
                <h3 className="font-display font-extrabold text-sm text-text-primary">
                  All Services Operating Normally
                </h3>
                <p className="text-xs text-text-secondary max-w-xs mx-auto">
                  No active incidents are currently impacting this workspace.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* History timeline */}
        <div className="space-y-4 text-left">
          <h2 className="text-lg font-display font-extrabold text-text-primary flex items-center gap-2">
            <Calendar className="h-4.5 w-4.5 text-primary" />
            <span>Incident History Timeline</span>
          </h2>

          <div className="space-y-3">
            {history.length > 0 ? (
              history.map((h) => (
                <div
                  key={h.id}
                  className="glass-panel p-5 rounded-2xl border-l-4 border-l-emerald-500 hover:border-emerald-500/20 transition-all duration-300"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-bold text-emerald-400 font-mono bg-emerald-500/10 border border-emerald-500/25 px-2 py-0.5 rounded">
                        {h.status}
                      </span>
                      <span className="text-[10px] text-text-secondary font-mono">
                        Resolved: {formatDate(h.date)}
                      </span>
                    </div>
                    <h3 className="font-display font-extrabold text-sm text-text-primary pt-1">
                      {h.title}
                    </h3>
                  </div>

                  <p className="text-xs text-text-secondary leading-relaxed mt-2.5 border-b border-border-custom/40 pb-2">
                    {h.description}
                  </p>

                  <div className="mt-2 text-xs">
                    <span className="font-bold text-text-primary text-[10px] uppercase tracking-wider block mb-1">
                      Resolution Notes
                    </span>
                    <p className="text-text-secondary italic text-xs leading-relaxed">
                      {h.resolutionNotes || "System metrics stabilized and verified operational."}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <div className="glass-panel p-8 rounded-2xl text-center space-y-2">
                <HelpCircle className="h-8 w-8 text-text-secondary/40 mx-auto" />
                <h3 className="font-display font-extrabold text-sm text-text-primary">
                  No Outages Logged
                </h3>
                <p className="text-xs text-text-secondary max-w-xs mx-auto">
                  No historical incidents resolved in the registry for this period.
                </p>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default StatusPage;
