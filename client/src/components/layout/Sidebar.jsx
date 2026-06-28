import React, { useState, useEffect } from "react";
import { NavLink, Link } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { toggleSidebar } from "../../redux/slices/uiSlice";
import api from "../../services/api";
import {
  LayoutDashboard,
  AlertTriangle,
  Bell,
  CornerRightDown,
  Calendar,
  BookOpen,
  Server,
  Webhook,
  BarChart3,
  ClipboardList,
  LineChart,
  Target,
  Users,
  Settings,
  History,
  ChevronLeft,
  ChevronRight,
  Plus,
  Shield
} from "lucide-react";

const Sidebar = () => {
  const sidebarOpen = useSelector((state) => state.ui.sidebarOpen);
  const unreadAlertsCount = useSelector((state) => state.notifications.unreadCount);
  const dispatch = useDispatch();

  const [activeIncidentsCount, setActiveIncidentsCount] = useState(0);

  // Poll active incidents count every 30 seconds
  useEffect(() => {
    const fetchActiveCount = async () => {
      try {
        const response = await api.get("/incidents?status=Triggered,Acknowledged,Investigating&limit=1");
        if (response.data?.data?.pagination) {
          setActiveIncidentsCount(response.data.data.pagination.total || 0);
        }
      } catch (err) {
        console.error("Failed to query sidebar active incidents count:", err);
      }
    };

    fetchActiveCount();
    const interval = setInterval(fetchActiveCount, 30000);
    return () => clearInterval(interval);
  }, []);

  const sections = [
    {
      title: "INCIDENT MANAGEMENT",
      items: [
        { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
        { name: "Incidents", path: "/incidents", icon: AlertTriangle, badgeType: "incidents" },
        { name: "Alerts", path: "/alerts", icon: Bell, badgeType: "alerts" },
        { name: "Escalations", path: "/escalations", icon: CornerRightDown },
        { name: "On-Call", path: "/oncall", icon: Calendar }
      ]
    },
    {
      title: "RESOURCES",
      items: [
        { name: "Runbooks", path: "/runbooks", icon: BookOpen },
        { name: "Services", path: "/services", icon: Server },
        { name: "Integrations", path: "/integrations", icon: Webhook },
        { name: "Dashboards", path: "/dashboards", icon: BarChart3 }
      ]
    },
    {
      title: "ANALYTICS",
      items: [
        { name: "Reports", path: "/reports", icon: ClipboardList },
        { name: "Metrics", path: "/metrics", icon: LineChart },
        { name: "SLOs", path: "/slos", icon: Target }
      ]
    },
    {
      title: "SYSTEM",
      items: [
        { name: "Teams", path: "/teams", icon: Users },
        { name: "Settings", path: "/settings", icon: Settings },
        { name: "Audit Logs", path: "/audit-logs", icon: History }
      ]
    }
  ];

  const getBadgeValue = (badgeType) => {
    if (badgeType === "incidents") return activeIncidentsCount;
    if (badgeType === "alerts") return unreadAlertsCount;
    return 0;
  };

  return (
    <aside
      className={`h-screen sticky top-0 left-0 bg-sidebar-bg backdrop-blur-[24px] border-r border-border-custom flex flex-col transition-all duration-300 z-30 select-none ${
        sidebarOpen ? "w-[260px]" : "w-[88px]"
      }`}
    >
      {/* Sidebar Header */}
      <div className={`h-[72px] flex items-center justify-between border-b border-border-custom px-4 ${
        sidebarOpen ? "" : "flex-col py-2 justify-center gap-1"
      }`}>
        <div className={`flex items-center gap-3 overflow-hidden ${sidebarOpen ? "" : "justify-center"}`}>
          <div className="w-10 h-10 bg-primary/15 rounded-xl flex items-center justify-center text-primary shadow-[0_0_15px_rgba(37,99,255,0.15)] flex-shrink-0">
            <Shield className="h-5 w-5 text-primary" />
          </div>
          {sidebarOpen && (
            <span className="font-display font-extrabold text-base text-text-primary tracking-wide whitespace-nowrap glow-text-blue">
              SentinelOps
            </span>
          )}
        </div>
        
        <button
          onClick={() => dispatch(toggleSidebar())}
          className={`p-1.5 hover:bg-black/5 dark:hover:bg-white/5 rounded-lg text-text-secondary hover:text-text-primary transition-all duration-200 cursor-pointer hidden md:block ${
            sidebarOpen ? "" : "mt-0.5"
          }`}
          title={sidebarOpen ? "Collapse Sidebar" : "Expand Sidebar"}
        >
          {sidebarOpen ? <ChevronLeft className="h-4.5 w-4.5" /> : <ChevronRight className="h-4.5 w-4.5" />}
        </button>
      </div>

      {/* Sidebar Menu */}
      <nav className="flex-1 py-4 px-3 space-y-4 overflow-y-auto custom-scrollbar">
        {sections.map((section) => (
          <div key={section.title} className="space-y-1">
            {sidebarOpen ? (
              <span className="text-[10px] font-bold text-text-secondary/40 uppercase tracking-wider px-3 block pt-2">
                {section.title}
              </span>
            ) : (
              <div className="h-px bg-border-custom/50 my-3 mx-1" />
            )}
            
            <div className="space-y-0.5">
              {section.items.map((item) => {
                const badgeValue = item.badgeType ? getBadgeValue(item.badgeType) : 0;
                return (
                  <NavLink
                    key={item.name}
                    to={item.path}
                    className={({ isActive }) =>
                      `flex items-center rounded-xl font-semibold text-xs transition-all duration-300 relative group cursor-pointer ${
                        sidebarOpen ? "py-2 px-3 gap-3.5" : "py-3 justify-center mx-1"
                      } ${
                        isActive
                           ? "bg-primary/10 text-primary border border-primary/20 shadow-[0_0_15px_rgba(37,99,255,0.05)]"
                           : "text-text-secondary hover:text-text-primary hover:bg-black/5 dark:hover:bg-white/5 border border-transparent"
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        {isActive && (
                          <div className={`absolute bg-primary rounded-r-full shadow-[0_0_10px_#2563FF] ${
                            sidebarOpen ? "left-0 top-1/2 -translate-y-1/2 w-0.5 h-4" : "left-0 top-1/2 -translate-y-1/2 w-1 h-6"
                          }`} />
                        )}
                        
                        <div className="relative">
                          <item.icon className={`h-4.5 w-4.5 flex-shrink-0 transition-transform duration-300 group-hover:scale-105 ${
                            isActive ? "text-primary" : "text-text-secondary group-hover:text-text-primary"
                          }`} />
                          
                          {/* Collapsed Corner Notification Badge */}
                          {!sidebarOpen && badgeValue > 0 && (
                            <span className="absolute -top-2 -right-2 w-4 h-4 bg-danger text-white text-[8px] font-bold rounded-full flex items-center justify-center border border-background shadow-[0_0_8px_rgba(239,68,68,0.5)]">
                              {badgeValue}
                            </span>
                          )}
                        </div>
 
                        {sidebarOpen ? (
                          <>
                            <span className="whitespace-nowrap transition-opacity duration-300">
                              {item.name}
                            </span>
                            {badgeValue > 0 && (
                              <span className="ml-auto px-2 py-0.5 rounded bg-danger/10 border border-danger/20 text-danger text-[9px] font-bold">
                                {badgeValue}
                              </span>
                            )}
                          </>
                        ) : (
                          /* Collapsed Hover Tooltip */
                          <div className="absolute left-[78px] px-2.5 py-1.5 bg-[#0f172a]/95 border border-border-custom text-text-primary text-[10px] font-bold uppercase tracking-wider rounded-xl opacity-0 scale-95 pointer-events-none group-hover:opacity-100 group-hover:scale-100 transition-all duration-200 z-50 shadow-2xl whitespace-nowrap select-none">
                            {item.name}
                          </div>
                        )}
                      </>
                    )}
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </nav>
 
      {/* Sidebar Footer & Quick Create Button */}
      <div className="p-3 border-t border-border-custom flex flex-col gap-2 bg-black/[0.02] dark:bg-black/20">
        {sidebarOpen ? (
          <Link to="/incidents/create" className="w-full">
            <button className="w-full flex items-center justify-center gap-2 py-2 px-4 bg-primary hover:bg-primary-hover text-white rounded-xl font-semibold text-xs transition-all duration-300 shadow-[0_0_12px_rgba(37,99,255,0.2)] hover:shadow-[0_0_18px_rgba(37,99,255,0.45)] cursor-pointer">
              <Plus className="h-4 w-4" />
              <span>Quick Create</span>
            </button>
          </Link>
        ) : (
          <Link to="/incidents/create" className="mx-auto relative group">
            <button className="w-12 h-12 flex items-center justify-center bg-primary hover:bg-primary-hover text-white rounded-full transition-all duration-300 shadow-[0_0_15px_rgba(37,99,255,0.25)] hover:shadow-[0_0_20px_rgba(37,99,255,0.55)] cursor-pointer">
              <Plus className="h-5 w-5" />
            </button>
            {/* Tooltip */}
            <div className="absolute left-[62px] top-1/2 -translate-y-1/2 px-2.5 py-1.5 bg-[#0f172a]/95 border border-border-custom text-text-primary text-[10px] font-bold uppercase tracking-wider rounded-xl opacity-0 scale-95 pointer-events-none group-hover:opacity-100 group-hover:scale-100 transition-all duration-200 z-50 shadow-2xl whitespace-nowrap select-none">
              Quick Create
            </div>
          </Link>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;
