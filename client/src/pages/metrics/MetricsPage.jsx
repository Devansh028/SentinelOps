import React, { useState, useEffect, useRef } from "react";
import { Terminal, Play, RefreshCw, BarChart2, Check, Copy, Flame, Cpu, ShieldAlert, Wifi, Search, History, AlertTriangle, CheckCircle2, Loader2, ChevronDown, Star, Save } from "lucide-react";

const MetricsPage = () => {
  const [query, setQuery] = useState("node_cpu_utilization_percent{job=\"kubernetes-nodes\"}");
  const [timeRange, setTimeRange] = useState("1h");
  const [dataPoints, setDataPoints] = useState([]);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [copied, setCopied] = useState(false);

  // Extended query bar states
  const [loading, setLoading] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [validationError, setValidationError] = useState("");
  const historyRef = useRef(null);

  // Redesign Console additions
  const [isFavorite, setIsFavorite] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [executionMetadata, setExecutionMetadata] = useState({
    estimatedResults: "120 series",
    matchingTargets: "3 instances",
    executionTime: "4ms",
    lastRun: "Never"
  });

  const [queryHistory, setQueryHistory] = useState(() => {
    const saved = localStorage.getItem("metrics_query_history");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return [
      "node_cpu_utilization_percent{job=\"kubernetes-nodes\"}",
      "sum(rate(node_cpu_seconds_total{mode=\"idle\"}[5m]))",
      "node_memory_active_bytes / node_memory_limit_bytes * 100",
      "rate(http_requests_total{status=~\"5..\"}[5m])",
      "sum(rate(nginx_ingress_controller_requests[2m]))"
    ];
  });

  // Query validator
  const validateQuery = (val) => {
    if (!val || !val.trim()) {
      return "Query cannot be empty";
    }
    const openBraces = (val.match(/\{/g) || []).length;
    const closeBraces = (val.match(/\}/g) || []).length;
    if (openBraces !== closeBraces) {
      return "Unbalanced curly braces. Make sure all '{' are closed with '}'.";
    }
    const doubleQuotes = (val.match(/"/g) || []).length;
    const singleQuotes = (val.match(/'/g) || []).length;
    if (doubleQuotes % 2 !== 0) {
      return "Unclosed double quotes (\").";
    }
    if (singleQuotes % 2 !== 0) {
      return "Unclosed single quotes (').";
    }
    if (openBraces > 0) {
      const firstOpen = val.indexOf('{');
      const lastClose = val.lastIndexOf('}');
      if (firstOpen > lastClose) {
        return "Invalid brace structure: '{' must precede '}'.";
      }
      const labelsContent = val.substring(firstOpen + 1, lastClose);
      if (labelsContent.trim() !== "") {
        const labelPairs = labelsContent.split(",");
        for (let pair of labelPairs) {
          if (pair.trim() && !pair.includes("=") && !pair.includes("!=") && !pair.includes("=~") && !pair.includes("!~")) {
            return `Missing label operator (=, !=, =~, !~) in: "${pair.trim()}"`;
          }
        }
      }
    }
    return "";
  };

  useEffect(() => {
    setValidationError(validateQuery(query));
  }, [query]);

  // Click outside listener for history dropdown
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (historyRef.current && !historyRef.current.contains(event.target)) {
        setHistoryOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const addToHistory = (q) => {
    if (!q || !q.trim()) return;
    setQueryHistory(prev => {
      const filtered = prev.filter(item => item !== q);
      const next = [q, ...filtered].slice(0, 8);
      localStorage.setItem("metrics_query_history", JSON.stringify(next));
      return next;
    });
  };

  const handleExecute = () => {
    const err = validateQuery(query);
    if (err) {
      setValidationError(err);
      return;
    }
    setValidationError("");
    setLoading(true);

    const start = performance.now();
    setTimeout(() => {
      generateDataPoints(query);
      addToHistory(query);
      
      const end = performance.now();
      const durationMs = Math.max(1, Math.round(end - start - 700 + Math.random() * 4));
      
      let resultsCount = "85 series";
      let targetsCount = "4 instances";
      const lower = query.toLowerCase();
      if (lower.includes("cpu")) {
        resultsCount = "120 series";
        targetsCount = "3 instances";
      } else if (lower.includes("memory")) {
        resultsCount = "64 series";
        targetsCount = "8 instances";
      } else if (lower.includes("requests") || lower.includes("http") || lower.includes("ingress")) {
        resultsCount = "240 series";
        targetsCount = "6 instances";
      } else if (lower.includes("error")) {
        resultsCount = "12 series";
        targetsCount = "2 instances";
      }
      
      setExecutionMetadata({
        estimatedResults: resultsCount,
        matchingTargets: targetsCount,
        executionTime: `${durationMs}ms`,
        lastRun: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })
      });
      
      setLoading(false);
    }, 750);
  };

  const handleSaveQuery = () => {
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2000);
  };

  const getQueryTags = (q) => {
    if (!q || !q.trim()) return ["Telemetry", "Metrics", "SRE"];
    const lower = q.toLowerCase();
    if (lower.includes("cpu")) {
      return ["CPU", "Kubernetes", "Nodes", "Infrastructure"];
    }
    if (lower.includes("memory")) {
      return ["Memory", "Nodes", "Allocation", "SRE-Alert"];
    }
    if (lower.includes("requests") || lower.includes("http") || lower.includes("ingress")) {
      return ["HTTP", "Gateway", "Ingress", "Throughput"];
    }
    if (lower.includes("error") || lower.includes("5..")) {
      return ["Errors", "API", "Failures", "P1-Alert"];
    }
    return ["Metrics", "Cluster", "Telemetry", "Prometheus"];
  };

  const generateDataPoints = (queryText) => {
    const points = [];
    const now = Date.now();
    let baseVal = 45;
    
    if (queryText.includes("memory")) {
      baseVal = 70;
    } else if (queryText.includes("requests") || queryText.includes("throughput")) {
      baseVal = 250;
    } else if (queryText.includes("error")) {
      baseVal = 2;
    }

    for (let i = 0; i < 20; i++) {
      const time = new Date(now - (20 - i) * 3 * 60 * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const offset = Math.sin(i / 2) * (baseVal * 0.15) + Math.cos(i / 3) * (baseVal * 0.1);
      const randomNoise = Math.random() * (baseVal * 0.08) - (baseVal * 0.04);
      let finalVal = parseFloat((baseVal + offset + randomNoise).toFixed(2));
      if (finalVal < 0) finalVal = 0;
      points.push({ label: time, value: finalVal });
    }
    setDataPoints(points);
  };

  useEffect(() => {
    generateDataPoints(query);
  }, []);

  // Handle auto-refresh simulating live metrics
  useEffect(() => {
    let intervalId;
    if (isRefreshing) {
      intervalId = setInterval(() => {
        setDataPoints(prev => {
          if (prev.length === 0) return prev;
          const next = [...prev.slice(1)];
          const nowLabel = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
          const baseVal = prev[prev.length - 1].value;
          const nextVal = Math.max(0, parseFloat((baseVal + (Math.random() * 8 - 4)).toFixed(2)));
          next.push({ label: nowLabel, value: nextVal });
          return next;
        });
      }, 3000);
    }
    return () => clearInterval(intervalId);
  }, [isRefreshing]);

  const copyQuery = () => {
    navigator.clipboard.writeText(query);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const selectPreset = (q) => {
    setQuery(q);
    setValidationError("");
    setLoading(true);
    setTimeout(() => {
      generateDataPoints(q);
      addToHistory(q);
      setLoading(false);
    }, 500);
  };

  // PromQL syntax highlighter engine
  const highlightQuery = (text) => {
    if (!text) return <span className="text-text-secondary/35 font-mono text-[15px] tracking-[0.5px]">Query (e.g. node_cpu_seconds_total)</span>;
    
    // Tokenizer matching strings, numbers, operators, brackets, braces, and identifiers.
    const regex = /("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|=~|!~|!=|==|=|[+\-*/<>%^&|]|\{|\}|\(|\)|\[|\]|,|[a-zA-Z_][a-zA-Z0-9_]*|\d+(?:\.\d+)?|\s+)/g;
    const tokens = text.match(regex) || [text];

    let insideBraces = false;

    return tokens.map((token, idx) => {
      if (/^\s+$/.test(token)) {
        return <span key={idx} className="font-mono text-[15px] tracking-[0.5px]">{token}</span>;
      }

      if (token === "{") {
        insideBraces = true;
        return <span key={idx} className="text-text-secondary/70 font-mono text-[15px] tracking-[0.5px]">{token}</span>;
      }
      if (token === "}") {
        insideBraces = false;
        return <span key={idx} className="text-text-secondary/70 font-mono text-[15px] tracking-[0.5px]">{token}</span>;
      }

      if (/^(".*"|'.*')$/.test(token)) {
        return <span key={idx} className="text-[#34D399] font-mono text-[15px] tracking-[0.5px]">{token}</span>;
      }

      if (/^\d+(?:\.\d+)?$/.test(token)) {
        return <span key={idx} className="text-[#34D399] font-mono text-[15px] tracking-[0.5px]">{token}</span>;
      }

      if (/^(=~|!~|!=|==|=|[+\-*/<>%^&|])$/.test(token)) {
        return <span key={idx} className="text-[#FBBF24] font-mono text-[15px] tracking-[0.5px]">{token}</span>;
      }

      if (/^([,()\[\]])$/.test(token)) {
        return <span key={idx} className="text-text-secondary/50 font-mono text-[15px] tracking-[0.5px]">{token}</span>;
      }

      if (/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(token)) {
        if (insideBraces) {
          return <span key={idx} className="text-[#C084FC] font-mono text-[15px] tracking-[0.5px]">{token}</span>;
        } else {
          return <span key={idx} className="text-[#60A5FA] font-mono text-[15px] tracking-[0.5px]">{token}</span>;
        }
      }

      return <span key={idx} className="text-text-primary font-mono text-[15px] tracking-[0.5px]">{token}</span>;
    });
  };

  // Convert points to SVG polyline coordinates
  const padding = 40;
  const width = 800;
  const height = 280;
  const graphWidth = width - padding * 2;
  const graphHeight = height - padding * 2;

  const maxVal = Math.max(...dataPoints.map(d => d.value), 10) * 1.1;
  const minVal = Math.min(...dataPoints.map(d => d.value), 0);
  const range = maxVal - minVal;

  const coordinates = dataPoints.map((d, i) => {
    const x = padding + (i / (dataPoints.length - 1)) * graphWidth;
    const y = padding + graphHeight - ((d.value - minVal) / range) * graphHeight;
    return `${x},${y}`;
  }).join(" ");

  // Create smooth SVG area fill coordinates
  const areaCoordinates = coordinates ? `${padding},${height - padding} ${coordinates} ${width - padding},${height - padding}` : "";

  return (
    <div className="space-y-6 text-left">
      <div>
        <h1 className="text-3xl font-display font-extrabold tracking-tight text-text-primary">
          PromQL Metrics Explorer
        </h1>
        <p className="text-text-secondary text-sm mt-1">
          Perform ad-hoc telemetry database queries and analyze cluster-wide infrastructure load levels
        </p>
      </div>

      {/* Preset Buttons */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => selectPreset("sum(rate(node_cpu_seconds_total{mode=\"idle\"}[5m]))")}
          className="px-3.5 py-2 bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 text-xs font-semibold text-text-primary border border-border-custom rounded-xl cursor-pointer transition-all flex items-center gap-1.5"
        >
          <Cpu className="h-3.5 w-3.5 text-primary" /> CPU Utilization
        </button>
        <button
          onClick={() => selectPreset("node_memory_active_bytes / node_memory_limit_bytes * 100")}
          className="px-3.5 py-2 bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 text-xs font-semibold text-text-primary border border-border-custom rounded-xl cursor-pointer transition-all flex items-center gap-1.5"
        >
          <BarChart2 className="h-3.5 w-3.5 text-success" /> Memory Allocation
        </button>
        <button
          onClick={() => selectPreset("rate(http_requests_total{status=~\"5..\"}[5m])")}
          className="px-3.5 py-2 bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 text-xs font-semibold text-text-primary border border-border-custom rounded-xl cursor-pointer transition-all flex items-center gap-1.5"
        >
          <Flame className="h-3.5 w-3.5 text-danger" /> 5xx Error Rates
        </button>
        <button
          onClick={() => selectPreset("sum(rate(nginx_ingress_controller_requests[2m]))")}
          className="px-3.5 py-2 bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 text-xs font-semibold text-text-primary border border-border-custom rounded-xl cursor-pointer transition-all flex items-center gap-1.5"
        >
          <Wifi className="h-3.5 w-3.5 text-warning" /> Ingress Throughput
        </button>
      </div>

      {/* Redesigned PromQL Observe Console */}
      <div className="space-y-3">
        <div className="h-[72px] flex items-center justify-between gap-3 px-4 rounded-[20px] border border-blue-500/12 light:border-border-custom bg-[#080f20]/90 light:bg-white/95 backdrop-blur-[24px] shadow-[0_10px_40px_rgba(0,0,0,0.35),0_0_30px_rgba(59,130,246,0.08)] light:shadow-[0_10px_30px_rgba(0,0,0,0.04)] transition-all duration-300 relative hover:border-primary/40 focus-within:border-primary/75 focus-within:shadow-[0_0_30px_rgba(59,130,246,0.35)]">
          
          {/* Left Brand Panel */}
          <div className="flex items-center gap-3 flex-shrink-0 border-r border-border-custom pr-4">
            <div>
              <span className="text-xs font-display font-extrabold text-text-primary block tracking-tight leading-none">Metric Query</span>
              <span className="inline-block mt-1 px-1.5 py-0.5 rounded text-[8px] font-bold tracking-widest bg-blue-500/10 text-blue-500 dark:text-blue-400 border border-blue-500/20 leading-none">
                PROMQL
              </span>
            </div>
          </div>

          {/* Search Icon & input */}
          <Search className="h-4.5 w-4.5 text-text-secondary/60 flex-shrink-0 ml-1" />

          {/* Core Highlighter Editor Panel */}
          <div className="flex-grow relative h-full flex items-center overflow-hidden">
            {/* Highlighter layer */}
            <div 
              className="absolute inset-y-0 left-0 right-0 flex items-center pointer-events-none select-none whitespace-pre overflow-hidden w-full text-left"
              style={{ fontFamily: "'JetBrains Mono', 'Fira Code', monospace", fontSize: "15px", letterSpacing: "0.5px" }}
            >
              {highlightQuery(query)}
            </div>

            {/* Live editor input */}
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !loading && !validationError && query.trim()) {
                  handleExecute();
                }
              }}
              placeholder=""
              className="absolute inset-0 bg-transparent border-none text-transparent caret-primary focus:outline-none w-full h-full font-mono select-text"
              style={{ fontFamily: "'JetBrains Mono', 'Fira Code', monospace", fontSize: "15px", letterSpacing: "0.5px" }}
            />
          </div>

          {/* Action Toolbar */}
          <div className="flex items-center gap-3 flex-shrink-0 border-l border-border-custom pl-4">
            
            {/* Star Toggle */}
            <button
              onClick={() => setIsFavorite(!isFavorite)}
              className={`p-2 hover:bg-black/5 dark:hover:bg-white/5 rounded-lg transition-colors cursor-pointer ${isFavorite ? "text-amber-500" : "text-text-secondary hover:text-text-primary"}`}
              title={isFavorite ? "Remove from Favorites" : "Add to Favorites"}
            >
              <Star className={`h-4.5 w-4.5 ${isFavorite ? "fill-current" : ""}`} />
            </button>

            {/* Save Button */}
            <button
              onClick={handleSaveQuery}
              className={`p-2 hover:bg-black/5 dark:hover:bg-white/5 rounded-lg transition-colors cursor-pointer relative ${saveSuccess ? "text-success" : "text-text-secondary hover:text-text-primary"}`}
              title="Save Query Expression"
            >
              {saveSuccess ? <Check className="h-4.5 w-4.5" /> : <Save className="h-4.5 w-4.5" />}
              {saveSuccess && (
                <span className="absolute -top-8 left-1/2 -translate-x-1/2 bg-success text-white text-[9px] px-2 py-0.5 rounded shadow font-semibold whitespace-nowrap animate-bounce">
                  Saved!
                </span>
              )}
            </button>

            {/* History Dropdown */}
            <div className="relative" ref={historyRef}>
              <button
                onClick={() => setHistoryOpen(!historyOpen)}
                className="p-2 hover:bg-black/5 dark:hover:bg-white/5 rounded-lg text-text-secondary hover:text-text-primary transition-colors cursor-pointer flex items-center gap-0.5"
                title="Query History"
              >
                <History className="h-4.5 w-4.5" />
                <ChevronDown className="h-3 w-3" />
              </button>
              
              {historyOpen && (
                <div className="absolute right-0 mt-2 w-80 glass-panel rounded-xl border border-border-custom shadow-2xl p-2.5 z-50 animate-in fade-in slide-in-from-top-1 duration-200">
                  <div className="px-2 py-1.5 border-b border-border-custom mb-1.5 flex items-center justify-between">
                    <span className="text-[10px] font-bold text-text-secondary uppercase tracking-wider">
                      Recent Console Queries
                    </span>
                    <button
                      onClick={() => {
                        setQueryHistory([]);
                        localStorage.removeItem("metrics_query_history");
                      }}
                      className="text-[9px] text-danger hover:underline cursor-pointer bg-transparent border-none font-bold"
                    >
                      Clear History
                    </button>
                  </div>
                  
                  <div className="space-y-0.5 max-h-48 overflow-y-auto custom-scrollbar">
                    {queryHistory.length > 0 ? (
                      queryHistory.map((hQuery, idx) => (
                        <button
                          key={idx}
                          onClick={() => {
                            setQuery(hQuery);
                            setHistoryOpen(false);
                          }}
                          className="w-full text-left font-mono text-[11px] px-2 py-1.5 text-text-secondary hover:text-text-primary hover:bg-black/5 dark:hover:bg-white/5 rounded-lg truncate block"
                          title={hQuery}
                        >
                          {hQuery}
                        </button>
                      ))
                    ) : (
                      <span className="text-[10px] text-text-secondary/50 block text-center py-4">
                        No queries in history
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Copy Button */}
            <button
              onClick={copyQuery}
              className="p-2 hover:bg-black/5 dark:hover:bg-white/5 rounded-lg text-text-secondary hover:text-text-primary transition-colors cursor-pointer"
              title="Copy Query to Clipboard"
            >
              {copied ? <Check className="h-4.5 w-4.5 text-success" /> : <Copy className="h-4.5 w-4.5" />}
            </button>

            {/* Animated Live Switch */}
            <div className="flex items-center gap-2 select-none">
              <span className="text-[10px] font-bold text-text-secondary uppercase tracking-wider hidden xl:inline">
                Live Monitoring
              </span>
              <button
                onClick={() => setIsRefreshing(!isRefreshing)}
                className={`w-9 h-5 rounded-full relative p-0.5 transition-colors cursor-pointer duration-300 focus:outline-none ${isRefreshing ? "bg-success" : "bg-text-secondary/30"}`}
                title="Toggle Live Telemetry Refresh"
              >
                <div 
                  className={`w-4 h-4 rounded-full bg-white shadow-md transform transition-transform duration-300 ${isRefreshing ? "translate-x-4" : "translate-x-0"}`} 
                />
              </button>
            </div>

            {/* Execute Run Button */}
            <button
              onClick={handleExecute}
              disabled={loading || !!validationError || !query.trim()}
              className="h-[40px] px-4 bg-gradient-to-r from-[#2563EB] to-[#3B82F6] hover:from-[#1D4ED8] hover:to-[#2563EB] disabled:from-primary/20 disabled:to-primary/20 disabled:text-text-secondary/40 text-white rounded-xl text-xs font-bold transition-all duration-300 hover:scale-[1.03] active:scale-[0.97] flex items-center gap-1.5 cursor-pointer shadow-[0_0_20px_rgba(37,99,255,0.4)] hover:shadow-[0_0_25px_rgba(37,99,255,0.6)] disabled:shadow-none"
              title="Execute PromQL Query"
            >
              {loading ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Running...</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5 fill-current" />
                  <span>Run Query</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Dynamic Glowing Query Tags */}
        <div className="flex flex-wrap gap-1.5 pl-1 select-none">
          {getQueryTags(query).map((tag, idx) => (
            <span 
              key={idx} 
              className="px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider bg-primary/10 text-primary border border-primary/20 shadow-[0_0_10px_rgba(37,99,255,0.06)]"
            >
              {tag}
            </span>
          ))}
        </div>

        {/* Validation and Preview stats row */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3 pt-3 border-t border-border-custom">
          {/* Validation Indicators */}
          <div className="h-5">
            {validationError && query.trim() && (
              <div className="flex items-center gap-1.5 text-[11px] text-danger font-semibold">
                <AlertTriangle className="h-3.5 w-3.5 flex-shrink-0 text-danger/80" />
                <span>Invalid PromQL expression: {validationError}</span>
              </div>
            )}
            
            {!validationError && query.trim() && (
              <div className="flex items-center gap-1.5 text-[11px] text-success font-semibold">
                <CheckCircle2 className="h-3.5 w-3.5 flex-shrink-0 text-success/80 animate-bounce" />
                <span>Query expression valid</span>
              </div>
            )}

            {!query.trim() && (
              <div className="flex items-center gap-1.5 text-[11px] text-text-secondary/50">
                <Terminal className="h-3.5 w-3.5 flex-shrink-0 text-text-secondary/40" />
                <span>Enter a metric name or expression to begin telemetry lookup</span>
              </div>
            )}
          </div>

          {/* Results Telemetry Metadata */}
          <div className="flex items-center gap-4 text-[10px] font-mono text-text-secondary/70">
            <div className="flex items-center gap-1">
              <span className="font-semibold text-text-secondary/40">Results:</span>
              <span className="text-text-primary font-bold">{executionMetadata.estimatedResults}</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="font-semibold text-text-secondary/40">Targets:</span>
              <span className="text-text-primary font-bold">{executionMetadata.matchingTargets}</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="font-semibold text-text-secondary/40">Latency:</span>
              <span className="text-primary font-bold">{executionMetadata.executionTime}</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="font-semibold text-text-secondary/40">Last Run:</span>
              <span className="text-text-primary font-bold">{executionMetadata.lastRun}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Glowing Chart Visualiser */}
      <div className="glass-panel rounded-2xl p-6 relative overflow-hidden">
        {/* Background Ambient Radial Glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] h-[350px] bg-primary/5 rounded-full blur-[90px] pointer-events-none" />

        <div className="flex justify-between items-center border-b border-border-custom pb-3 mb-6">
          <span className="text-xs font-bold uppercase tracking-wider text-text-primary">
            Query Plot Result
          </span>
          <span className="text-[10px] font-mono text-text-secondary/50">
            Interval: 3m
          </span>
        </div>

        {/* SVG Graph Drawing */}
        <div className="w-full overflow-x-auto">
          <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto min-w-[700px]">
            {/* Horizontal Grid lines */}
            {Array.from({ length: 4 }).map((_, i) => {
              const y = padding + (i / 3) * graphHeight;
              const val = (maxVal - (i / 3) * range).toFixed(1);
              return (
                <g key={i} className="opacity-40">
                  <line
                    x1={padding}
                    y1={y}
                    x2={width - padding}
                    y2={y}
                    stroke="currentColor"
                    className="text-text-secondary/10"
                    strokeWidth="1"
                  />
                  <text
                    x={padding - 10}
                    y={y + 4}
                    textAnchor="end"
                    className="fill-text-secondary/50"
                    fontSize="9"
                    fontFamily="monospace"
                  >
                    {val}
                  </text>
                </g>
              );
            })}

            {/* Time labels (X-Axis) */}
            {dataPoints.map((d, i) => {
              if (i % 4 !== 0 && i !== dataPoints.length - 1) return null;
              const x = padding + (i / (dataPoints.length - 1)) * graphWidth;
              return (
                <text
                  key={i}
                  x={x}
                  y={height - padding + 18}
                  textAnchor="middle"
                  className="fill-text-secondary/50"
                  fontSize="9"
                  fontFamily="monospace"
                >
                  {d.label}
                </text>
              );
            })}

            {/* Area Fill */}
            {areaCoordinates && (
              <polygon
                points={areaCoordinates}
                fill="url(#areaGlowGradient)"
                opacity="0.25"
              />
            )}

            {/* Line Path */}
            {coordinates && (
              <polyline
                points={coordinates}
                fill="none"
                stroke="#2563FF"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="shadow-[0_0_15px_rgba(37,99,255,0.4)]"
              />
            )}

            {/* Glowing Points */}
            {dataPoints.map((d, i) => {
              if (i % 3 !== 0) return null;
              const x = padding + (i / (dataPoints.length - 1)) * graphWidth;
              const y = padding + graphHeight - ((d.value - minVal) / range) * graphHeight;
              return (
                <g key={i} className="group cursor-pointer">
                  <circle
                    cx={x}
                    cy={y}
                    r="4"
                    fill="#2563FF"
                    className="stroke-background"
                    strokeWidth="1.5"
                  />
                  <circle
                    cx={x}
                    cy={y}
                    r="8"
                    fill="#2563FF"
                    opacity="0"
                    className="hover:opacity-20 transition-all duration-300"
                  />
                </g>
              );
            })}

            {/* Defs for linear gradient fill */}
            <defs>
              <linearGradient id="areaGlowGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#2563FF" />
                <stop offset="100%" stopColor="#2563FF" stopOpacity="0" />
              </linearGradient>
            </defs>
          </svg>
        </div>
      </div>

      {/* Query Console Output (Table list) */}
      <div className="glass-panel rounded-2xl p-6 space-y-4">
        <h4 className="text-xs font-bold text-text-primary uppercase border-b border-border-custom pb-2">
          Query Results (Raw Logs Console)
        </h4>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border-custom text-[9px] font-bold text-text-secondary/50 uppercase tracking-widest">
                <th className="pb-3">Instance / Host</th>
                <th className="pb-3">Metric Signature</th>
                <th className="pb-3 text-right">Last Sample</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-border-custom text-xs font-mono">
                <td className="py-3 text-primary">k8s-node-prod-01</td>
                <td className="py-3 text-text-secondary">{query}</td>
                <td className="py-3 text-right text-text-primary font-bold">
                  {dataPoints.length > 0 ? dataPoints[dataPoints.length - 1].value : "N/A"}
                </td>
              </tr>
              <tr className="border-b border-border-custom text-xs font-mono">
                <td className="py-3 text-primary">k8s-node-prod-02</td>
                <td className="py-3 text-text-secondary">{query}</td>
                <td className="py-3 text-right text-text-primary font-bold">
                  {dataPoints.length > 0 ? (dataPoints[dataPoints.length - 1].value * 0.95).toFixed(2) : "N/A"}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default MetricsPage;
