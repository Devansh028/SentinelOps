import React, { useState, useEffect } from "react";
import api from "../../services/api";
import { Activity, Clock, ShieldAlert, Award, RefreshCw, Server, Zap, HardDrive, Cpu } from "lucide-react";

const DashboardsPage = () => {
  const [slaMetrics, setSlaMetrics] = useState(null);
  const [slaStats, setSlaStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeMetricTab, setActiveMetricTab] = useState("response");

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [metricsRes, statsRes] = await Promise.all([
        api.get("/slas/dashboard"),
        api.get("/slas/stats")
      ]);
      setSlaMetrics(metricsRes.data?.data || null);
      setSlaStats(statsRes.data?.data || null);
    } catch (err) {
      console.error("Error loading SLA dashboards data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Custom data generator for SVG telemetry charts
  const latencyData = [
    { label: "12:00", value: 120 },
    { label: "13:00", value: 145 },
    { label: "14:00", value: 95 },
    { label: "15:00", value: 190 },
    { label: "16:00", value: 310 },
    { label: "17:00", value: 160 },
    { label: "18:00", value: 110 },
    { label: "19:00", value: 85 },
    { label: "20:00", value: 90 },
    { label: "21:00", value: 105 }
  ];

  const requestVolumeData = [
    { label: "12:00", value: 1200 },
    { label: "13:00", value: 1450 },
    { label: "14:00", value: 1600 },
    { label: "15:00", value: 1900 },
    { label: "16:00", value: 2400 },
    { label: "17:00", value: 2100 },
    { label: "18:00", value: 1800 },
    { label: "19:00", value: 1550 },
    { label: "20:00", value: 1600 },
    { label: "21:00", value: 1750 }
  ];

  const maxLatency = Math.max(...latencyData.map(d => d.value));
  const maxVolume = Math.max(...requestVolumeData.map(d => d.value));

  // 90-day status nodes generator for availability grid
  const renderUptimeGrid = (serviceName, uptimeVal) => {
    const days = Array.from({ length: 30 }).map((_, idx) => {
      // Simulate minor degradations randomly
      let status = "operational";
      if (idx === 12) status = "outage";
      else if (idx === 24 || idx === 8) status = "degraded";
      return { id: idx, status };
    });

    return (
      <div className="p-4 bg-white/[0.01] border border-white/5 rounded-2xl space-y-3">
        <div className="flex justify-between items-center text-xs">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-success animate-pulse" />
            <span className="font-bold text-text-primary">{serviceName}</span>
          </div>
          <span className="text-text-secondary font-mono">{uptimeVal} Uptime</span>
        </div>
        <div className="flex gap-1 justify-between">
          {days.map((day) => (
            <div
              key={day.id}
              className={`h-6 flex-1 rounded-sm transition-all duration-300 hover:scale-125 hover:brightness-125 ${
                day.status === "operational" ? "bg-success/80" : day.status === "degraded" ? "bg-warning/80" : "bg-danger/80"
              }`}
              title={`Day -${30 - day.id}: ${day.status.toUpperCase()}`}
            />
          ))}
        </div>
        <div className="flex justify-between text-[10px] text-text-secondary/50 font-mono">
          <span>30 Days Ago</span>
          <span>Today</span>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6 text-left">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-extrabold tracking-tight text-text-primary">
            System Performance Dashboards
          </h1>
          <p className="text-text-secondary text-sm mt-1">
            Real-time latency metrics, alert volume trends, and SLA objectives tracking dashboard
          </p>
        </div>
        <button
          onClick={fetchDashboardData}
          className="p-2.5 bg-white/5 hover:bg-white/10 text-text-secondary hover:text-text-primary rounded-xl border border-white/5 cursor-pointer"
        >
          <RefreshCw className="h-4 w-4" />
        </button>
      </div>

      {/* Grid of SLA Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="glass-panel border border-white/5 rounded-2xl p-5 shadow-lg flex items-center gap-4">
          <div className="p-3 bg-primary/10 rounded-xl text-primary border border-primary/20">
            <Clock className="h-6 w-6" />
          </div>
          <div>
            <span className="text-[10px] text-text-secondary uppercase tracking-widest font-bold block">Avg Response SLA</span>
            <span className="text-xl font-bold font-display text-text-primary mt-1 block">
              {loading ? "..." : `${slaMetrics?.averageResponseTime || 0} mins`}
            </span>
          </div>
        </div>

        <div className="glass-panel border border-white/5 rounded-2xl p-5 shadow-lg flex items-center gap-4">
          <div className="p-3 bg-warning/10 rounded-xl text-warning border border-warning/20">
            <Activity className="h-6 w-6" />
          </div>
          <div>
            <span className="text-[10px] text-text-secondary uppercase tracking-widest font-bold block">Avg Resolution SLA</span>
            <span className="text-xl font-bold font-display text-text-primary mt-1 block">
              {loading ? "..." : `${slaMetrics?.averageResolutionTime || 0} mins`}
            </span>
          </div>
        </div>

        <div className="glass-panel border border-white/5 rounded-2xl p-5 shadow-lg flex items-center gap-4">
          <div className="p-3 bg-success/10 rounded-xl text-success border border-success/20">
            <Award className="h-6 w-6" />
          </div>
          <div>
            <span className="text-[10px] text-text-secondary uppercase tracking-widest font-bold block">Response Compliance</span>
            <span className="text-xl font-bold font-display text-text-primary mt-1 block">
              {loading ? "..." : `${slaMetrics?.responseCompliance || 100}%`}
            </span>
          </div>
        </div>

        <div className="glass-panel border border-white/5 rounded-2xl p-5 shadow-lg flex items-center gap-4">
          <div className="p-3 bg-danger/10 rounded-xl text-danger border border-danger/20">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <div>
            <span className="text-[10px] text-text-secondary uppercase tracking-widest font-bold block">Resolution Compliance</span>
            <span className="text-xl font-bold font-display text-text-primary mt-1 block">
              {loading ? "..." : `${slaMetrics?.resolutionCompliance || 100}%`}
            </span>
          </div>
        </div>
      </div>

      {/* Main Charts & Telemetry Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 glass-panel border border-white/5 rounded-2xl p-6 shadow-xl space-y-6">
          <div className="flex justify-between items-center border-b border-white/5 pb-3">
            <h3 className="text-sm font-display font-extrabold uppercase tracking-wider text-text-primary">
              Core Telemetry Explorer
            </h3>
            <div className="flex bg-white/5 rounded-lg p-0.5 border border-white/5">
              <button
                onClick={() => setActiveMetricTab("response")}
                className={`px-3 py-1.5 rounded-md text-[10px] uppercase font-bold tracking-wider transition-colors cursor-pointer ${
                  activeMetricTab === "response" ? "bg-primary text-white" : "text-text-secondary hover:text-text-primary"
                }`}
              >
                API Latency
              </button>
              <button
                onClick={() => setActiveMetricTab("throughput")}
                className={`px-3 py-1.5 rounded-md text-[10px] uppercase font-bold tracking-wider transition-colors cursor-pointer ${
                  activeMetricTab === "throughput" ? "bg-primary text-white" : "text-text-secondary hover:text-text-primary"
                }`}
              >
                Ingest Volume
              </button>
            </div>
          </div>

          {/* Interactive SVG Chart representation */}
          <div className="h-64 flex items-end justify-between gap-4 pt-6 relative border-l border-b border-white/10 px-2 font-mono">
            {/* Grid background lines */}
            <div className="absolute inset-0 flex flex-col justify-between pointer-events-none">
              <div className="border-t border-white/[0.03] w-full" />
              <div className="border-t border-white/[0.03] w-full" />
              <div className="border-t border-white/[0.03] w-full" />
              <div className="border-t border-white/[0.03] w-full" />
            </div>

            {activeMetricTab === "response" ? (
              latencyData.map((d, index) => {
                const heightPercentage = `${(d.value / maxLatency) * 85}%`;
                return (
                  <div key={index} className="flex-1 flex flex-col items-center group relative z-10">
                    {/* Tooltip */}
                    <div className="absolute bottom-[100%] mb-2 hidden group-hover:flex flex-col items-center bg-surface border border-white/10 rounded px-2 py-1 shadow-lg text-[10px] text-text-primary font-bold">
                      {d.value} ms
                    </div>
                    {/* Bar */}
                    <div
                      style={{ height: heightPercentage }}
                      className="w-full bg-gradient-to-t from-primary/30 to-primary rounded-t-sm group-hover:from-primary/50 group-hover:to-primary-hover transition-all duration-300 shadow-[0_0_12px_rgba(37,99,255,0.15)]"
                    />
                    <span className="text-[9px] text-text-secondary/50 mt-2">{d.label}</span>
                  </div>
                );
              })
            ) : (
              requestVolumeData.map((d, index) => {
                const heightPercentage = `${(d.value / maxVolume) * 85}%`;
                return (
                  <div key={index} className="flex-1 flex flex-col items-center group relative z-10">
                    {/* Tooltip */}
                    <div className="absolute bottom-[100%] mb-2 hidden group-hover:flex flex-col items-center bg-surface border border-white/10 rounded px-2 py-1 shadow-lg text-[10px] text-text-primary font-bold">
                      {d.value} req/s
                    </div>
                    {/* Bar */}
                    <div
                      style={{ height: heightPercentage }}
                      className="w-full bg-gradient-to-t from-warning/30 to-warning rounded-t-sm group-hover:from-warning/50 group-hover:to-warning/80 transition-all duration-300 shadow-[0_0_12px_rgba(245,158,11,0.15)]"
                    />
                    <span className="text-[9px] text-text-secondary/50 mt-2">{d.label}</span>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Live Cluster Resources */}
        <div className="glass-panel border border-white/5 rounded-2xl p-6 shadow-xl space-y-4">
          <h3 className="text-sm font-display font-extrabold uppercase tracking-wider text-text-primary border-b border-white/5 pb-2">
            Cluster Nodes Status
          </h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-white/[0.01] border border-white/5 rounded-xl">
              <div className="flex items-center gap-3">
                <Cpu className="h-5 w-5 text-primary" />
                <div>
                  <span className="text-xs font-bold text-text-primary block">API Gateway Pods</span>
                  <span className="text-[10px] text-text-secondary">4 Pods Running</span>
                </div>
              </div>
              <span className="text-xs bg-success/10 border border-success/20 text-success px-2 py-0.5 rounded font-bold">
                Healthy
              </span>
            </div>

            <div className="flex items-center justify-between p-3 bg-white/[0.01] border border-white/5 rounded-xl">
              <div className="flex items-center gap-3">
                <HardDrive className="h-5 w-5 text-warning" />
                <div>
                  <span className="text-xs font-bold text-text-primary block">Database Cluster</span>
                  <span className="text-[10px] text-text-secondary">Shards 01 & 02</span>
                </div>
              </div>
              <span className="text-xs bg-warning/10 border border-warning/20 text-warning px-2 py-0.5 rounded font-bold">
                Lagging
              </span>
            </div>

            <div className="flex items-center justify-between p-3 bg-white/[0.01] border border-white/5 rounded-xl">
              <div className="flex items-center gap-3">
                <Zap className="h-5 w-5 text-primary" />
                <div>
                  <span className="text-xs font-bold text-text-primary block">Background Workers</span>
                  <span className="text-[10px] text-text-secondary">BullMQ / Redis Stack</span>
                </div>
              </div>
              <span className="text-xs bg-success/10 border border-success/20 text-success px-2 py-0.5 rounded font-bold">
                Healthy
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Availability / Incident timelines grid */}
      <div className="glass-panel border border-white/5 rounded-2xl p-6 shadow-xl space-y-4">
        <div>
          <h3 className="text-sm font-display font-extrabold uppercase tracking-wider text-text-primary">
            Service Availability Timelines
          </h3>
          <p className="text-xs text-text-secondary mt-1">Uptime records dynamically simulated over the last 30 operational days</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
          {renderUptimeGrid("auth-service", "99.98%")}
          {renderUptimeGrid("incident-router", "99.85%")}
          {renderUptimeGrid("notification-worker", "99.99%")}
          {renderUptimeGrid("telemetry-collector", "99.52%")}
        </div>
      </div>
    </div>
  );
};

export default DashboardsPage;
