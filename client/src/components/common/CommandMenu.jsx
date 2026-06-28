import React, { useState, useEffect, useRef, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { 
  Search, 
  AlertTriangle, 
  Bell, 
  BookOpen, 
  Settings, 
  Info, 
  Keyboard, 
  Activity, 
  Shield, 
  Plus, 
  User, 
  Users, 
  Server, 
  Webhook, 
  ClipboardList, 
  History, 
  CornerDownLeft,
  ArrowUp,
  ArrowDown
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import api from "../../services/api";

const CommandMenu = () => {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [recents, setRecents] = useState(() => {
    const saved = localStorage.getItem("sentinel_recent_searches");
    return saved ? JSON.parse(saved) : [];
  });

  const navigate = useNavigate();
  const menuRef = useRef(null);
  const inputRef = useRef(null);

  // Keyboard shortcut listener to toggle palette (Ctrl+K or Cmd+K)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
      if (e.key === "Escape") {
        setOpen(false);
      }
    };

    const handleCustomToggle = () => {
      setOpen((prev) => !prev);
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("toggle-command-menu", handleCustomToggle);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("toggle-command-menu", handleCustomToggle);
    };
  }, []);

  // Debounce API calls for global search
  useEffect(() => {
    if (!search.trim()) {
      setResults(null);
      setLoading(false);
      setActiveIndex(0);
      return;
    }

    setLoading(true);
    const delayDebounceFn = setTimeout(async () => {
      try {
        const response = await api.get(`/search?q=${encodeURIComponent(search)}`);
        setResults(response.data?.data || null);
        setActiveIndex(0);
      } catch (err) {
        console.error("Search failed:", err);
      } finally {
        setLoading(false);
      }
    }, 250);

    return () => clearTimeout(delayDebounceFn);
  }, [search]);

  const suggestions = useMemo(() => [
    { id: "dashboard", name: "Go to Dashboard", path: "/dashboard", icon: Shield, subtitle: "Operations KPI overview" },
    { id: "new-incident", name: "Create Incident", path: "/incidents/create", icon: Plus, subtitle: "Trigger a new ticket" },
    { id: "status", name: "Check Services Status", path: "/status", icon: Activity, subtitle: "Status dashboard" },
    { id: "docs", name: "View Documentation", path: "/docs", icon: Info, subtitle: "Guides and manuals" }
  ], []);

  // Flattened results for easy keyboard index mapping
  const flatItems = useMemo(() => {
    const list = [];
    if (!results) return list;
    
    const categories = [
      { key: "incidents", label: "Incidents", icon: AlertTriangle, path: (id) => `/incidents/${id}` },
      { key: "alerts", label: "Alerts", icon: Bell, path: () => "/alerts" },
      { key: "teams", label: "Teams", icon: Users, path: () => "/teams" },
      { key: "users", label: "Users", icon: User, path: () => "/teams" },
      { key: "runbooks", label: "Runbooks", icon: BookOpen, path: () => "/runbooks" },
      { key: "services", label: "Services", icon: Server, path: () => "/services" },
      { key: "integrations", label: "Integrations", icon: Webhook, path: () => "/integrations" },
      { key: "postmortems", label: "Postmortems", icon: ClipboardList, path: () => "/postmortems" }
    ];

    categories.forEach(cat => {
      const items = results[cat.key] || [];
      items.forEach(item => {
        list.push({
          id: item._id || item.id,
          name: item.title || item.name,
          category: cat.label,
          icon: cat.icon,
          path: cat.path(item._id || item.id),
          subtitle: item.description || item.message || item.email || item.summary || ""
        });
      });
    });

    // Add static/documentation matches
    const lowerQuery = search.toLowerCase();
    if ("settings".includes(lowerQuery) || "profile".includes(lowerQuery)) {
      list.push({
        id: "settings-nav",
        name: "Settings & Profile Access",
        category: "System Settings",
        icon: Settings,
        path: "/settings",
        subtitle: "Global settings configuration portal"
      });
    }

    const docsArticles = [
      { name: "Getting Started - Overview Guide", path: "/docs" },
      { name: "Getting Started - Quick Start Guide", path: "/docs" },
      { name: "Incident Management Lifecycle", path: "/docs" },
      { name: "Custom Webhook Routing Rules", path: "/docs" },
      { name: "API Reference Endpoints Reference", path: "/docs" }
    ];

    docsArticles.forEach((doc, idx) => {
      if (doc.name.toLowerCase().includes(lowerQuery)) {
        list.push({
          id: `doc-${idx}`,
          name: doc.name,
          category: "Documentation Guides",
          icon: Info,
          path: doc.path,
          subtitle: "Explore guide manuals"
        });
      }
    });

    return list;
  }, [results, search]);

  const activeItemsList = search.trim() ? flatItems : suggestions;

  // Keyboard navigation logic
  useEffect(() => {
    if (!open) return;

    const handleKeyScroll = (e) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((prev) => (prev + 1) % activeItemsList.length);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((prev) => (prev - 1 + activeItemsList.length) % activeItemsList.length);
      } else if (e.key === "Enter") {
        e.preventDefault();
        if (activeItemsList[activeIndex]) {
          handleSelect(activeItemsList[activeIndex]);
        }
      }
    };

    window.addEventListener("keydown", handleKeyScroll);
    return () => window.removeEventListener("keydown", handleKeyScroll);
  }, [open, activeIndex, activeItemsList]);

  const handleSelect = (item) => {
    // Save to recents in local storage
    if (search.trim()) {
      const updatedRecents = [
        { name: item.name, path: item.path, category: item.category },
        ...recents.filter((r) => r.name !== item.name)
      ].slice(0, 5);
      setRecents(updatedRecents);
      localStorage.setItem("sentinel_recent_searches", JSON.stringify(updatedRecents));
    }

    navigate(item.path);
    setOpen(false);
    setSearch("");
  };

  const handleClearRecents = () => {
    setRecents([]);
    localStorage.removeItem("sentinel_recent_searches");
  };

  // Helper to highlight matching text
  const highlightText = (text, query) => {
    if (!query.trim()) return text;
    const parts = text.split(new RegExp(`(${query})`, "gi"));
    return (
      <span>
        {parts.map((part, i) =>
          part.toLowerCase() === query.toLowerCase() ? (
            <span key={i} className="text-primary font-bold">{part}</span>
          ) : (
            part
          )
        )}
      </span>
    );
  };

  const handleOverlayClick = (e) => {
    if (menuRef.current && !menuRef.current.contains(e.target)) {
      setOpen(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          onClick={handleOverlayClick}
          className="fixed inset-0 bg-[#020617]/75 backdrop-blur-[8px] z-50 flex items-start justify-center p-4 sm:p-20 select-none"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -10 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            ref={menuRef}
            className="w-full max-w-xl bg-[#0b1329]/95 border border-border-custom rounded-2xl shadow-2xl overflow-hidden backdrop-blur-2xl flex flex-col"
          >
            {/* Input Header */}
            <div className="relative flex items-center p-4 border-b border-border-custom/50">
              <Search className="absolute left-4.5 h-5 w-5 text-text-secondary/60" />
              <input
                ref={inputRef}
                type="text"
                placeholder="Search incidents, teams, runbooks, or type commands..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                autoFocus
                className="w-full pl-11 pr-4 py-3 bg-black/25 border border-border-custom/30 focus:border-primary/25 rounded-xl text-xs text-text-primary placeholder-text-secondary/35 focus:outline-none focus:ring-2 focus:ring-primary/5 transition-all duration-300"
              />
            </div>

            {/* Content Drawer */}
            <div className="flex-1 max-h-[360px] overflow-y-auto custom-scrollbar p-3 space-y-4">
              {loading ? (
                <div className="text-center py-12 space-y-3">
                  <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
                  <p className="text-[10px] font-mono text-text-secondary/60">Fetching telemetry nodes...</p>
                </div>
              ) : search.trim() ? (
                flatItems.length > 0 ? (
                  <div className="space-y-1">
                    {flatItems.map((item, index) => {
                      const isHighlighted = index === activeIndex;
                      return (
                        <button
                          key={`${item.id}-${index}`}
                          onClick={() => handleSelect(item)}
                          className={`w-full flex items-center justify-between p-2.5 rounded-xl text-left transition-all duration-200 cursor-pointer border ${
                            isHighlighted
                              ? "bg-primary/10 border-primary/20 text-text-primary shadow-[0_0_15px_rgba(37,99,255,0.05)]"
                              : "bg-transparent border-transparent text-text-secondary hover:bg-white/[0.02]"
                          }`}
                        >
                          <div className="flex items-center gap-3.5 min-w-0">
                            <div className={`p-2 rounded-lg border ${
                              isHighlighted 
                                ? "bg-primary/15 border-primary/20 text-primary" 
                                : "bg-white/5 border-white/5 text-text-secondary"
                            }`}>
                              <item.icon className="h-4.5 w-4.5" />
                            </div>
                            <div className="min-w-0">
                              <span className="text-xs font-bold block truncate">
                                {highlightText(item.name, search)}
                              </span>
                              <span className="text-[10px] text-text-secondary/70 truncate block">
                                {item.subtitle}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <span className="text-[9px] font-bold font-mono px-2 py-0.5 rounded-full bg-white/5 border border-border-custom/50 text-text-secondary/75 uppercase tracking-wide">
                              {item.category}
                            </span>
                            {isHighlighted && <CornerDownLeft className="h-3 w-3 text-primary animate-pulse" />}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-12 text-xs text-text-secondary/65">
                    No results matched your query "{search}"
                  </div>
                )
              ) : (
                /* Suggestions & Recent Searches Section */
                <div className="space-y-4">
                  {/* Suggestions List */}
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-text-secondary/45 uppercase tracking-widest pl-2.5 pb-2 block">
                      Quick Suggestions
                    </span>
                    {suggestions.map((item, index) => {
                      const isHighlighted = index === activeIndex;
                      return (
                        <button
                          key={item.id}
                          onClick={() => handleSelect(item)}
                          className={`w-full flex items-center justify-between p-2.5 rounded-xl text-left transition-all duration-200 cursor-pointer border ${
                            isHighlighted
                              ? "bg-primary/10 border-primary/20 text-text-primary"
                              : "bg-transparent border-transparent text-text-secondary hover:bg-white/[0.02]"
                          }`}
                        >
                          <div className="flex items-center gap-3.5">
                            <div className={`p-2 rounded-lg border ${
                              isHighlighted 
                                ? "bg-primary/15 border-primary/20 text-primary" 
                                : "bg-white/5 border-white/5 text-text-secondary"
                            }`}>
                              <item.icon className="h-4.5 w-4.5" />
                            </div>
                            <div>
                              <span className="text-xs font-bold block">{item.name}</span>
                              <span className="text-[10px] text-text-secondary/70 block">{item.subtitle}</span>
                            </div>
                          </div>
                          {isHighlighted && <CornerDownLeft className="h-3 w-3 text-primary animate-pulse" />}
                        </button>
                      );
                    })}
                  </div>

                  {/* Recents list */}
                  {recents.length > 0 && (
                    <div className="space-y-1 border-t border-border-custom/30 pt-3">
                      <div className="flex items-center justify-between px-2.5 pb-2">
                        <span className="text-[10px] font-bold text-text-secondary/45 uppercase tracking-widest block">
                          Recent Searches
                        </span>
                        <button
                          onClick={handleClearRecents}
                          className="text-[9px] text-danger hover:text-danger/80 font-mono font-bold cursor-pointer"
                        >
                          Clear History
                        </button>
                      </div>
                      <div className="space-y-1">
                        {recents.map((item, index) => (
                          <button
                            key={index}
                            onClick={() => navigate(item.path)}
                            className="w-full flex items-center justify-between p-2 hover:bg-white/[0.01] text-left rounded-lg text-xs font-semibold text-text-secondary cursor-pointer"
                          >
                            <div className="flex items-center gap-2">
                              <History className="h-3.5 w-3.5 text-text-secondary/50" />
                              <span>{item.name}</span>
                            </div>
                            <span className="text-[9px] font-mono text-text-secondary/40">
                              {item.category}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Footer Commands Hint */}
            <div className="flex items-center justify-between p-4 border-t border-border-custom/50 text-[10px] text-text-secondary/40 font-semibold font-mono flex-wrap gap-2">
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1">
                  <ArrowUp className="h-3.5 w-3.5 border border-border-custom bg-white/5 rounded px-0.5" />
                  <ArrowDown className="h-3.5 w-3.5 border border-border-custom bg-white/5 rounded px-0.5" /> Navigate
                </span>
                <span className="flex items-center gap-1">
                  <CornerDownLeft className="h-3.5 w-3.5 border border-border-custom bg-white/5 rounded px-0.5" /> Select
                </span>
              </div>
              <span className="flex items-center gap-1.5">
                <Keyboard className="h-3.5 w-3.5" /> Press <kbd className="px-1 py-0.5 bg-white/5 rounded border border-border-custom text-text-primary">ESC</kbd> to close
              </span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default CommandMenu;
