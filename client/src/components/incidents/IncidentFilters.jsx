import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setFilters, resetFilters } from "../../redux/slices/incidentSlice";
import api from "../../services/api";
import { Search, RotateCcw, Calendar } from "lucide-react";

const IncidentFilters = () => {
  const dispatch = useDispatch();
  const filters = useSelector((state) => state.incidents.filters);
  const userRole = useSelector((state) => state.auth.user?.role);

  const [teams, setTeams] = useState([]);
  const [users, setUsers] = useState([]);
  const [searchVal, setSearchVal] = useState(filters.search);

  // Debounce search value
  useEffect(() => {
    const handler = setTimeout(() => {
      dispatch(setFilters({ search: searchVal }));
    }, 300);

    return () => clearTimeout(handler);
  }, [searchVal, dispatch]);

  // Sync searchVal with global filter resets
  useEffect(() => {
    setSearchVal(filters.search);
  }, [filters.search]);

  // Load teams and users for filters
  useEffect(() => {
    const loadFilterOptions = async () => {
      try {
        const teamsRes = await api.get("/teams?limit=100");
        if (teamsRes.data?.success) {
          const loadedTeams = teamsRes.data.data.teams || [];
          setTeams(loadedTeams);

          // Extract unique members from all teams
          const uniqueUsersMap = new Map();
          loadedTeams.forEach((team) => {
            if (team.members && Array.isArray(team.members)) {
              team.members.forEach((member) => {
                if (member && member._id) {
                  uniqueUsersMap.set(member._id, member);
                }
              });
            }
            if (team.teamLead && team.teamLead._id) {
              uniqueUsersMap.set(team.teamLead._id, team.teamLead);
            }
          });

          // Also attempt to get full users list if role permits (Admin/Manager)
          if (["Admin", "Manager"].includes(userRole)) {
            try {
              const usersRes = await api.get("/users?limit=100");
              if (usersRes.data?.success) {
                const fullUsers = usersRes.data.data.users || [];
                fullUsers.forEach((u) => uniqueUsersMap.set(u._id, u));
              }
            } catch (err) {
              console.warn("Full users fetch failed for filter options, using team members fallback.");
            }
          }

          setUsers(Array.from(uniqueUsersMap.values()));
        }
      } catch (err) {
        console.error("Error loading filter options:", err);
      }
    };

    loadFilterOptions();
  }, [userRole]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    dispatch(setFilters({ [name]: value }));
  };

  const handleReset = () => {
    setSearchVal("");
    dispatch(resetFilters());
  };

  return (
    <div className="w-full glass-panel rounded-2xl p-5 border border-white/5 space-y-4">
      {/* First Row: Search, Reset */}
      <div className="flex flex-col md:flex-row md:items-center gap-4">
        {/* Search Bar */}
        <div className="relative flex-1">
          <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-text-secondary/60">
            <Search className="h-4 w-4" />
          </span>
          <input
            type="text"
            placeholder="Search by ID, title, description or tags..."
            value={searchVal}
            onChange={(e) => setSearchVal(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-surface border border-white/5 focus:border-primary/40 text-sm text-text-primary placeholder-text-secondary/40 rounded-xl focus:outline-none focus:ring-1 focus:ring-primary/20 backdrop-blur-md transition-all duration-300"
          />
        </div>

        {/* Clear Filters */}
        <button
          onClick={handleReset}
          className="flex items-center justify-center gap-2 px-4 py-2.5 bg-white/5 hover:bg-white/10 hover:text-text-primary text-text-secondary text-xs font-semibold rounded-xl border border-white/5 transition-all duration-300 cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset Filters
        </button>
      </div>

      {/* Second Row: Dropdowns and Dates */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {/* Severity */}
        <div className="space-y-1">
          <label className="text-[10px] uppercase font-bold tracking-wider text-text-secondary">Severity</label>
          <select
            name="severity"
            value={filters.severity}
            onChange={handleChange}
            className="w-full bg-surface text-text-primary border border-white/5 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-primary/40 cursor-pointer"
          >
            <option value="">All Severities</option>
            <option value="P1">P1 - Critical</option>
            <option value="P2">P2 - Major</option>
            <option value="P3">P3 - Minor</option>
            <option value="P4">P4 - Low</option>
          </select>
        </div>

        {/* Status */}
        <div className="space-y-1">
          <label className="text-[10px] uppercase font-bold tracking-wider text-text-secondary">Status</label>
          <select
            name="status"
            value={filters.status}
            onChange={handleChange}
            className="w-full bg-surface text-text-primary border border-white/5 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-primary/40 cursor-pointer"
          >
            <option value="">All Statuses</option>
            <option value="Triggered">Triggered</option>
            <option value="Acknowledged">Acknowledged</option>
            <option value="Investigating">Investigating</option>
            <option value="Resolved">Resolved</option>
            <option value="Closed">Closed</option>
          </select>
        </div>

        {/* Team */}
        <div className="space-y-1">
          <label className="text-[10px] uppercase font-bold tracking-wider text-text-secondary">Team</label>
          <select
            name="team"
            value={filters.team}
            onChange={handleChange}
            className="w-full bg-surface text-text-primary border border-white/5 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-primary/40 cursor-pointer"
          >
            <option value="">All Teams</option>
            {teams.map((t) => (
              <option key={t._id} value={t._id}>
                {t.name}
              </option>
            ))}
          </select>
        </div>

        {/* Assigned User */}
        <div className="space-y-1">
          <label className="text-[10px] uppercase font-bold tracking-wider text-text-secondary">Assignee</label>
          <select
            name="assignedTo"
            value={filters.assignedTo}
            onChange={handleChange}
            className="w-full bg-surface text-text-primary border border-white/5 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-primary/40 cursor-pointer"
          >
            <option value="">All Assignees</option>
            {users.map((u) => (
              <option key={u._id} value={u._id}>
                {u.name}
              </option>
            ))}
          </select>
        </div>

        {/* Start Date */}
        <div className="space-y-1">
          <label className="text-[10px] uppercase font-bold tracking-wider text-text-secondary">From Date</label>
          <div className="relative">
            <input
              type="date"
              name="startDate"
              value={filters.startDate}
              onChange={handleChange}
              className="w-full bg-surface text-text-primary border border-white/5 rounded-xl pl-3 pr-2 py-2 text-xs focus:outline-none focus:border-primary/40 cursor-pointer text-left"
            />
          </div>
        </div>

        {/* End Date */}
        <div className="space-y-1">
          <label className="text-[10px] uppercase font-bold tracking-wider text-text-secondary">To Date</label>
          <div className="relative">
            <input
              type="date"
              name="endDate"
              value={filters.endDate}
              onChange={handleChange}
              className="w-full bg-surface text-text-primary border border-white/5 rounded-xl pl-3 pr-2 py-2 text-xs focus:outline-none focus:border-primary/40 cursor-pointer text-left"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default IncidentFilters;
