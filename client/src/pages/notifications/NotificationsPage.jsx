import React, { useState, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { 
  Bell, 
  Check, 
  Trash2, 
  Mail, 
  Smartphone, 
  Clock, 
  AlertTriangle, 
  User, 
  CheckCircle, 
  ShieldAlert, 
  Info, 
  ChevronRight, 
  CheckSquare, 
  Sliders, 
  SlidersHorizontal,
  SlidersIcon,
  BookOpen,
  Volume2
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  markNotificationRead, 
  markAllNotificationsRead, 
  deleteNotification 
} from "../../redux/slices/notificationSlice";

const NotificationsPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { notifications, unreadCount, loading } = useSelector((state) => state.notifications);

  const [activeTab, setActiveTab] = useState("all"); // "all" | "unread" | "preferences"
  
  // Client-side local preferences state
  const [preferences, setPreferences] = useState(() => {
    const saved = localStorage.getItem("sentinel_notification_prefs");
    return saved ? JSON.parse(saved) : {
      emailAlerts: true,
      inAppAlerts: true,
      incidentCreated: true,
      incidentAssigned: true,
      incidentResolved: true,
      alertTriggered: true,
      escalationTriggered: true,
      securityAlerts: true,
      mentionAlerts: true
    };
  });

  const handleTogglePreference = (key) => {
    const updated = { ...preferences, [key]: !preferences[key] };
    setPreferences(updated);
    localStorage.setItem("sentinel_notification_prefs", JSON.stringify(updated));
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case "INCIDENT_CREATED":
      case "ALERT_TRIGGERED":
        return <AlertTriangle className="h-4.5 w-4.5 text-red-400" />;
      case "INCIDENT_ASSIGNED":
      case "ON_CALL_ASSIGNMENT":
        return <User className="h-4.5 w-4.5 text-blue-400" />;
      case "INCIDENT_RESOLVED":
        return <CheckCircle className="h-4.5 w-4.5 text-emerald-400" />;
      case "ESCALATION_TRIGGERED":
      case "SECURITY_ALERT":
        return <ShieldAlert className="h-4.5 w-4.5 text-amber-500" />;
      case "COMMENT_ADDED":
      case "MENTION":
        return <Info className="h-4.5 w-4.5 text-indigo-400" />;
      default:
        return <Bell className="h-4.5 w-4.5 text-text-secondary" />;
    }
  };

  const formatNotificationTime = (dateStr) => {
    if (!dateStr) return "";
    const date = new Date(dateStr);
    return date.toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  // Group notifications into Today, Yesterday, This Week, Older
  const groupedNotifications = useMemo(() => {
    const filtered = notifications.filter(n => {
      if (activeTab === "unread") return !n.isRead;
      return true;
    });

    const groups = {
      today: [],
      yesterday: [],
      thisWeek: [],
      older: []
    };

    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const oneWeekAgo = new Date(today);
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

    filtered.forEach(item => {
      const itemDate = new Date(item.createdAt);
      if (itemDate >= today) {
        groups.today.push(item);
      } else if (itemDate >= yesterday) {
        groups.yesterday.push(item);
      } else if (itemDate >= oneWeekAgo) {
        groups.thisWeek.push(item);
      } else {
        groups.older.push(item);
      }
    });

    return groups;
  }, [notifications, activeTab]);

  const handleAction = (item) => {
    if (!item.isRead) {
      dispatch(markNotificationRead(item._id));
    }
    
    // Auto route based on notification entity type
    if (item.referenceType === "Incident" && item.referenceId) {
      navigate(`/incidents/${item.referenceId}`);
    } else if (item.referenceType === "AlertRule" || item.type === "ALERT_TRIGGERED") {
      navigate("/alerts");
    } else if (item.type === "ON_CALL_ASSIGNMENT") {
      navigate("/oncall");
    }
  };

  const handleMarkAllRead = () => {
    dispatch(markAllNotificationsRead());
  };

  const renderNotificationItem = (item) => {
    return (
      <motion.div
        key={item._id}
        initial={{ opacity: 0, y: 5 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ duration: 0.2 }}
        className={`group p-4 rounded-2xl border transition-all duration-300 flex items-start justify-between gap-4 text-left ${
          item.isRead 
            ? "bg-secondary-bg/25 border-border-custom/50 hover:border-border-custom" 
            : "bg-primary/5 border-primary/20 hover:border-primary/30"
        }`}
      >
        <div className="flex items-start gap-3.5 flex-1 min-w-0">
          <div className={`p-2 rounded-xl border flex-shrink-0 mt-0.5 ${
            item.isRead 
              ? "bg-white/5 border-white/5 text-text-secondary" 
              : "bg-primary/10 border-primary/20 text-primary shadow-[0_0_12px_rgba(37,99,255,0.1)]"
          }`}>
            {getNotificationIcon(item.type)}
          </div>
          
          <div className="flex-1 min-w-0 space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className={`text-xs font-bold leading-tight ${item.isRead ? "text-text-secondary" : "text-text-primary"}`}>
                {item.title}
              </span>
              {!item.isRead && (
                <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
              )}
            </div>
            
            <p className="text-xs text-text-secondary leading-relaxed">
              {item.message}
            </p>
            
            <div className="flex items-center gap-2 text-[10px] text-text-secondary/50 font-mono">
              <Clock className="h-3 w-3" />
              <span>{formatNotificationTime(item.createdAt)}</span>
            </div>
          </div>
        </div>

        {/* Action icons row */}
        <div className="flex items-center gap-1.5 opacity-80 sm:opacity-0 group-hover:opacity-100 transition-opacity duration-200">
          {!item.isRead && (
            <button
              onClick={() => dispatch(markNotificationRead(item._id))}
              className="p-1.5 hover:bg-emerald-500/10 hover:border-emerald-500/20 text-text-secondary hover:text-emerald-400 rounded-lg border border-transparent transition-all cursor-pointer"
              title="Mark as read"
            >
              <Check className="h-4 w-4" />
            </button>
          )}
          
          {item.referenceId && (
            <button
              onClick={() => handleAction(item)}
              className="p-1.5 hover:bg-primary/10 hover:border-primary/20 text-text-secondary hover:text-primary rounded-lg border border-transparent transition-all cursor-pointer text-xs font-bold font-mono px-2"
            >
              Resolve
            </button>
          )}

          <button
            onClick={() => dispatch(deleteNotification(item._id))}
            className="p-1.5 hover:bg-danger/10 hover:border-danger/20 text-text-secondary hover:text-danger rounded-lg border border-transparent transition-all cursor-pointer"
            title="Delete notification"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </motion.div>
    );
  };

  const renderGroup = (title, list) => {
    if (list.length === 0) return null;
    return (
      <div className="space-y-3">
        <h3 className="text-[10px] font-bold text-text-secondary/40 uppercase tracking-widest pl-1">
          {title} ({list.length})
        </h3>
        <div className="space-y-2">
          {list.map(renderNotificationItem)}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6 select-none max-w-4xl mx-auto">
      {/* Top Title Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-border-custom pb-5 text-left">
        <div>
          <div className="flex items-center gap-2.5">
            <Bell className="h-5 w-5 text-primary" />
            <h1 className="text-3xl font-display font-extrabold tracking-tight text-text-primary">
              Notification Center
            </h1>
          </div>
          <p className="text-xs text-text-secondary mt-1">
            Configure system rules, dispatch integrations, and review security announcements log.
          </p>
        </div>

        {/* Global Controls */}
        <div className="flex items-center gap-2">
          {unreadCount > 0 && (
            <button
              onClick={handleMarkAllRead}
              className="flex items-center gap-1.5 px-4 py-2 bg-primary/10 hover:bg-primary/15 text-primary border border-primary/20 rounded-xl text-xs font-bold transition-all cursor-pointer"
            >
              <CheckSquare className="h-4 w-4" />
              <span>Mark All Read</span>
            </button>
          )}
        </div>
      </div>

      {/* Tabs Filter Bar */}
      <div className="flex border-b border-border-custom/40 pb-px">
        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab("all")}
            className={`pb-3 text-xs font-bold px-3 transition-all relative cursor-pointer ${
              activeTab === "all" ? "text-primary font-extrabold" : "text-text-secondary hover:text-text-primary"
            }`}
          >
            <span>All Notifications</span>
            {activeTab === "all" && (
              <motion.div layoutId="notifTab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
            )}
          </button>

          <button
            onClick={() => setActiveTab("unread")}
            className={`pb-3 text-xs font-bold px-3 transition-all relative cursor-pointer flex items-center gap-1.5 ${
              activeTab === "unread" ? "text-primary font-extrabold" : "text-text-secondary hover:text-text-primary"
            }`}
          >
            <span>Unread</span>
            {unreadCount > 0 && (
              <span className="px-1.5 py-0.5 rounded bg-danger text-white text-[9px] font-bold leading-none">
                {unreadCount}
              </span>
            )}
            {activeTab === "unread" && (
              <motion.div layoutId="notifTab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
            )}
          </button>

          <button
            onClick={() => setActiveTab("preferences")}
            className={`pb-3 text-xs font-bold px-3 transition-all relative cursor-pointer flex items-center gap-1.5 ${
              activeTab === "preferences" ? "text-primary font-extrabold" : "text-text-secondary hover:text-text-primary"
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>Preferences</span>
            {activeTab === "preferences" && (
              <motion.div layoutId="notifTab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
            )}
          </button>
        </div>
      </div>

      {/* Main Panel Content */}
      <div className="pt-2">
        <AnimatePresence mode="wait">
          {activeTab === "preferences" ? (
            <motion.div
              key="preferences-panel"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.2 }}
              className="glass-panel p-6 sm:p-8 rounded-3xl space-y-6 text-left"
            >
              <div>
                <h2 className="text-base font-display font-extrabold text-text-primary">
                  Alert Delivery Methods
                </h2>
                <p className="text-xs text-text-secondary mt-0.5">
                  Select dispatch channels for critical operations reports.
                </p>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                  <div 
                    onClick={() => handleTogglePreference("emailAlerts")}
                    className={`p-4 rounded-2xl border cursor-pointer flex items-center justify-between transition-all ${
                      preferences.emailAlerts ? "bg-primary/5 border-primary/20" : "bg-black/10 border-border-custom"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Mail className={`h-5 w-5 ${preferences.emailAlerts ? "text-primary" : "text-text-secondary"}`} />
                      <div>
                        <span className="text-xs font-bold text-text-primary block">Email Notifications</span>
                        <span className="text-[10px] text-text-secondary/70">Send digest updates</span>
                      </div>
                    </div>
                    <div className={`w-8 h-4 rounded-full transition-colors relative flex items-center ${preferences.emailAlerts ? "bg-primary" : "bg-white/10"}`}>
                      <div className={`w-3.5 h-3.5 rounded-full bg-white transition-all absolute ${preferences.emailAlerts ? "right-0.5" : "left-0.5"}`} />
                    </div>
                  </div>

                  <div 
                    onClick={() => handleTogglePreference("inAppAlerts")}
                    className={`p-4 rounded-2xl border cursor-pointer flex items-center justify-between transition-all ${
                      preferences.inAppAlerts ? "bg-primary/5 border-primary/20" : "bg-black/10 border-border-custom"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Smartphone className={`h-5 w-5 ${preferences.inAppAlerts ? "text-primary" : "text-text-secondary"}`} />
                      <div>
                        <span className="text-xs font-bold text-text-primary block">In-App Alerts</span>
                        <span className="text-[10px] text-text-secondary/70">Render local dashboard bells</span>
                      </div>
                    </div>
                    <div className={`w-8 h-4 rounded-full transition-colors relative flex items-center ${preferences.inAppAlerts ? "bg-primary" : "bg-white/10"}`}>
                      <div className={`w-3.5 h-3.5 rounded-full bg-white transition-all absolute ${preferences.inAppAlerts ? "right-0.5" : "left-0.5"}`} />
                    </div>
                  </div>
                </div>
              </div>

              <div className="h-px bg-border-custom/50 my-6" />

              <div>
                <h2 className="text-base font-display font-extrabold text-text-primary">
                  System Events Categories
                </h2>
                <p className="text-xs text-text-secondary mt-0.5">
                  Select which notification categories dispatch rules.
                </p>

                <div className="space-y-3 mt-4">
                  {[
                    { key: "incidentCreated", title: "Incident Created", desc: "Notify when alert logic spins up a new ticket." },
                    { key: "incidentAssigned", title: "Incident Assigned", desc: "Notify when on-call routing dispatches ownership to you." },
                    { key: "incidentResolved", title: "Incident Resolved", desc: "Notify when team members resolve active tickets." },
                    { key: "alertTriggered", title: "Alert Triggered", desc: "Notify when threshold warnings trigger log hooks." },
                    { key: "escalationTriggered", title: "Escalation Triggered", desc: "Notify when SLAs expire and ticket dispatches to secondary pager tiers." },
                    { key: "securityAlerts", title: "Security Announcements", desc: "Send security advisories or audit notifications immediately." }
                  ].map((item) => (
                    <div 
                      key={item.key}
                      onClick={() => handleTogglePreference(item.key)}
                      className="flex items-center justify-between p-3 rounded-xl hover:bg-white/[0.02] cursor-pointer transition-colors"
                    >
                      <div>
                        <span className="text-xs font-bold text-text-primary block">{item.title}</span>
                        <span className="text-[10px] text-text-secondary mt-0.5 block">{item.desc}</span>
                      </div>
                      <div className={`w-8 h-4 rounded-full transition-colors relative flex items-center ${preferences[item.key] ? "bg-primary" : "bg-white/10"}`}>
                        <div className={`w-3.5 h-3.5 rounded-full bg-white transition-all absolute ${preferences[item.key] ? "right-0.5" : "left-0.5"}`} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="notifications-list"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-6"
            >
              {notifications.length > 0 ? (
                <div className="space-y-6">
                  {renderGroup("Today", groupedNotifications.today)}
                  {renderGroup("Yesterday", groupedNotifications.yesterday)}
                  {renderGroup("This Week", groupedNotifications.thisWeek)}
                  {renderGroup("Older Notifications", groupedNotifications.older)}
                </div>
              ) : (
                <div className="glass-panel p-12 rounded-3xl text-center space-y-3">
                  <CheckCircle className="h-10 w-10 text-emerald-400 mx-auto" />
                  <h3 className="font-display font-extrabold text-sm text-text-primary">
                    You're All Caught Up!
                  </h3>
                  <p className="text-xs text-text-secondary max-w-xs mx-auto leading-relaxed">
                    No notifications or alert triggers currently pending inside your command queue.
                  </p>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default NotificationsPage;
