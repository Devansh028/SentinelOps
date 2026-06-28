import React, { useState, useEffect } from "react";
import api from "../../services/api";
import { BookOpen, Plus, Search, RefreshCw, FileText, ChevronRight, X } from "lucide-react";

const RunbooksPage = () => {
  const [runbooks, setRunbooks] = useState([]);
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [selectedRunbook, setSelectedRunbook] = useState(null);

  // Form states
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [runbookCategory, setRunbookCategory] = useState("Database");
  const [team, setTeam] = useState("");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [msg, setMsg] = useState(null);

  const categories = ["Database", "Networking", "Kubernetes", "Authentication", "Deployment"];

  const loadData = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (category) params.category = category;

      const [runbooksRes, teamsRes] = await Promise.all([
        api.get("/runbooks", { params }),
        api.get("/teams")
      ]);
      setRunbooks(runbooksRes.data?.data?.runbooks || []);
      setTeams(teamsRes.data?.data?.teams || []);
    } catch (err) {
      console.error("Error loading runbooks details:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [search, category]);

  const handleCreateRunbook = async (e) => {
    e.preventDefault();
    if (!title || !content) return;
    try {
      await api.post("/runbooks", {
        title,
        content,
        category: runbookCategory,
        team: team || null
      });
      setTitle("");
      setContent("");
      setTeam("");
      setShowCreateModal(false);
      setMsg({ type: "success", text: "Runbook created successfully!" });
      loadData();
    } catch (err) {
      setMsg({ type: "error", text: err.response?.data?.message || "Failed to create runbook" });
    }
  };

  return (
    <div className="space-y-6 text-left">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-extrabold tracking-tight text-text-primary">
            Ops Runbooks Registry
          </h1>
          <p className="text-text-secondary text-sm mt-1">
            Standard operating procedures, automated checklists, and triage guides
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={loadData}
            className="p-2.5 bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 text-text-secondary hover:text-text-primary rounded-xl border border-border-custom cursor-pointer"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
          <button
            onClick={() => setShowCreateModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-primary hover:bg-primary-hover text-white text-xs font-bold rounded-xl transition-colors cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Create Runbook
          </button>
        </div>
      </div>

      {msg && (
        <div className={`p-4 rounded-2xl text-xs font-semibold border ${msg.type === "success" ? "bg-success/10 border-success/20 text-success" : "bg-danger/10 border-danger/20 text-danger"}`}>
          {msg.text}
        </div>
      )}

      {/* Search & Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="relative">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-text-secondary/40">
            <Search className="h-4 w-4" />
          </span>
          <input
            type="text"
            placeholder="Search runbooks..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="block w-full h-10 pl-9 pr-4 bg-secondary-bg/30 dark:bg-white/[0.03] border border-border-custom focus:border-primary/50 rounded-lg text-xs text-text-primary focus:outline-none"
          />
        </div>

        <div>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="block w-full h-10 px-2.5 bg-surface text-text-primary border border-border-custom rounded-lg text-xs focus:outline-none focus:border-primary/45"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Grid List */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-3">
          {runbooks.length > 0 ? (
            runbooks.map((book) => (
              <div
                key={book._id}
                onClick={() => setSelectedRunbook(book)}
                className={`p-4 border rounded-2xl flex items-center justify-between cursor-pointer transition-all duration-300 ${selectedRunbook?._id === book._id ? "bg-primary/5 border-primary/20 shadow-[0_0_20px_rgba(37,99,255,0.08)]" : "bg-secondary-bg/30 dark:bg-white/[0.01] hover:bg-secondary-bg/60 dark:hover:bg-white/[0.02] border-border-custom"}`}
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-black/5 dark:bg-white/5 border border-border-custom rounded-xl text-text-secondary">
                    <FileText className="h-4 w-4" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-text-primary block">{book.title}</span>
                    <span className="text-[10px] text-text-secondary/60 font-semibold block mt-1">
                      Category: {book.category} • v{book.version}
                    </span>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-text-secondary/40" />
              </div>
            ))
          ) : (
            <div className="text-center py-12 text-text-secondary/60 border border-border-custom rounded-2xl bg-secondary-bg/30 dark:bg-white/[0.01]">
              <BookOpen className="h-8 w-8 mx-auto text-text-secondary/35 mb-2" />
              No Runbooks found. Click "Create Runbook" to build standard triage procedures.
            </div>
          )}
        </div>

        {/* Details Drawer Panel */}
        <div className="glass-panel rounded-2xl p-6 relative min-h-[300px]">
          {selectedRunbook ? (
            <div className="space-y-4">
              <div className="flex justify-between items-start border-b border-border-custom pb-3">
                <div>
                  <h3 className="text-sm font-display font-extrabold text-text-primary">{selectedRunbook.title}</h3>
                  <span className="text-[9px] bg-primary/10 border border-primary/20 text-primary px-2 py-0.5 rounded font-bold uppercase block mt-1 w-max">
                    {selectedRunbook.category} (v{selectedRunbook.version})
                  </span>
                </div>
                <button
                  onClick={() => setSelectedRunbook(null)}
                  className="p-1 hover:bg-black/5 dark:hover:bg-white/5 rounded text-text-secondary hover:text-text-primary cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Triage Procedure Content Render */}
              <div className="space-y-2 text-left">
                <span className="block text-[10px] font-bold text-text-secondary uppercase tracking-wider">
                  Triage Procedure
                </span>
                <div className="p-4 bg-secondary-bg/80 dark:bg-[#030712] border border-border-custom rounded-xl max-h-[350px] overflow-y-auto custom-scrollbar font-mono text-[11px] text-text-primary whitespace-pre-wrap leading-relaxed">
                  {selectedRunbook.content}
                </div>
              </div>

              <div className="text-[10px] text-text-secondary/60 font-semibold pt-2 border-t border-border-custom">
                Author: {selectedRunbook.createdBy?.name || "System SRE"}
              </div>
            </div>
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center text-text-secondary/40 select-none">
              <BookOpen className="h-10 w-10 text-text-secondary/25 mb-2" />
              <span>Select a runbook from the list to view Markdown instructions</span>
            </div>
          )}
        </div>
      </div>

      {/* Create Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="w-full max-w-xl glass-panel rounded-2xl p-6 relative text-left">
            <h3 className="text-lg font-display font-extrabold text-text-primary tracking-tight mb-4">
              Create Ops Runbook
            </h3>
            <form onSubmit={handleCreateRunbook} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-text-secondary mb-1.5 uppercase tracking-wider">
                  Runbook Title
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Restart Production API Pods"
                  className="block w-full h-10 px-3 bg-secondary-bg/30 dark:bg-white/[0.03] border border-border-custom focus:border-primary/50 rounded-lg text-xs text-text-primary focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-text-secondary mb-1.5 uppercase tracking-wider">
                    Category Group
                  </label>
                  <select
                    value={runbookCategory}
                    onChange={(e) => setRunbookCategory(e.target.value)}
                    className="block w-full h-10 px-2.5 bg-surface text-text-primary border border-border-custom rounded-lg text-xs focus:outline-none"
                  >
                    {categories.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-text-secondary mb-1.5 uppercase tracking-wider">
                    Owner Team (Optional)
                  </label>
                  <select
                    value={team}
                    onChange={(e) => setTeam(e.target.value)}
                    className="block w-full h-10 px-2.5 bg-surface text-text-primary border border-border-custom rounded-lg text-xs focus:outline-none"
                  >
                    <option value="">Choose Team...</option>
                    {teams.map((t) => (
                      <option key={t._id} value={t._id}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-text-secondary mb-1.5 uppercase tracking-wider">
                  Checklist Instructions (Markdown supported)
                </label>
                <textarea
                  required
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="# Steps to triagepod failures:&#10;1. Run `kubectl get pods`&#10;2. Check logs of crashed container&#10;3. Run reboot scripts"
                  rows="6"
                  className="w-full bg-surface border border-border-custom focus:border-primary/45 rounded-lg p-2.5 text-xs text-text-primary focus:outline-none leading-relaxed font-mono"
                />
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 py-2 bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 text-text-secondary hover:text-text-primary text-xs font-bold rounded-xl border border-border-custom transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-primary hover:bg-primary-hover text-white text-xs font-bold rounded-xl transition-colors cursor-pointer"
                >
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default RunbooksPage;
