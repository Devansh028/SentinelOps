import React, { useState } from "react";
import api from "../../services/api";
import { FileText, Download, Calendar, Filter, Sparkles, AlertCircle } from "lucide-react";

const ReportsPage = () => {
  const [reportType, setReportType] = useState("incidents");
  const [format, setFormat] = useState("csv");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [severity, setSeverity] = useState("");
  const [status, setStatus] = useState("");
  const [downloading, setDownloading] = useState(false);
  const [msg, setMsg] = useState(null);

  const handleExport = async (e) => {
    e.preventDefault();
    setDownloading(true);
    setMsg(null);

    try {
      const endpoint = format === "pdf" ? "/reports/export/pdf" : "/reports/export/csv";
      const params = {
        type: reportType,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
        severity: severity || undefined,
        status: status || undefined
      };

      const response = await api.get(endpoint, {
        params,
        responseType: "blob"
      });

      // Construct file download payload
      const blobType = format === "pdf" ? "application/pdf" : "text/csv";
      const fileBlob = new Blob([response.data], { type: blobType });
      const downloadUrl = window.URL.createObjectURL(fileBlob);
      
      const fileExtension = format === "pdf" ? "pdf" : "csv";
      const filename = `sentinelops_report_${reportType}_${Date.now()}.${fileExtension}`;
      
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.setAttribute("download", filename);
      document.body.appendChild(link);
      link.click();
      
      // Cleanup
      link.remove();
      window.URL.revokeObjectURL(downloadUrl);

      setMsg({ type: "success", text: `Report successfully generated and downloaded: ${filename}` });
    } catch (err) {
      console.error("Report generation failed:", err);
      setMsg({ type: "error", text: "Failed to compile and stream the requested report. Ensure filters are within limits." });
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="space-y-6 text-left max-w-4xl mx-auto">
      <div>
        <h1 className="text-3xl font-display font-extrabold tracking-tight text-text-primary">
          Operational Reports Builder
        </h1>
        <p className="text-text-secondary text-sm mt-1">
          Export operations metrics, incident histories, team SLA records, and executive summaries
        </p>
      </div>

      {msg && (
        <div className={`p-4 rounded-2xl text-xs font-semibold border ${msg.type === "success" ? "bg-success/10 border-success/20 text-success" : "bg-danger/10 border-danger/20 text-danger"}`}>
          {msg.text}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left config form */}
        <div className="md:col-span-2 glass-panel border border-white/5 rounded-2xl p-6 shadow-xl space-y-6">
          <div className="flex items-center gap-2 border-b border-white/5 pb-3">
            <Filter className="h-4 w-4 text-primary" />
            <h3 className="text-sm font-display font-extrabold uppercase tracking-wider text-text-primary">
              Filter Configuration
            </h3>
          </div>

          <form onSubmit={handleExport} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-text-secondary mb-1.5 uppercase tracking-wider">
                  Report Type / Target
                </label>
                <select
                  value={reportType}
                  onChange={(e) => setReportType(e.target.value)}
                  className="block w-full h-10 px-2.5 bg-surface text-text-primary border border-white/5 rounded-lg text-xs focus:outline-none focus:border-primary/45"
                >
                  <option value="incidents">Incidents & Alert Logs</option>
                  <option value="sla">SLA Compliance Logs</option>
                  <option value="escalation">Escalation Policy History</option>
                  <option value="teams">Team Performance Metrics</option>
                  <option value="users">User Operations Activity</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-text-secondary mb-1.5 uppercase tracking-wider">
                  Output Format
                </label>
                <select
                  value={format}
                  onChange={(e) => setFormat(e.target.value)}
                  className="block w-full h-10 px-2.5 bg-surface text-text-primary border border-white/5 rounded-lg text-xs focus:outline-none focus:border-primary/45"
                >
                  <option value="csv">Standard CSV Table Spreadsheet</option>
                  <option value="pdf">Executive PDF Document</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-text-secondary mb-1.5 uppercase tracking-wider">
                  Start Date (From)
                </label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="block w-full h-10 px-3 bg-white/[0.03] border border-white/[0.08] focus:border-primary/50 rounded-lg text-xs text-text-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-text-secondary mb-1.5 uppercase tracking-wider">
                  End Date (To)
                </label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="block w-full h-10 px-3 bg-white/[0.03] border border-white/[0.08] focus:border-primary/50 rounded-lg text-xs text-text-primary focus:outline-none"
                />
              </div>
            </div>

            {reportType === "incidents" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-text-secondary mb-1.5 uppercase tracking-wider">
                    Severity Filter
                  </label>
                  <select
                    value={severity}
                    onChange={(e) => setSeverity(e.target.value)}
                    className="block w-full h-10 px-2.5 bg-surface text-text-primary border border-white/5 rounded-lg text-xs focus:outline-none focus:border-primary/45"
                  >
                    <option value="">All Severities</option>
                    <option value="P1">P1 (Critical)</option>
                    <option value="P2">P2 (Major)</option>
                    <option value="P3">P3 (Minor)</option>
                    <option value="P4">P4 (Trivial)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-text-secondary mb-1.5 uppercase tracking-wider">
                    Incident Status
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="block w-full h-10 px-2.5 bg-surface text-text-primary border border-white/5 rounded-lg text-xs focus:outline-none focus:border-primary/45"
                  >
                    <option value="">All Statuses</option>
                    <option value="Triggered">Triggered</option>
                    <option value="Acknowledged">Acknowledged</option>
                    <option value="Investigating">Investigating</option>
                    <option value="Resolved">Resolved</option>
                    <option value="Closed">Closed</option>
                  </select>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={downloading}
              className="w-full py-3 bg-primary hover:bg-primary-hover disabled:bg-primary/50 text-white rounded-xl font-semibold text-xs tracking-wider uppercase transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-[0_0_12px_rgba(37,99,255,0.25)]"
            >
              <Download className="h-4 w-4" />
              <span>{downloading ? "Compiling Report..." : "Generate & Download"}</span>
            </button>
          </form>
        </div>

        {/* Right Info panels */}
        <div className="space-y-6">
          <div className="glass-panel border border-white/5 rounded-2xl p-5 shadow-xl space-y-4">
            <h4 className="text-xs font-bold text-text-primary uppercase flex items-center gap-1.5 border-b border-white/5 pb-2">
              <Calendar className="h-4 w-4 text-primary" /> Preset Ranges
            </h4>
            <div className="space-y-2">
              <button
                onClick={() => {
                  const now = new Date();
                  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                  setStartDate(sevenDaysAgo.toISOString().split("T")[0]);
                  setEndDate(now.toISOString().split("T")[0]);
                }}
                className="w-full text-left p-2.5 bg-white/5 hover:bg-white/10 rounded-lg text-xs text-text-primary border border-white/5 cursor-pointer font-semibold transition-colors"
              >
                Last 7 Days
              </button>

              <button
                onClick={() => {
                  const now = new Date();
                  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
                  setStartDate(thirtyDaysAgo.toISOString().split("T")[0]);
                  setEndDate(now.toISOString().split("T")[0]);
                }}
                className="w-full text-left p-2.5 bg-white/5 hover:bg-white/10 rounded-lg text-xs text-text-primary border border-white/5 cursor-pointer font-semibold transition-colors"
              >
                Last 30 Days
              </button>
            </div>
          </div>

          <div className="glass-panel border border-white/5 rounded-2xl p-5 shadow-xl bg-gradient-to-b from-white/[0.01] to-transparent space-y-3">
            <h4 className="text-xs font-bold text-text-primary uppercase flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 text-primary" /> Enterprise Reporting
            </h4>
            <p className="text-xs text-text-secondary leading-relaxed">
              Reports compile telemetry logs, team shift swaps, SLA audit compliance data, and system availability. 
              PDFs are generated on the server as printable Executive Summaries.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportsPage;
