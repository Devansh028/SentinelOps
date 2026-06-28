import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { toggleSidebar } from "../../redux/slices/uiSlice";
import { Bell, Search, Menu, LogOut, User, Settings as SettingsIcon, Sun, Moon, CheckCheck, Trash2 } from "lucide-react";
import { logout } from "../../redux/slices/authSlice";
import { markNotificationRead, markAllNotificationsRead, deleteNotification } from "../../redux/slices/notificationSlice";

const Topbar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { notifications, unreadCount } = useSelector((state) => state.notifications);
  const user = useSelector((state) => state.auth.user);
  
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [isDark, setIsDark] = useState(() => {
    const saved = localStorage.getItem("theme");
    if (saved === "light") {
      document.documentElement.classList.add("light");
      return false;
    }
    document.documentElement.classList.remove("light");
    return true;
  });
  const [searchQuery, setSearchQuery] = useState("");

  const toggleTheme = () => {
    const nextDark = !isDark;
    setIsDark(nextDark);
    if (nextDark) {
      document.documentElement.classList.remove("light");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.add("light");
      localStorage.setItem("theme", "light");
    }
  };

  const navLinks = [
    { name: "Docs", to: "/docs" },
    { name: "Status", to: "/status" },
    { name: "Discord", to: "/coming-soon" },
    { name: "GitHub", href: "https://github.com" }
  ];

  const handleNotificationClick = (item) => {
    dispatch(markNotificationRead(item._id));
    setNotificationsOpen(false);
    if (item.referenceType === "Incident" && item.referenceId) {
      navigate(`/incidents/${item.referenceId}`);
    }
  };

  const handleSearchSubmit = (e) => {
    if (e.key === "Enter" && searchQuery.trim()) {
      // Redirect to incidents page with search filter
      navigate(`/incidents?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <header className="h-[72px] sticky top-0 bg-topbar-bg backdrop-blur-md border-b border-border-custom flex items-center justify-between px-6 z-20 select-none">
      {/* Search and Mobile Menu Toggle */}
      <div className="flex items-center gap-4 flex-1">
        <button
          onClick={() => dispatch(toggleSidebar())}
          className="p-2 hover:bg-black/5 dark:hover:bg-white/5 rounded-lg text-text-secondary hover:text-text-primary transition-colors cursor-pointer md:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>

        {/* Search Trigger */}
        <div 
          onClick={() => window.dispatchEvent(new CustomEvent("toggle-command-menu"))}
          className="relative w-full max-w-xs hidden md:block cursor-pointer"
        >
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-text-secondary/50">
            <Search className="h-4 w-4" />
          </div>
          <div className="w-full pl-10 pr-3 py-2 bg-secondary-bg/50 dark:bg-surface/35 hover:bg-secondary-bg/80 dark:hover:bg-surface/60 border border-border-custom rounded-xl text-xs text-text-secondary/50 flex items-center justify-between transition-all duration-200">
            <span>Search telemetry or commands...</span>
            <kbd className="px-1.5 py-0.5 bg-white/5 border border-border-custom/50 rounded text-[9px] font-mono text-text-secondary font-bold">Ctrl K</kbd>
          </div>
        </div>
      </div>

      {/* Navigation Links (Center) */}
      <div className="hidden lg:flex items-center gap-6 mx-4">
        {navLinks.map((link) =>
          link.to ? (
            <Link
              key={link.name}
              to={link.to}
              className="text-xs font-semibold text-text-secondary hover:text-text-primary transition-colors duration-200 flex items-center gap-0.5"
            >
              <span>{link.name}</span>
            </Link>
          ) : (
            <a
              key={link.name}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-semibold text-text-secondary hover:text-text-primary transition-colors duration-200 flex items-center gap-0.5"
            >
              <span>{link.name}</span>
            </a>
          )
        )}
      </div>

      {/* Action Items (Right) */}
      <div className="flex items-center gap-4">
        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="p-2 hover:bg-black/5 dark:hover:bg-white/5 rounded-lg text-text-secondary hover:text-text-primary transition-colors cursor-pointer"
        >
          {isDark ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
        </button>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => setNotificationsOpen(!notificationsOpen)}
            className="p-2 hover:bg-black/5 dark:hover:bg-white/5 rounded-lg text-text-secondary hover:text-text-primary transition-colors relative cursor-pointer"
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-danger rounded-full border border-background animate-pulse" />
            )}
          </button>

          {/* Notifications Dropdown */}
          {notificationsOpen && (
            <div className="absolute right-0 mt-2 w-80 glass-panel rounded-xl border border-border-custom shadow-2xl p-4 z-50 animate-in fade-in slide-in-from-top-2 duration-200 text-left">
              <div className="flex items-center justify-between mb-3 border-b border-border-custom pb-2">
                <span className="font-display font-semibold text-xs text-text-primary">
                  Recent Alerts ({unreadCount} unread)
                </span>
                {unreadCount > 0 && (
                  <button
                    onClick={() => dispatch(markAllNotificationsRead())}
                    className="text-[10px] text-primary hover:text-primary-hover font-bold flex items-center gap-1 cursor-pointer bg-transparent border-none"
                  >
                    <CheckCheck className="h-3.5 w-3.5" />
                    <span>Mark all read</span>
                  </button>
                )}
              </div>
              <div className="space-y-2 max-h-60 overflow-y-auto custom-scrollbar">
                {notifications.length > 0 ? (
                  notifications.map((item) => (
                    <div
                      key={item._id}
                      onClick={() => handleNotificationClick(item)}
                      className={`p-2.5 rounded-lg border transition-all duration-200 cursor-pointer flex justify-between items-start ${
                        item.isRead
                          ? "bg-black/[0.01] dark:bg-white/[0.01] hover:bg-black/[0.03] dark:hover:bg-white/[0.03] border-transparent"
                          : "bg-primary/5 hover:bg-primary/10 border-primary/10"
                      }`}
                    >
                      <div className="flex-1 pr-2">
                        <span className={`text-xs font-semibold block ${item.isRead ? "text-text-secondary" : "text-text-primary font-bold"}`}>
                          {item.title}
                        </span>
                        <span className="text-[10px] text-text-secondary/80 block mt-0.5 leading-relaxed">
                          {item.message}
                        </span>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          dispatch(deleteNotification(item._id));
                        }}
                        className="p-1 hover:bg-white/5 rounded text-text-secondary hover:text-danger transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))
                ) : (
                  <span className="text-xs text-text-secondary/60 block text-center py-6">
                    No new alerts
                  </span>
                )}
              </div>
              <div className="mt-3 pt-2 border-t border-border-custom/50 flex justify-center">
                <button
                  onClick={() => {
                    setNotificationsOpen(false);
                    navigate("/notifications");
                  }}
                  className="text-[11px] text-primary hover:text-primary-hover font-bold cursor-pointer bg-transparent border-none flex items-center gap-1"
                >
                  <span>View All Notifications</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* User Profile */}
        <div className="relative">
          <button
            onClick={() => setProfileOpen(!profileOpen)}
            className="flex items-center gap-2.5 focus:outline-none cursor-pointer p-1 hover:bg-black/5 dark:hover:bg-white/5 rounded-lg transition-all duration-200"
          >
            <div className="text-right hidden sm:block">
              <span className="text-xs font-bold text-text-primary block leading-none">
                {user?.name || "Devansh"}
              </span>
              <span className="text-[9px] text-primary font-bold uppercase tracking-wider block mt-1">
                {user?.role || "Admin"}
              </span>
            </div>
            <div className="w-8 h-8 rounded-full bg-primary/10 border border-primary/25 text-primary flex items-center justify-center font-bold text-xs shadow-[0_0_12px_rgba(37,99,255,0.1)]">
              {user?.name ? user.name[0].toUpperCase() : "D"}
            </div>
          </button>

          {/* Profile Dropdown Items */}
          {profileOpen && (
            <div className="absolute right-0 mt-2 w-56 glass-panel rounded-xl border border-border-custom shadow-2xl p-2 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
              <div className="px-3 py-2.5 border-b border-border-custom mb-1 text-left">
                <span className="font-semibold text-xs text-text-primary block">{user?.name || "Devansh"}</span>
                <span className="text-[10px] text-text-secondary truncate block">{user?.email || "devansh@example.com"}</span>
              </div>
              <Link to="/settings">
                <button
                  onClick={() => setProfileOpen(false)}
                  className="w-full flex items-center gap-3 px-3 py-2 text-xs font-medium text-text-secondary hover:text-text-primary hover:bg-black/5 dark:hover:bg-white/5 rounded-lg text-left transition-colors cursor-pointer"
                >
                  <User className="h-3.5 w-3.5" />
                  My Profile
                </button>
              </Link>
              <Link to="/settings">
                <button
                  onClick={() => setProfileOpen(false)}
                  className="w-full flex items-center gap-3 px-3 py-2 text-xs font-medium text-text-secondary hover:text-text-primary hover:bg-black/5 dark:hover:bg-white/5 rounded-lg text-left transition-colors cursor-pointer"
                >
                  <SettingsIcon className="h-3.5 w-3.5" />
                  Settings
                </button>
              </Link>
              <button
                onClick={() => {
                  setProfileOpen(false);
                  dispatch(logout());
                }}
                className="w-full flex items-center gap-3 px-3 py-2 text-xs font-medium text-danger hover:bg-danger/10 rounded-lg text-left transition-colors cursor-pointer mt-1"
              >
                <LogOut className="h-3.5 w-3.5" />
                Log Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Topbar;
