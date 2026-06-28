import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { fetchIncidents } from "../../redux/slices/incidentSlice";
import { getSocket } from "../../sockets";
import IncidentFilters from "../../components/incidents/IncidentFilters";
import IncidentTable from "../../components/incidents/IncidentTable";
import { AlertCircle, Plus, ChevronLeft, ChevronRight, RefreshCw } from "lucide-react";

const IncidentsPage = () => {
  const dispatch = useDispatch();
  
  const { incidents, loading, error, pagination, filters } = useSelector((state) => state.incidents);
  const user = useSelector((state) => state.auth.user);
  
  const [currentPage, setCurrentPage] = useState(1);
  const limit = 10;

  const loadData = () => {
    dispatch(fetchIncidents({ page: currentPage, limit, filters }));
  };

  // Fetch when filters or page change
  useEffect(() => {
    loadData();
  }, [dispatch, currentPage, filters]);

  // Hook up Socket.IO listeners to refresh incident feeds live
  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    const handleRefresh = (data) => {
      console.log("[IncidentsFeed] Live update received, reloading incidents list...", data);
      loadData();
    };

    socket.on("incident:created", handleRefresh);
    socket.on("incident:assigned", handleRefresh);
    socket.on("incident:acknowledged", handleRefresh);
    socket.on("incident:resolved", handleRefresh);
    socket.on("incident:closed", handleRefresh);
    socket.on("incident:updated", handleRefresh);

    return () => {
      socket.off("incident:created", handleRefresh);
      socket.off("incident:assigned", handleRefresh);
      socket.off("incident:acknowledged", handleRefresh);
      socket.off("incident:resolved", handleRefresh);
      socket.off("incident:closed", handleRefresh);
      socket.off("incident:updated", handleRefresh);
    };
  }, [currentPage, filters]);

  const handlePrevPage = () => {
    if (currentPage > 1) {
      setCurrentPage((prev) => prev - 1);
    }
  };

  const handleNextPage = () => {
    if (currentPage < pagination.pages) {
      setCurrentPage((prev) => prev + 1);
    }
  };

  const canCreate = ["Admin", "Manager", "OnCallEngineer"].includes(user?.role);

  return (
    <div className="space-y-6">
      
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-extrabold tracking-tight text-text-primary">
            Incidents Command Center
          </h1>
          <p className="text-text-secondary text-sm mt-1">
            Real-time operations dashboard and live incident timeline response logs
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Manual Refresh */}
          <button
            onClick={loadData}
            disabled={loading}
            className="p-2.5 bg-white/5 hover:bg-white/10 text-text-secondary hover:text-text-primary rounded-xl border border-white/5 transition-colors cursor-pointer"
            title="Refresh Feed"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin text-primary" : ""}`} />
          </button>

          {canCreate && (
            <Link
              to="/incidents/create"
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-danger hover:bg-danger/80 text-white text-xs font-bold rounded-xl transition-all duration-300 shadow-[0_0_15px_rgba(239,68,68,0.2)] hover:shadow-[0_0_20px_rgba(239,68,68,0.3)] cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              Trigger Incident
            </Link>
          )}
        </div>
      </div>

      {/* Error alert banner */}
      {error && (
        <div className="px-4 py-3 bg-danger/10 border border-danger/25 text-danger text-xs rounded-xl flex items-center gap-2.5 text-left">
          <AlertCircle className="h-4 w-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Filter panel */}
      <IncidentFilters />

      {/* Table grid */}
      <div className="relative">
        {loading && (
          <div className="absolute inset-0 bg-background/30 backdrop-blur-[1px] flex items-center justify-center rounded-2xl z-10">
            <RefreshCw className="h-8 w-8 text-primary animate-spin" />
          </div>
        )}
        <IncidentTable incidents={incidents} />
      </div>

      {/* Pagination panel */}
      {pagination.pages > 1 && (
        <div className="flex items-center justify-between px-2 py-4 border-t border-white/5">
          <span className="text-xs text-text-secondary font-medium">
            Showing Page <span className="text-text-primary font-bold">{pagination.page}</span> of{" "}
            <span className="text-text-primary font-bold">{pagination.pages}</span> ({pagination.total} total)
          </span>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrevPage}
              disabled={currentPage === 1 || loading}
              className="p-2 bg-white/5 hover:bg-white/10 text-text-secondary hover:text-text-primary disabled:opacity-30 disabled:cursor-not-allowed rounded-xl border border-white/5 transition-colors cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onClick={handleNextPage}
              disabled={currentPage === pagination.pages || loading}
              className="p-2 bg-white/5 hover:bg-white/10 text-text-secondary hover:text-text-primary disabled:opacity-30 disabled:cursor-not-allowed rounded-xl border border-white/5 transition-colors cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

    </div>
  );
};

export default IncidentsPage;
