import React, { useState, useEffect } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { motion, AnimatePresence } from "framer-motion";
import { Shield, AlertTriangle, AlertCircle, Clock, CheckCircle } from "lucide-react";
import { setBootloaderComplete } from "../../redux/slices/authSlice";

// Fullscreen Loading Bootloader for Login/Register redirection transition
const CommandCenterBootloader = () => {
  const [statusIndex, setStatusIndex] = useState(0);
  const statuses = [
    "Establishing secure session...",
    "Loading user profile...",
    "Retrieving active SRE dashboards...",
    "Synchronizing metrics stream...",
    "Command center ready."
  ];

  useEffect(() => {
    const statusInterval = setInterval(() => {
      setStatusIndex((prev) => (prev < statuses.length - 1 ? prev + 1 : prev));
    }, 450);
    return () => clearInterval(statusInterval);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-[#020617] flex flex-col items-center justify-center z-50 overflow-hidden select-none"
    >
      {/* Immersive Dark Grid & Ambient Glow background */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.015)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.015)_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none" />
      <div className="absolute w-[600px] h-[600px] bg-primary/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="flex flex-col items-center max-w-sm text-center px-6 relative z-10">
        {/* Pulsing Shield Logo */}
        <div className="relative w-20 h-20 flex items-center justify-center mb-8">
          <motion.div
            animate={{ scale: [1, 1.25, 1], opacity: [0.4, 0.8, 0.4] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            className="absolute inset-0 bg-primary/25 rounded-2xl blur-md"
          />
          <div className="w-20 h-20 bg-primary/10 border-2 border-primary/30 rounded-2xl flex items-center justify-center text-primary shadow-[0_0_35px_rgba(37,99,255,0.3)]">
            <Shield className="h-10 w-10 text-primary" />
          </div>
        </div>

        {/* Brand Text */}
        <h2 className="text-2xl font-display font-extrabold text-text-primary tracking-wide mb-1 glow-text-blue">
          SentinelOps
        </h2>
        <span className="text-[10px] text-text-secondary/50 font-bold uppercase tracking-wider mb-6">
          Preparing your command center
        </span>

        {/* Premium Spinner and Progress Bar */}
        <div className="w-64 h-[3px] bg-white/[0.04] border border-white/[0.08] rounded-full overflow-hidden mb-4 relative">
          <motion.div
            initial={{ width: "0%" }}
            animate={{ width: "100%" }}
            transition={{ duration: 1.9, ease: "easeInOut" }}
            className="h-full bg-gradient-to-r from-primary via-blue-400 to-primary shadow-[0_0_8px_rgba(59,130,246,0.6)]"
          />
        </div>

        {/* Rotating/Changing status logs */}
        <div className="h-6 flex items-center justify-center">
          <motion.p
            key={statusIndex}
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            transition={{ duration: 0.2 }}
            className="text-[11px] font-mono text-text-secondary/70 tracking-wide"
          >
            {statuses[statusIndex]}
          </motion.p>
        </div>
      </div>
    </motion.div>
  );
};

// Shared Twinkling & Floating Particles effect
const TwinkleAndFloatingParticles = () => {
  const stars = Array.from({ length: 30 }).map((_, i) => ({
    id: `star-${i}`,
    top: `${Math.random() * 100}%`,
    left: `${Math.random() * 100}%`,
    size: Math.random() * 1.5 + 1,
    delay: Math.random() * 5,
    duration: Math.random() * 4 + 3
  }));

  const lightParticles = Array.from({ length: 15 }).map((_, i) => ({
    id: `light-${i}`,
    top: `${Math.random() * 100}%`,
    left: `${Math.random() * 100}%`,
    size: Math.random() * 6 + 4,
    delay: Math.random() * 5,
    duration: Math.random() * 10 + 10,
    xOffset: Math.random() * 100 - 50,
    yOffset: Math.random() * 100 - 50
  }));

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none select-none z-0">
      {/* Stars */}
      {stars.map((star) => (
        <motion.div
          key={star.id}
          className="absolute rounded-full bg-white/30"
          style={{
            top: star.top,
            left: star.left,
            width: star.size,
            height: star.size
          }}
          animate={{
            opacity: [0.1, 0.7, 0.1],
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

      {/* Floating Light Particles */}
      {lightParticles.map((particle) => (
        <motion.div
          key={particle.id}
          className="absolute rounded-full bg-blue-500/10 blur-[4px]"
          style={{
            top: particle.top,
            left: particle.left,
            width: particle.size,
            height: particle.size
          }}
          animate={{
            opacity: [0.2, 0.6, 0.2],
            x: [0, particle.xOffset, 0],
            y: [0, particle.yOffset, 0]
          }}
          transition={{
            duration: particle.duration,
            repeat: Infinity,
            delay: particle.delay,
            ease: "easeInOut"
          }}
        />
      ))}
    </div>
  );
};

const PublicLayout = () => {
  const dispatch = useDispatch();
  const { isAuthenticated, showBootloader } = useSelector((state) => state.auth);

  useEffect(() => {
    if (showBootloader) {
      const timer = setTimeout(() => {
        dispatch(setBootloaderComplete());
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [showBootloader, dispatch]);

  if (isAuthenticated && !showBootloader) {
    return <Navigate to="/dashboard" replace />;
  }

  const floatingMetrics = [
    {
      label: "System Status",
      value: "System Healthy",
      subtext: "99.9% Uptime",
      icon: CheckCircle,
      accentClass: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20 shadow-[0_0_12px_rgba(16,185,129,0.15)]",
      yOffset: -12,
      delay: 0
    },
    {
      label: "Active Incidents",
      value: "24",
      subtext: "+12% from yesterday",
      icon: AlertTriangle,
      accentClass: "text-blue-400 bg-blue-500/10 border-blue-500/20 shadow-[0_0_12px_rgba(59,130,246,0.15)]",
      yOffset: -8,
      delay: 0.5
    },
    {
      label: "Critical Alerts",
      value: "4",
      subtext: "Immediate action required",
      icon: AlertCircle,
      accentClass: "text-red-400 bg-red-500/10 border-red-500/20 shadow-[0_0_12px_rgba(239,68,68,0.15)]",
      yOffset: -6,
      delay: 1
    },
    {
      label: "MTTR",
      value: "28m",
      subtext: "-18% this month",
      icon: Clock,
      accentClass: "text-purple-400 bg-purple-500/10 border-purple-500/20 shadow-[0_0_12px_rgba(168,85,247,0.15)]",
      yOffset: -10,
      delay: 1.5
    }
  ];

  return (
    <div className="min-h-screen bg-[#020617] text-text-primary flex flex-col sm:flex-row relative grid-bg overflow-hidden font-sans select-none">
      {/* CommandCenterBootloader Overlay */}
      <AnimatePresence>
        {showBootloader && <CommandCenterBootloader />}
      </AnimatePresence>

      {/* Background Star & Floating Light Particles */}
      <TwinkleAndFloatingParticles />

      {/* Ambient Lighting Glows */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/5 rounded-full blur-[140px] pointer-events-none z-0" />

      {/* Left Panel - Brand Showcase (55% on Desktop, 60% on Tablet) */}
      <div className="hidden sm:flex sm:w-[60%] md:w-[55%] flex-col justify-between p-12 lg:p-16 border-r border-white/[0.08] relative bg-gradient-to-br from-[#020617] via-[#040c21] to-[#020617] overflow-hidden z-10">
        
        {/* Glowing Massive Arc behind left showcase */}
        <div className="absolute left-[-30%] bottom-[-10%] w-[160%] h-[400px] bg-gradient-to-t from-primary/15 via-primary/5 to-transparent rounded-full blur-[100px] pointer-events-none -z-10" />
        <div className="absolute inset-x-0 bottom-[15%] h-[2px] bg-gradient-to-r from-transparent via-primary/30 to-transparent pointer-events-none" />

        {/* Logo and taglines */}
        <div>
          <div className="flex items-center gap-3">
            <div className="relative w-10 h-10 flex items-center justify-center flex-shrink-0">
              {/* Pulse glow background */}
              <motion.div
                animate={{ scale: [1, 1.15, 1], opacity: [0.3, 0.6, 0.3] }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                className="absolute inset-0 bg-primary/20 rounded-xl blur-sm"
              />
              <div className="w-10 h-10 bg-primary/15 border border-primary/20 rounded-xl flex items-center justify-center text-primary font-bold shadow-[0_0_15px_rgba(37,99,255,0.15)] relative z-10">
                <Shield className="h-5 w-5 text-primary" />
              </div>
            </div>
            <div className="flex flex-col">
              <span className="font-display font-extrabold text-xl tracking-wide glow-text-blue text-text-primary leading-none">
                SentinelOps
              </span>
              <span className="text-[9px] text-text-secondary/50 font-bold uppercase tracking-wider mt-1.5 leading-none">
                Trusted by Modern SRE Teams
              </span>
            </div>
          </div>

          <div className="mt-8 space-y-2 text-[10px] font-bold text-text-secondary/60 tracking-widest uppercase">
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-primary" />
              <span>Incident Response</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-purple-500" />
              <span>Reliability Engineering</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <span>Operational Excellence</span>
            </div>
          </div>
        </div>

        {/* Hero Slogan */}
        <div className="my-auto py-8">
          <h1 className="text-3xl lg:text-4xl xl:text-5xl font-display font-extrabold tracking-tight text-text-primary leading-[1.15] mb-6">
            Monitor.<br />
            Detect.<br />
            Respond.<br />
            <span className="text-primary glow-text-blue">All in one platform.</span>
          </h1>

          <div className="flex gap-3 mt-8">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-full text-[10px] font-bold tracking-wider uppercase">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_#10B981]" />
              System Healthy
            </div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-500/10 border border-blue-500/20 text-blue-400 rounded-full text-[10px] font-bold tracking-wider uppercase">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse shadow-[0_0_8px_#3B82F6]" />
              99.9% Uptime
            </div>
          </div>
        </div>

        {/* Visuals - Floating Metrics Grid */}
        <div className="grid grid-cols-2 gap-4 max-w-sm lg:max-w-md mt-auto select-none pointer-events-none z-10 relative">
          {floatingMetrics.map((item, index) => (
            <motion.div
              key={index}
              animate={{ y: [0, item.yOffset, 0] }}
              transition={{ duration: 4, repeat: Infinity, delay: item.delay, ease: "easeInOut" }}
              className="p-4 bg-[#0b1220]/75 backdrop-blur-[24px] rounded-[18px] border border-white/[0.08] shadow-lg flex flex-col justify-between h-[100px]"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-text-secondary font-bold uppercase tracking-wider">{item.label}</span>
                <div className={`p-1.5 rounded-md flex-shrink-0 ${item.accentClass}`}>
                  <item.icon className="h-4 w-4" />
                </div>
              </div>
              <div>
                <span className="text-sm font-display font-extrabold text-text-primary block leading-none">{item.value}</span>
                <span className="text-[9px] text-text-secondary/60 font-semibold block mt-1.5 leading-none">{item.subtext}</span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Right Panel - Form Area (45% on Desktop, 40% on Tablet) */}
      <div className="w-full sm:w-[40%] md:w-[45%] flex items-center justify-center p-6 sm:p-8 lg:p-12 z-10 overflow-y-auto custom-scrollbar">
        <div className="w-full max-w-[480px]">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default PublicLayout;
