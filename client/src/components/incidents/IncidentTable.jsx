import React, { useState } from "react";
import { Link } from "react-router-dom";
import SeverityBadge from "../ui/SeverityBadge";
import StatusBadge from "../ui/StatusBadge";
import EmptyState from "../ui/EmptyState";
import { AlertTriangle, ChevronRight, Eye, ArrowUpDown, ArrowUp, ArrowDown, CheckSquare, Square, Download, Trash2, FileSpreadsheet } from "lucide-react";

const IncidentTable = ({ incidents = [] }) => {
  const [selectedIds, setSelectedIds] = useState([]);
  const [sortField, setSortField] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState("desc");

  if (incidents.length === 0) {
    return (
      <EmptyState
        icon={AlertTriangle}
        title="No Incidents Found"
        description="We couldn't find any incidents matching your active filters. Try resetting them or creating a new incident."
      />
    );
  }

  const formatId = (id) => {
    if (!id) return "N/A";
    return `#INC-${id.substring(id.length - 6).toUpperCase()}`;
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "N/A";
    return new Date(dateStr).toLocaleString([], {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  const handleSelectAll = () => {
    if (selectedIds.length === incidents.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(incidents.map((i) => i._id));
    }
  };

  const handleSelectRow = (id) => {
    if (selectedIds.includes(id)) {
      setSelectedIds((prev) => prev.filter((item) => item !== id));
    } else {
      setSelectedIds((prev) => [...prev, id]);
    }
  };

  const handleSort = (field) => {
    if (sortField === field) {
      setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortOrder("asc");
    }
  };

  const renderSortIcon = (field) => {
    if (sortField !== field) return <ArrowUpDown className="h-3 w-3 text-text-secondary/40" />;
    return sortOrder === "asc" ? (
      <ArrowUp className="h-3 w-3 text-primary" />
    ) : (
      <ArrowDown className="h-3 w-3 text-primary" />
    );
  };

  // Sort incidents locally for client visualization responsiveness
  const sortedIncidents = [...incidents].sort((a, b) => {
    let valA = a[sortField];
    let valB = b[sortField];

    if (sortField === "id_formatted") {
      valA = formatId(a._id);
      valB = formatId(b._id);
    } else if (sortField === "team") {
      valA = a.team?.name || "";
      valB = b.team?.name || "";
    } else if (sortField === "assignedTo") {
      valA = a.assignedTo?.name || "";
      valB = b.assignedTo?.name || "";
    }

    if (valA < valB) return sortOrder === "asc" ? -1 : 1;
    if (valA > valB) return sortOrder === "asc" ? 1 : -1;
    return 0;
  });

  return (
    <div className="w-full space-y-4">
      {/* Bulk Action Header bar */}
      {selectedIds.length > 0 && (
        <div className="flex items-center justify-between p-4 bg-primary/10 border border-primary/20 rounded-xl animate-in fade-in slide-in-from-top-1 duration-200">
          <div className="flex items-center gap-2">
            <CheckSquare className="h-4.5 w-4.5 text-primary" />
            <span className="text-xs font-bold text-text-primary">
              {selectedIds.length} incidents selected
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={() => alert(`Exporting ${selectedIds.length} rows to CSV...`)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-secondary-bg hover:bg-white/5 border border-border-custom hover:border-primary/20 text-text-secondary hover:text-text-primary rounded-xl text-[11px] font-bold transition-all cursor-pointer"
            >
              <FileSpreadsheet className="h-3.5 w-3.5" />
              <span>Export CSV</span>
            </button>
            <button 
              onClick={() => alert(`Closing selected ${selectedIds.length} incidents...`)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-danger/10 hover:bg-danger/15 border border-danger/25 text-danger rounded-xl text-[11px] font-bold transition-all cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Batch Close</span>
            </button>
          </div>
        </div>
      )}

      {/* Main Table Container */}
      <div className="w-full glass-panel rounded-2xl border border-white/5 overflow-hidden shadow-2xl">
        <div className="overflow-x-auto max-h-[60vh] custom-scrollbar">
          <table className="w-full text-left border-collapse">
            <thead className="sticky top-0 bg-[#071021] z-10 shadow-[0_2px_10px_rgba(0,0,0,0.15)]">
              <tr className="border-b border-white/5 text-text-secondary text-[10px] font-bold uppercase tracking-wider">
                <th className="py-4 px-6 w-12 select-none">
                  <button onClick={handleSelectAll} className="p-1 hover:bg-white/5 rounded-md text-text-secondary cursor-pointer">
                    {selectedIds.length === incidents.length ? (
                      <CheckSquare className="h-4 w-4 text-primary" />
                    ) : (
                      <Square className="h-4 w-4" />
                    )}
                  </button>
                </th>
                <th className="py-4 px-6 cursor-pointer hover:text-text-primary transition-colors select-none" onClick={() => handleSort("id_formatted")}>
                  <div className="flex items-center gap-1.5">
                    <span>Incident ID</span>
                    {renderSortIcon("id_formatted")}
                  </div>
                </th>
                <th className="py-4 px-6 cursor-pointer hover:text-text-primary transition-colors select-none" onClick={() => handleSort("title")}>
                  <div className="flex items-center gap-1.5">
                    <span>Title</span>
                    {renderSortIcon("title")}
                  </div>
                </th>
                <th className="py-4 px-6 cursor-pointer hover:text-text-primary transition-colors select-none" onClick={() => handleSort("severity")}>
                  <div className="flex items-center gap-1.5">
                    <span>Severity</span>
                    {renderSortIcon("severity")}
                  </div>
                </th>
                <th className="py-4 px-6 cursor-pointer hover:text-text-primary transition-colors select-none" onClick={() => handleSort("status")}>
                  <div className="flex items-center gap-1.5">
                    <span>Status</span>
                    {renderSortIcon("status")}
                  </div>
                </th>
                <th className="py-4 px-6 cursor-pointer hover:text-text-primary transition-colors select-none" onClick={() => handleSort("team")}>
                  <div className="flex items-center gap-1.5">
                    <span>Team</span>
                    {renderSortIcon("team")}
                  </div>
                </th>
                <th className="py-4 px-6 cursor-pointer hover:text-text-primary transition-colors select-none" onClick={() => handleSort("assignedTo")}>
                  <div className="flex items-center gap-1.5">
                    <span>Assigned To</span>
                    {renderSortIcon("assignedTo")}
                  </div>
                </th>
                <th className="py-4 px-6 cursor-pointer hover:text-text-primary transition-colors select-none" onClick={() => handleSort("createdAt")}>
                  <div className="flex items-center gap-1.5">
                    <span>Created At</span>
                    {renderSortIcon("createdAt")}
                  </div>
                </th>
                <th className="py-4 px-6 text-right select-none">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-sm">
              {sortedIncidents.map((inc) => {
                const isSelected = selectedIds.includes(inc._id);
                return (
                  <tr
                    key={inc._id}
                    className={`group transition-colors duration-200 ${
                      isSelected 
                        ? "bg-primary/5 hover:bg-primary/10" 
                        : "hover:bg-white/[0.02]"
                    }`}
                  >
                    {/* Checkbox select */}
                    <td className="py-4 px-6 select-none">
                      <button onClick={() => handleSelectRow(inc._id)} className="p-1 hover:bg-white/5 rounded-md text-text-secondary cursor-pointer">
                        {isSelected ? (
                          <CheckSquare className="h-4 w-4 text-primary" />
                        ) : (
                          <Square className="h-4 w-4" />
                        )}
                      </button>
                    </td>
                    {/* ID */}
                    <td className="py-4 px-6 font-mono text-xs font-semibold text-text-secondary">
                      {formatId(inc._id)}
                    </td>
                    {/* Title */}
                    <td className="py-4 px-6">
                      <div className="font-semibold text-text-primary group-hover:text-primary transition-colors cursor-pointer">
                        <Link to={`/incidents/${inc._id}`}>{inc.title}</Link>
                      </div>
                      {inc.affectedServices && inc.affectedServices.length > 0 && (
                        <div className="flex gap-1.5 mt-1 flex-wrap">
                          {inc.affectedServices.map((svc) => (
                            <span key={svc} className="text-[10px] px-1.5 py-0.2 bg-white/5 border border-white/5 rounded text-text-secondary/80">
                              {svc}
                            </span>
                          ))}
                        </div>
                      )}
                    </td>
                    {/* Severity */}
                    <td className="py-4 px-6">
                      <SeverityBadge severity={inc.severity} />
                    </td>
                    {/* Status */}
                    <td className="py-4 px-6">
                      <StatusBadge status={inc.status} />
                    </td>
                    {/* Team */}
                    <td className="py-4 px-6 text-text-secondary font-medium">
                      {inc.team?.name || "Global / Infrastructure"}
                    </td>
                    {/* Assignee */}
                    <td className="py-4 px-6">
                      {inc.assignedTo ? (
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-primary/10 border border-primary/20 text-primary flex items-center justify-center font-bold text-[10px]">
                            {inc.assignedTo.name[0].toUpperCase()}
                          </div>
                          <span className="text-text-primary font-medium">{inc.assignedTo.name}</span>
                        </div>
                      ) : (
                        <span className="text-text-secondary/50 italic text-xs">Unassigned</span>
                      )}
                    </td>
                    {/* Created At */}
                    <td className="py-4 px-6 text-text-secondary text-xs">
                      {formatDate(inc.createdAt)}
                    </td>
                    {/* Actions */}
                    <td className="py-4 px-6 text-right">
                      <Link
                        to={`/incidents/${inc._id}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/5 hover:bg-primary/10 border border-white/5 hover:border-primary/20 text-text-secondary hover:text-primary rounded-xl text-xs font-bold transition-all duration-300 cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>View</span>
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default IncidentTable;
