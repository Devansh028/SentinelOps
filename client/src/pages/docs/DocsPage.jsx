import React, { useState, useMemo } from "react";
import { Search, Book, ChevronRight, FileText, Menu, X, ArrowLeft, ArrowRight, ShieldCheck, Copy, Check, Info, AlertTriangle, HelpCircle, ExternalLink } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const DocsPage = () => {
  const [selectedSection, setSelectedSection] = useState("Getting Started");
  const [selectedArticleId, setSelectedArticleId] = useState("overview");
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [copiedId, setCopiedId] = useState(null);

  // Expanded Documentation Database (14 sections)
  const docsData = useMemo(() => [
    {
      section: "Getting Started",
      articles: [
        {
          id: "overview",
          title: "Platform Overview",
          description: "Introduction to SentinelOps SRE Incident Response Command Center.",
          content: `### SentinelOps Observability

SentinelOps is a production-grade site reliability engineering (SRE) incident response and routing platform. It aggregates system logs, webhooks, alert triggers, on-call rosters, and escalation rules into a single command dashboard.

> [!NOTE]
> Ensure your system clock is synchronized with NTP servers to avoid latency mismatches in alert deduplication windows.

#### Core Triage Columns
| Feature | Operations | Purpose |
| :--- | :--- | :--- |
| **Alert Ingest** | Webhook receivers | Prometheus and Datadog payload aggregation |
| **Escalations** | Time-based worker queues | SLA check and secondary pager dispatchers |
| **Runbooks** | Markdown automation | Pre-configured diagnostic manuals |
`
        },
        {
          id: "quickstart",
          title: "Quick Start Guide",
          description: "Initialize SentinelOps workspaces in 5 minutes.",
          content: `### SRE Quick Start

Get your operations team onboarded and ingest your first alert trigger payload.

> [!WARNING]
> Do not expose raw webhook paths publicly without generating validated signature secret tokens first.

#### Basic Config Steps

1. Create a Team inside settings.
2. Generate an API Key under integrations.
3. Configure your alerting scripts:

\`\`\`bash
curl -X POST "http://localhost:5000/api/status" \\
  -H "Content-Type: application/json"
\`\`\`
`
        }
      ]
    },
    {
      section: "Authentication",
      articles: [
        {
          id: "jwt",
          title: "JWT Token Access",
          description: "Understand JWT headers and session expiration parameters.",
          content: `### Token Authentication

SentinelOps API requests are authenticated using Bearer JWT tokens in the request header.

\`\`\`http
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
\`\`\`

> [!NOTE]
> Standard tokens expire after 24 hours. The client will automatically route to login on expiry.
`
        },
        {
          id: "refresh",
          title: "Refresh Tokens",
          description: "Handling token rotation and silent session refreshment.",
          content: `### Silent Token Rotation

To maintain secure, persistent sessions, SentinelOps leverages a silent token rotation mechanism.

#### Client Interceptor Configuration
\`\`\`javascript
api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401) {
      // Clear storage & redirect
      localStorage.removeItem("token");
    }
  }
);
\`\`\`
`
        }
      ]
    },
    {
      section: "Dashboard",
      articles: [
        {
          id: "metrics",
          title: "Metrics Cards",
          description: "Understanding MTTR, MTTA, and Uptime calculations.",
          content: `### Executive Dashboard Analytics

The central SRE dashboard charts platform reliability metrics.

*   **MTTA (Mean Time to Acknowledge)**: Average delay between incident creation and SRE acknowledgment.
*   **MTTR (Mean Time to Resolve)**: Average duration to shift resolved incidents from investigated states.
*   **System Uptime**: Cumulative health percentage calculated dynamically from core services.
`
        }
      ]
    },
    {
      section: "Incident Management",
      articles: [
        {
          id: "lifecycle",
          title: "Incident Lifecycle",
          description: "Detailed guide on the Incident Lifecycle: Triggered -> Acknowledged -> Investigating -> Resolved -> Closed.",
          content: `### Lifecycle State Machine

SentinelOps incidents follow an strict audit state pathway:

*   **Triggered**: Alert created, SLA timer starts.
*   **Acknowledged**: SRE takes ownership, alerts silenced.
*   **Investigating**: Responders debug, attach logs, check runbooks.
*   **Resolved**: Incident resolved, notes logged.
*   **Closed**: Manager archives incident.
`
        }
      ]
    },
    {
      section: "Alerts",
      articles: [
        {
          id: "routing",
          title: "Routing Rules",
          description: "Configuring rules, severity filters, and auto-routing targets.",
          content: `### Custom Routing Rules

Define rules to route incoming alerts to specific teams.

\`\`\`json
{
  "name": "Database High Latency",
  "condition": "db_latency > 500ms",
  "severity": "P1",
  "team": "SRE & DevOps Team"
}
\`\`\`
`
        }
      ]
    },
    {
      section: "Escalations",
      articles: [
        {
          id: "policies",
          title: "Escalation Policies",
          description: "Set up multi-level escalation delays.",
          content: `### Escalation Timers

Define delay thresholds. If an incident remains unacknowledged, notifications escalate to secondary schedules.

> [!WARNING]
> Keep escalation delays under 15 minutes for critical P1 alerts to prevent SLA breaches.
`
        }
      ]
    },
    {
      section: "On-Call",
      articles: [
        {
          id: "schedules",
          title: "Roster Schedules",
          description: "Configuring calendar schedules and rotations.",
          content: `### On-Call Schedules

Distribute shifts across team participants using weekly rotations and secondary support layers.
`
        }
      ]
    },
    {
      section: "Runbooks",
      articles: [
        {
          id: "markdown",
          title: "Markdown Runbooks",
          description: "Writing documentation templates for alert recovery.",
          content: `### Troubleshooting Runbooks

Responders can write runbooks in markdown syntax:

\`\`\`markdown
# DB Recovery Runbook
1. Check master nodes status.
2. Restart read replica servers.
\`\`\`
`
        }
      ]
    },
    {
      section: "Services",
      articles: [
        {
          id: "dependency",
          title: "Service Dependency Tree",
          description: "Defining upstream and downstream dependencies.",
          content: `### Microservice Dependencies

Declare downstream service links inside settings to auto-calculate impact radius when components fail.
`
        }
      ]
    },
    {
      section: "Integrations",
      articles: [
        {
          id: "prometheus",
          title: "Prometheus Hook Ingestion",
          description: "Configuring Prometheus alertmanager configs.",
          content: `### Ingesting Prometheus Alerts

Add the SentinelOps webhook receiver path directly inside your \`alertmanager.yml\` file:

\`\`\`yaml
route:
  receiver: 'sentinelops'
receivers:
- name: 'sentinelops'
  webhook_configs:
  - url: 'http://localhost:5000/api/status'
\`\`\`
`
        }
      ]
    },
    {
      section: "Analytics",
      articles: [
        {
          id: "reports",
          title: "Executive Reports",
          description: "Creating PDF reliability reports.",
          content: `### Exporting SRE Reports

Compile reports, track weekly MTTR trends, and export PDFs for stakeholders inside the Reports portal.
`
        }
      ]
    },
    {
      section: "Postmortems",
      articles: [
        {
          id: "postmortem-templates",
          title: "Postmortem Structure",
          description: "Documenting RCA logs and action items.",
          content: `### Blameless Postmortems

Examine incident causes, logs timelines, and assign remediation tickets to prevent recurrence.
`
        }
      ]
    },
    {
      section: "API Reference",
      articles: [
        {
          id: "auth-endpoints",
          title: "Auth Endpoints",
          description: "JWT access controllers reference.",
          content: `### POST /api/v1/auth/login

Authenticate system users and request tokens.

#### Request Parameters
| Parameter | Type | Required | Description |
| :--- | :--- | :--- | :--- |
| **email** | String | Yes | User email address |
| **password** | String | Yes | Plaintext user password |
`
        }
      ]
    },
    {
      section: "FAQ",
      articles: [
        {
          id: "general-faq",
          title: "General FAQ",
          description: "Frequently asked questions for administrators.",
          content: `### FAQ

*   **How does deduplication function?**
    We compare labels on incoming payloads and ignore duplicate alerts fired within a sliding 5-minute window.
*   **Where are uploaded logs stored?**
    Attached files are stored inside the backend server uploads directory and served securely.
`
        }
      ]
    }
  ], []);

  // Selected Section Object
  const currentSectionObj = docsData.find(s => s.section === selectedSection) || docsData[0];
  // Selected Article Object
  const currentArticleObj = currentSectionObj.articles.find(a => a.id === selectedArticleId) || currentSectionObj.articles[0];

  // Flat list of articles for navigation & search
  const allArticles = useMemo(() => {
    return docsData.flatMap(section =>
      section.articles.map(article => ({
        ...article,
        sectionName: section.section
      }))
    );
  }, [docsData]);

  // Previous/Next page selectors
  const navIndices = useMemo(() => {
    const currentIdx = allArticles.findIndex(a => a.id === selectedArticleId);
    return {
      prev: currentIdx > 0 ? allArticles[currentIdx - 1] : null,
      next: currentIdx < allArticles.length - 1 ? allArticles[currentIdx + 1] : null
    };
  }, [selectedArticleId, allArticles]);

  // Extract H3 tags dynamically for the "On This Page" Right Sidebar
  const pageHeadings = useMemo(() => {
    const headings = [];
    const lines = currentArticleObj.content.split("\n");
    lines.forEach(line => {
      if (line.startsWith("###")) {
        const text = line.replace("### ", "").trim();
        headings.push({
          text,
          id: text.toLowerCase().replace(/[^a-z0-9]+/g, "-")
        });
      }
    });
    return headings;
  }, [currentArticleObj]);

  // Filtered search results
  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const query = searchQuery.toLowerCase();
    return allArticles.filter(
      article =>
        article.title.toLowerCase().includes(query) ||
        article.description.toLowerCase().includes(query) ||
        article.content.toLowerCase().includes(query)
    );
  }, [searchQuery, allArticles]);

  const handleSelectArticle = (sectionName, articleId) => {
    setSelectedSection(sectionName);
    setSelectedArticleId(articleId);
    setSearchQuery("");
    setMobileMenuOpen(false);
  };

  const handleCopyCode = (codeText, blockIdx) => {
    navigator.clipboard.writeText(codeText);
    setCopiedId(blockIdx);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-6 select-none max-w-7xl mx-auto font-sans text-left">
      {/* Top Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border-custom pb-5">
        <div>
          <div className="flex items-center gap-2.5">
            <Book className="h-5 w-5 text-primary" />
            <h1 className="text-3xl font-display font-extrabold tracking-tight text-text-primary">
              SentinelOps Documentation
            </h1>
          </div>
          <p className="text-xs text-text-secondary mt-1">
            Production-grade configuration guides, deployment templates, and API integrations.
          </p>
        </div>

        {/* Action badges */}
        <div className="flex items-center gap-3">
          <span className="text-[10px] font-bold font-mono bg-primary/10 border border-primary/20 text-primary px-3 py-1.5 rounded-full">
            Version: v1.2.8-LTS
          </span>
          <a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-3 py-1.5 bg-secondary-bg border border-border-custom hover:border-primary/25 rounded-full text-xs text-text-secondary hover:text-text-primary transition-all duration-300"
          >
            <span>GitHub Repository</span>
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>

      {/* Control Row: Search Bar & Mobile Sidebar Trigger */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <button
          onClick={() => setMobileMenuOpen(true)}
          className="flex sm:hidden items-center justify-center gap-2 px-4 py-2.5 bg-secondary-bg border border-border-custom text-text-secondary rounded-xl hover:text-text-primary transition-colors cursor-pointer"
        >
          <Menu className="h-4.5 w-4.5" />
          <span className="text-xs font-semibold">Table of Contents</span>
        </button>

        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-text-secondary/50">
            <Search className="h-4 w-4" />
          </div>
          <input
            type="text"
            placeholder="Search API reference, config YAML, lifecycle states..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-secondary-bg/60 border border-border-custom focus:border-primary/45 rounded-xl text-xs text-text-primary placeholder-text-text-secondary/35 focus:outline-none focus:ring-2 focus:ring-primary/10 transition-all duration-300"
          />

          <AnimatePresence>
            {searchQuery.trim() && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="absolute left-0 w-full mt-2 bg-secondary-bg/95 border border-border-custom rounded-2xl shadow-2xl p-3 z-50 max-h-80 overflow-y-auto custom-scrollbar backdrop-blur-md"
              >
                <div className="text-[10px] font-bold text-text-secondary/50 uppercase tracking-wider pb-2 border-b border-border-custom mb-2 px-2">
                  Search Results ({searchResults.length})
                </div>
                {searchResults.length > 0 ? (
                  <div className="space-y-1">
                    {searchResults.map(result => (
                      <div
                        key={`${result.sectionName}-${result.id}`}
                        onClick={() => handleSelectArticle(result.sectionName, result.id)}
                        className="p-2 hover:bg-white/[0.03] rounded-lg cursor-pointer transition-colors duration-200"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-text-primary">
                            {result.title}
                          </span>
                          <span className="text-[9px] font-bold bg-primary/10 text-primary border border-primary/20 px-2 py-0.5 rounded-full">
                            {result.sectionName}
                          </span>
                        </div>
                        <p className="text-[10px] text-text-secondary mt-0.5 line-clamp-1">
                          {result.description}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-6 text-xs text-text-secondary/65">
                    No results matched your query "{searchQuery}"
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Main Multi-Column Panel */}
      <div className="flex gap-6 items-start">
        
        {/* Left Table of Contents Sidebar */}
        <aside className="hidden sm:block w-56 flex-shrink-0 glass-panel rounded-2xl p-4 space-y-4 max-h-[70vh] overflow-y-auto custom-scrollbar sticky top-[96px]">
          <div className="text-[10px] font-bold text-text-secondary/40 uppercase tracking-widest px-2 mb-2">
            Table of Contents
          </div>
          <nav className="space-y-4">
            {docsData.map((section) => (
              <div key={section.section} className="space-y-1">
                <span className="text-[10px] font-bold text-primary uppercase tracking-wider px-2 block">
                  {section.section}
                </span>
                <div className="space-y-0.5">
                  {section.articles.map((article) => {
                    const isSelected = selectedSection === section.section && selectedArticleId === article.id;
                    return (
                      <button
                        key={article.id}
                        onClick={() => handleSelectArticle(section.section, article.id)}
                        className={`w-full flex items-center gap-2 py-1.5 px-3 rounded-lg text-left text-xs font-medium transition-all duration-200 cursor-pointer ${
                          isSelected
                            ? "bg-primary/10 text-primary border border-primary/10"
                            : "text-text-secondary hover:text-text-primary hover:bg-white/[0.02]"
                        }`}
                      >
                        <FileText className="h-3.5 w-3.5 flex-shrink-0" />
                        <span className="truncate">{article.title}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>
        </aside>

        {/* Mobile Left Sidebar Overlay (Drawer) */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 z-50 flex justify-start sm:hidden"
            >
              <motion.div
                initial={{ x: "-100%" }}
                animate={{ x: 0 }}
                exit={{ x: "-100%" }}
                transition={{ type: "spring", damping: 25, stiffness: 200 }}
                className="w-4/5 max-w-xs bg-secondary-bg border-r border-border-custom h-full p-5 flex flex-col justify-between"
              >
                <div className="space-y-6 overflow-y-auto flex-1 pr-1 custom-scrollbar">
                  <div className="flex items-center justify-between pb-3 border-b border-border-custom">
                    <span className="text-sm font-display font-extrabold text-text-primary">
                      SentinelOps Docs
                    </span>
                    <button
                      onClick={() => setMobileMenuOpen(false)}
                      className="p-1 hover:bg-white/5 rounded-lg text-text-secondary"
                    >
                      <X className="h-4.5 w-4.5" />
                    </button>
                  </div>
                  <nav className="space-y-4">
                    {docsData.map((section) => (
                      <div key={section.section} className="space-y-1">
                        <span className="text-[10px] font-bold text-primary uppercase tracking-wider block">
                          {section.section}
                        </span>
                        <div className="space-y-0.5">
                          {section.articles.map((article) => {
                            const isSelected = selectedSection === section.section && selectedArticleId === article.id;
                            return (
                              <button
                                key={article.id}
                                onClick={() => handleSelectArticle(section.section, article.id)}
                                className={`w-full flex items-center gap-2 py-1.5 px-3 rounded-lg text-left text-xs font-medium cursor-pointer ${
                                  isSelected
                                    ? "bg-primary/10 text-primary border border-primary/10"
                                    : "text-text-secondary hover:text-text-primary hover:bg-white/[0.02]"
                                }`}
                              >
                                <FileText className="h-3.5 w-3.5 flex-shrink-0" />
                                <span className="truncate">{article.title}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </nav>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Center Article Content Panel */}
        <main className="flex-1 glass-panel p-6 md:p-8 rounded-3xl space-y-6 min-h-[50vh] relative overflow-hidden">
          <div className="absolute top-0 right-0 w-[200px] h-[200px] bg-primary/5 rounded-full blur-[80px] pointer-events-none -z-10" />

          {/* Breadcrumb Navigation */}
          <div className="flex items-center gap-1.5 text-[10px] text-text-secondary/70 font-semibold uppercase tracking-wider border-b border-border-custom pb-4">
            <span>Docs</span>
            <ChevronRight className="h-3 w-3" />
            <span>{selectedSection}</span>
            <ChevronRight className="h-3 w-3" />
            <span className="text-primary">{currentArticleObj.title}</span>
          </div>

          {/* Article Header */}
          <div className="space-y-2">
            <h2 className="text-2xl font-display font-extrabold text-text-primary">
              {currentArticleObj.title}
            </h2>
            <p className="text-xs text-text-secondary pl-3 border-l-2 border-primary/70 italic leading-relaxed">
              {currentArticleObj.description}
            </p>
          </div>

          {/* Rich Content Renderer */}
          <div className="prose prose-invert max-w-none text-sm text-text-secondary leading-relaxed space-y-5">
            {currentArticleObj.content.split("\n\n").map((paragraph, index) => {
              // Format H3
              if (paragraph.startsWith("###")) {
                const text = paragraph.replace("### ", "");
                const id = text.toLowerCase().replace(/[^a-z0-9]+/g, "-");
                return (
                  <h3 key={index} id={id} className="text-base font-display font-extrabold text-text-primary mt-6 mb-2">
                    {text}
                  </h3>
                );
              }
              // Format Unordered Lists
              if (paragraph.startsWith("*")) {
                return (
                  <ul key={index} className="list-disc pl-5 space-y-1.5">
                    {paragraph.split("\n").map((li, liIdx) => (
                      <li key={liIdx}>
                        {li.replace("* ", "").replace(/\*\*(.*?)\*\*/g, "$1")}
                      </li>
                    ))}
                  </ul>
                );
              }
              // Format Ordered Lists
              if (/^\d+\./.test(paragraph)) {
                return (
                  <ol key={index} className="list-decimal pl-5 space-y-1.5">
                    {paragraph.split("\n").map((li, liIdx) => (
                      <li key={liIdx}>
                        {li.replace(/^\d+\.\s+/, "").replace(/\*\*(.*?)\*\*/g, "$1")}
                      </li>
                    ))}
                  </ol>
                );
              }
              // Format Callout Note / Warning
              if (paragraph.startsWith("> [!")) {
                const isWarn = paragraph.includes("> [!WARNING]");
                const blockText = paragraph.replace(/> \[\!(NOTE|WARNING)\]\n>?\s*/g, "").trim();
                return (
                  <div key={index} className={`p-4 rounded-2xl border text-xs flex gap-3 ${
                    isWarn 
                      ? "bg-amber-500/10 border-amber-500/25 text-amber-400" 
                      : "bg-primary/10 border-primary/25 text-primary"
                  }`}>
                    {isWarn ? <AlertTriangle className="h-5 w-5 flex-shrink-0" /> : <Info className="h-5 w-5 flex-shrink-0" />}
                    <div>
                      <span className="font-bold uppercase tracking-wider block mb-1">
                        {isWarn ? "Warning" : "Note"}
                      </span>
                      <p className="leading-relaxed">{blockText}</p>
                    </div>
                  </div>
                );
              }
              // Format Code Blocks
              if (paragraph.includes("```")) {
                const blockText = paragraph.replace(/```[a-z]*\n?/g, "").trim();
                const isCopied = copiedId === index;
                return (
                  <div key={index} className="relative group">
                    <pre className="bg-[#0b0f19] border border-border-custom rounded-xl p-4 text-[11px] font-mono text-text-primary overflow-x-auto shadow-inner">
                      <code>{blockText}</code>
                    </pre>
                    <button
                      onClick={() => handleCopyCode(blockText, index)}
                      className="absolute right-3 top-3 p-1.5 bg-white/5 border border-white/5 hover:border-primary/20 text-text-secondary hover:text-text-primary rounded-lg transition-all duration-200 cursor-pointer"
                      title="Copy code to clipboard"
                    >
                      {isCopied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                    </button>
                  </div>
                );
              }
              // Format Tables
              if (paragraph.includes("|")) {
                const rows = paragraph.trim().split("\n");
                const headers = rows[0].split("|").slice(1, -1).map(h => h.trim());
                const bodyRows = rows.slice(2).map(r => r.split("|").slice(1, -1).map(c => c.trim()));
                return (
                  <div key={index} className="overflow-x-auto my-4 border border-border-custom rounded-xl shadow-md">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-white/5 border-b border-border-custom font-bold uppercase tracking-wider text-text-primary">
                          {headers.map((h, hIdx) => (
                            <th key={hIdx} className="p-3">{h.replace(/\*\*(.*?)\*\*/g, "$1")}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {bodyRows.map((r, rIdx) => (
                          <tr key={rIdx} className="border-b border-border-custom/50 hover:bg-white/[0.01]">
                            {r.map((col, cIdx) => (
                              <td key={cIdx} className="p-3 font-semibold">
                                {col.startsWith("**") ? (
                                  <strong className="text-text-primary">{col.replace(/\*\*/g, "")}</strong>
                                ) : (
                                  col
                                )}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                );
              }

              // Normal Paragraph
              return <p key={index} className="text-xs leading-relaxed">{paragraph}</p>;
            })}
          </div>

          {/* Previous / Next Navigation Footer */}
          <div className="flex justify-between items-center pt-8 border-t border-border-custom/50 gap-4 mt-12 flex-wrap">
            {navIndices.prev ? (
              <button
                onClick={() => handleSelectArticle(navIndices.prev.sectionName, navIndices.prev.id)}
                className="flex items-center gap-2.5 p-3 hover:bg-white/[0.03] border border-border-custom hover:border-primary/20 rounded-2xl transition-all duration-300 cursor-pointer text-left max-w-[200px]"
              >
                <ArrowLeft className="h-4 w-4 text-text-secondary" />
                <div>
                  <span className="text-[9px] uppercase tracking-wider text-text-secondary block">Previous</span>
                  <span className="text-xs font-bold text-text-primary block truncate">{navIndices.prev.title}</span>
                </div>
              </button>
            ) : (
              <div />
            )}

            {navIndices.next ? (
              <button
                onClick={() => handleSelectArticle(navIndices.next.sectionName, navIndices.next.id)}
                className="flex items-center gap-2.5 p-3 hover:bg-white/[0.03] border border-border-custom hover:border-primary/20 rounded-2xl transition-all duration-300 cursor-pointer text-right max-w-[200px]"
              >
                <div>
                  <span className="text-[9px] uppercase tracking-wider text-text-secondary block">Next</span>
                  <span className="text-xs font-bold text-text-primary block truncate">{navIndices.next.title}</span>
                </div>
                <ArrowRight className="h-4 w-4 text-text-secondary" />
              </button>
            ) : (
              <div />
            )}
          </div>
        </main>

        {/* Right Nav-Anchors Sidebar */}
        <aside className="hidden lg:block w-48 flex-shrink-0 space-y-6 sticky top-[96px]">
          {/* Scrollspy / On this page */}
          {pageHeadings.length > 0 && (
            <div className="glass-panel p-4 rounded-2xl space-y-2 text-left">
              <span className="text-[10px] font-bold text-text-secondary/40 uppercase tracking-widest block mb-2">
                On This Page
              </span>
              <nav className="space-y-1.5">
                {pageHeadings.map((h) => (
                  <a
                    key={h.id}
                    href={`#${h.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      document.getElementById(h.id)?.scrollIntoView({ behavior: "smooth" });
                    }}
                    className="text-[11px] font-medium text-text-secondary hover:text-primary transition-colors block leading-relaxed"
                  >
                    {h.text}
                  </a>
                ))}
              </nav>
            </div>
          )}

          {/* Related Articles */}
          <div className="glass-panel p-4 rounded-2xl space-y-2 text-left">
            <span className="text-[10px] font-bold text-text-secondary/40 uppercase tracking-widest block mb-2">
              Related Articles
            </span>
            <nav className="space-y-2">
              {currentSectionObj.articles.map(art => (
                <button
                  key={art.id}
                  onClick={() => handleSelectArticle(currentSectionObj.section, art.id)}
                  className={`w-full text-left text-[11px] font-medium block leading-normal transition-colors cursor-pointer truncate ${
                    art.id === selectedArticleId ? "text-primary font-bold" : "text-text-secondary hover:text-text-primary"
                  }`}
                >
                  {art.title}
                </button>
              ))}
            </nav>
          </div>
        </aside>

      </div>
    </div>
  );
};

export default DocsPage;
