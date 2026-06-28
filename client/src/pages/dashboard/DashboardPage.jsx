import React, { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { motion } from "framer-motion";
import api from "../../services/api";
import { initiateSocketConnection } from "../../sockets";

import HeroSection from "../../components/dashboard/HeroSection";
import CategoryCard from "../../components/ui/CategoryCard";
import MetricsSection from "../../components/dashboard/MetricsSection";
import RecentIncidents from "../../components/dashboard/RecentIncidents";
import SystemHealth from "../../components/dashboard/SystemHealth";

import { Shield, Workflow, BarChart3 } from "lucide-react";

// Star particles effect
const StarParticles = () => {
  const stars = Array.from({ length: 40 }).map((_, i) => ({
    id: i,
    top: `${Math.random() * 100}%`,
    left: `${Math.random() * 100}%`,
    size: Math.random() * 2 + 1,
    delay: Math.random() * 5,
    duration: Math.random() * 4 + 3
  }));

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none select-none z-0">
      {stars.map((star) => (
        <motion.div
          key={star.id}
          className="absolute rounded-full bg-white/40"
          style={{
            top: star.top,
            left: star.left,
            width: star.size,
            height: star.size
          }}
          animate={{
            opacity: [0.1, 0.8, 0.1],
            scale: [0.8, 1.2, 0.8]
          }}
          transition={{
            duration: star.duration,
            repeat: Infinity,
            delay: star.delay,
            ease: "easeInOut"
          }}
        />
      ))}
    </div>
  );
};

const DashboardPage = () => {
  const user = useSelector((state) => state.auth.user);
  
  const [loading, setLoading] = useState(true);
  const [incidents, setIncidents] = useState([]);
  const [stats, setStats] = useState(null);

  const fetchDashboardData = async () => {
    try {
      // 1. Fetch recent incidents
      const incidentsRes = await api.get("/incidents?limit=5");
      if (incidentsRes.data?.success) {
        setIncidents(incidentsRes.data.data.incidents || []);
      }

      // 2. Fetch metrics depending on role
      let activeIncidents = 0;
      let criticalAlerts = 0;
      let mttr = "0m";

      if (user?.role === "Admin" || user?.role === "Manager") {
        try {
          const analyticsRes = await api.get("/analytics/dashboard");
          if (analyticsRes.data?.success) {
            const analytics = analyticsRes.data.data;
            activeIncidents = analytics.openIncidents ?? 0;
            criticalAlerts = analytics.criticalIncidents ?? 0;
            if (analytics.mttr) {
              mttr = `${Math.round(analytics.mttr / 60)}m`;
            } else {
              mttr = "0m";
            }
          }
        } catch (err) {
          console.warn("Analytics dashboard API failed, trying basic incidents stats:", err.message);
          try {
            const statsRes = await api.get("/incidents/stats");
            if (statsRes.data?.success) {
              const basicStats = statsRes.data.data;
              activeIncidents = basicStats.openIncidents ?? 0;
              criticalAlerts = basicStats.criticalIncidents ?? 0;
            }
          } catch (e) {
            console.error("Basic incidents stats failed as well:", e.message);
          }
        }
      } else {
        try {
          const statsRes = await api.get("/incidents/stats");
          if (statsRes.data?.success) {
            const basicStats = statsRes.data.data;
            activeIncidents = basicStats.openIncidents ?? 0;
            criticalAlerts = basicStats.criticalIncidents ?? 0;
          }
        } catch (e) {
          console.error("Basic incidents stats failed:", e.message);
        }
      }

      // 3. Fetch real uptime from status API
      let uptimeVal = "99.98%";
      try {
        const baseURL = api.defaults.baseURL || "http://localhost:5000/api/v1";
        const statusUrl = baseURL.replace("/api/v1", "/api/status");
        const statusRes = await fetch(statusUrl);
        if (statusRes.ok) {
          const statusJson = await statusRes.json();
          if (statusJson && statusJson.uptime) {
            uptimeVal = `${statusJson.uptime}%`;
          }
        }
      } catch (err) {
        console.warn("Uptime health API failed:", err.message);
      }

      setStats({
        activeIncidents,
        criticalAlerts,
        uptime: uptimeVal,
        mttr
      });

    } catch (err) {
      console.error("Error loading dashboard data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();

    // Hook up real-time socket reload
    const token = localStorage.getItem("token");
    let socket = null;
    if (token) {
      socket = initiateSocketConnection(token);
      socket.connect();

      socket.on("dashboard:update", (data) => {
        console.log("[LandingDashboard] Live reload triggered via Socket.IO:", data.event);
        fetchDashboardData();
      });
    }

    return () => {
      if (socket) {
        socket.off("dashboard:update");
      }
    };
  }, [user]);

  const sectionVariants = {
    hidden: { opacity: 0, y: 15 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6, ease: "easeOut" }
    }
  };

  return (
    <div className="relative w-full h-full space-y-12 select-none pb-12">
      {/* Star Particles background */}
      <StarParticles />

      {/* Ambient Lighting Glows */}
      <div className="absolute top-[-10%] left-[5%] w-[80%] h-[400px] bg-primary/5 rounded-full blur-[130px] pointer-events-none -z-10" />
      <div className="absolute bottom-[10%] right-[10%] w-[500px] h-[500px] bg-primary/5 rounded-full blur-[140px] pointer-events-none -z-10" />

      {/* 1. Hero Section */}
      <motion.div variants={sectionVariants} initial="hidden" animate="visible">
        <HeroSection />
      </motion.div>

      {/* 2. Explore Categories Section */}
      <motion.div
        variants={sectionVariants}
        initial="hidden"
        animate="visible"
        className="space-y-6"
      >
        <div className="flex flex-col gap-1">
          <h2 className="text-xl font-display font-extrabold tracking-tight text-text-primary">
            Explore by category
          </h2>
          <p className="text-text-secondary text-xs">
            Quick access to core operations tools
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <CategoryCard
            icon={Shield}
            title="Incidents"
            description="Track, manage, and resolve incidents faster."
            to="/incidents"
            linkText="View Incidents →"
            accent="blue"
          />
          <CategoryCard
            icon={Workflow}
            title="Runbooks"
            description="Standardize response with powerful runbooks."
            to="/runbooks"
            linkText="Explore Runbooks →"
            accent="purple"
          />
          <CategoryCard
            icon={BarChart3}
            title="Dashboards"
            description="Real-time insights and system health overview."
            to="/dashboards"
            linkText="View Dashboards →"
            accent="green"
          />
        </div>
      </motion.div>

      {/* 3. KPI Metrics Section */}
      <motion.div variants={sectionVariants} initial="hidden" animate="visible">
        <div className="flex flex-col gap-1 mb-6">
          <h2 className="text-xl font-display font-extrabold tracking-tight text-text-primary">
            Performance telemetry
          </h2>
          <p className="text-text-secondary text-xs">
            Key recovery efficiency and compliance metrics
          </p>
        </div>
        <MetricsSection data={stats} />
      </motion.div>

      {/* 4. Recent Incidents & System Health panels */}
      <motion.div
        variants={sectionVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 lg:grid-cols-2 gap-6 z-10 relative"
      >
        <RecentIncidents incidents={incidents} />
        <SystemHealth />
      </motion.div>
    </div>
  );
};

export default DashboardPage;
