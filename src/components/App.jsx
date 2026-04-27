import { useState, useCallback } from "react";
import "../styles/global.css";
import ConfigPanel from "./ConfigPanel";
import FieldMappingModal from "./FieldMappingModal";
import AnalysisTable from "./AnalysisTable";

export default function App() {
  const [token, setToken] = useState("");
  const [subdomain, setSubdomain] = useState("");
  const [columns, setColumns] = useState([]);
  const [rows, setRows] = useState([]);
  const [analysisResults, setAnalysisResults] = useState(null);
  const [importResults, setImportResults] = useState(null);
  const [showMappingModal, setShowMappingModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [columnMap, setColumnMap] = useState({});
  const [pipelineId, setPipelineId] = useState("");
  const [statusId, setStatusId] = useState("");
  const [error, setError] = useState("");
  const [analysisProgress, setAnalysisProgress] = useState({
    current: 0,
    total: 0,
  });
  const [importProgress, setImportProgress] = useState({
    current: 0,
    total: 0,
  });

  const handleFileParsed = useCallback(
    (cols, parsedRows) => {
      setColumns(cols);
      setRows(parsedRows);
      setAnalysisResults(null);
      setImportResults(null);
      setError("");
      if (!token || !subdomain) {
        setError(
          "Please configure your Kommo credentials (Subdomain and Token) before uploading a file.",
        );
      }
      setShowMappingModal(true);
    },
    [token, subdomain],
  );

  const handleMappingConfirm = useCallback(
    (map, pId, sId) => {
      setColumnMap(map);
      setPipelineId(pId);
      setStatusId(sId);
      setShowMappingModal(false);
      runAnalysis(map, pId, sId);
    },
    [token, subdomain, rows],
  );

  const runAnalysis = async (map, pId, sId) => {
    setError("");
    if (!token || !subdomain) {
      setError("Missing credentials. Please fill in Subdomain and Token.");
      return;
    }
    if (!pId) {
      setError("Pipeline ID is required.");
      return;
    }
    setLoading(true);
    setAnalysisProgress({ current: 0, total: rows.length });
    try {
      const res = await fetch("http://localhost:5000/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rows,
          column_map: map,
          subdomain,
          token,
          pipeline_id: parseInt(pId),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(
          data.error ||
            "Failed to analyze leads. Check your credentials and try again.",
        );
      } else if (data.results) {
        setAnalysisResults(data.results);
        setAnalysisProgress({ current: rows.length, total: rows.length });
      } else {
        setError("Unexpected response from server.");
      }
    } catch (err) {
      setError(
        "Could not connect to backend. Make sure the Flask server is running on port 5000.",
      );
    }
    setLoading(false);
  };

  const handleManualId = useCallback((index, value) => {
    setAnalysisResults((prev) => {
      const updated = [...prev];
      const item = { ...updated[index] };
      if (value && value.trim()) {
        item.manual_id = value.trim();
        item.found = true;
      } else {
        item.manual_id = "";
        item.found = false;
      }
      updated[index] = item;
      return updated;
    });
  }, []);

  const handleConfirmImport = async () => {
    setError("");
    if (!analysisResults || !token || !subdomain || !pipelineId || !statusId) {
      setError("Missing required data for import.");
      return;
    }
    setLoading(true);
    setImportProgress({ current: 0, total: analysisResults.length });
    try {
      const res = await fetch("http://localhost:5000/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          results: analysisResults,
          column_map: columnMap,
          subdomain,
          token,
          pipeline_id: parseInt(pipelineId),
          status_id: parseInt(statusId),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to import leads.");
      } else if (data.results) {
        setImportResults(data.results);
        setImportProgress({
          current: analysisResults.length,
          total: analysisResults.length,
        });
      } else {
        setError("Unexpected response from server.");
      }
    } catch (err) {
      setError("Could not connect to backend during import.");
    }
    setLoading(false);
  };

  const handleReset = () => {
    setColumns([]);
    setRows([]);
    setAnalysisResults(null);
    setImportResults(null);
    setShowMappingModal(false);
    setColumnMap({});
    setPipelineId("");
    setStatusId("");
    setError("");
  };

  return (
    <div className="app-root">
      <div className="bg-grid" />
      <div className="bg-glow" />

      <header className="app-header">
        <div className="header-inner">
          <div className="logo-block">
            <div className="logo-mark">
              <svg
                viewBox="0 0 32 32"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M4 8L16 4L28 8V24L16 28L4 24V8Z"
                  stroke="currentColor"
                  strokeWidth="2"
                  fill="none"
                />
                <path
                  d="M16 4V28"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeDasharray="2 2"
                />
                <path
                  d="M4 8L28 24"
                  stroke="currentColor"
                  strokeWidth="1"
                  opacity="0.4"
                />
                <path
                  d="M28 8L4 24"
                  stroke="currentColor"
                  strokeWidth="1"
                  opacity="0.4"
                />
                <circle cx="16" cy="16" r="3" fill="currentColor" />
              </svg>
            </div>
            <div>
              <h1 className="logo-text">IMPORTALO</h1>
              <p className="logo-sub">Kommo Lead Import System</p>
            </div>
          </div>
          {(rows.length > 0 || analysisResults) && (
            <button className="btn-reset" onClick={handleReset}>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path
                  d="M2 2L14 14M14 2L2 14"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
              Reset
            </button>
          )}
        </div>
      </header>

      <main className="app-main">
        {error && (
          <div className="error-banner">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path
                d="M10 18C14.4183 18 18 14.4183 18 10C18 5.58172 14.4183 2 10 2C5.58172 2 2 5.58172 2 10C2 14.4183 5.58172 18 10 18Z"
                stroke="currentColor"
                strokeWidth="2"
              />
              <path
                d="M10 6V11"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <circle cx="10" cy="14" r="1" fill="currentColor" />
            </svg>
            <span>{error}</span>
            <button onClick={() => setError("")} className="error-close">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path
                  d="M4 4L12 12M12 4L4 12"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </div>
        )}

        {(loading ||
          analysisProgress.current > 0 ||
          importProgress.current > 0) && (
          <div className="loading-progress card">
            <div className="progress-header">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <circle
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="progress-spinner"
                />
                <path
                  d="M12 2V6M12 18V22M2 12H6M18 12H22"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  className="progress-spinner"
                />
              </svg>
              <div className="progress-text">
                {loading && !analysisResults && !importResults && (
                  <>
                    <span className="progress-title">Processing leads...</span>
                    <span className="progress-subtitle">
                      Analyzing against Kommo
                    </span>
                  </>
                )}
                {analysisResults && !importResults && (
                  <>
                    <span className="progress-title">Analysis Complete</span>
                    <span className="progress-subtitle">Ready to import</span>
                  </>
                )}
                {importResults && (
                  <>
                    <span className="progress-title">Import Complete</span>
                    <span className="progress-subtitle">Results ready</span>
                  </>
                )}
              </div>
            </div>
            <div className="progress-bar-container">
              <div
                className="progress-bar"
                style={{
                  width: `${analysisProgress.total > 0 ? (analysisProgress.current / analysisProgress.total) * 100 : 0}%`,
                  opacity:
                    analysisProgress.current > 0 && !importResults ? 1 : 0,
                }}
              />
              <div
                className="progress-bar"
                style={{
                  width: `${importProgress.total > 0 ? (importProgress.current / importProgress.total) * 100 : 0}%`,
                  opacity: importProgress.current > 0 ? 1 : 0,
                }}
              />
            </div>
            <div className="progress-stats">
              {analysisProgress.current > 0 && !importResults && (
                <span>
                  {analysisProgress.current} / {analysisProgress.total} leads
                  analyzed
                </span>
              )}
              {importProgress.current > 0 && (
                <span>
                  {importProgress.current} / {importProgress.total} leads
                  imported
                </span>
              )}
            </div>
          </div>
        )}

        <ConfigPanel
          token={token}
          setToken={setToken}
          subdomain={subdomain}
          setSubdomain={setSubdomain}
          onFileParsed={handleFileParsed}
          hasData={rows.length > 0}
        />

        {analysisResults && !importResults && (
          <AnalysisTable
            results={analysisResults}
            loading={loading}
            onConfirm={handleConfirmImport}
            onManualId={handleManualId}
          />
        )}

        {importResults && (
          <div className="import-summary card">
            <h2 className="section-title">Import Complete</h2>
            <div className="summary-grid">
              {importResults.reduce((acc, r) => {
                acc[r.status] = (acc[r.status] || 0) + 1;
                return acc;
              }, {}) &&
                Object.entries(
                  importResults.reduce((acc, r) => {
                    acc[r.status] = (acc[r.status] || 0) + 1;
                    return acc;
                  }, {}),
                ).map(([status, count]) => (
                  <div
                    key={status}
                    className={`summary-item summary-${status}`}
                  >
                    <span className="summary-count">{count}</span>
                    <span className="summary-label">{status}</span>
                  </div>
                ))}
            </div>
            <button
              className="btn-reset"
              onClick={handleReset}
              style={{ marginTop: "1.5rem" }}
            >
              New Import
            </button>
          </div>
        )}
      </main>

      {showMappingModal && columns.length > 0 && (
        <FieldMappingModal
          columns={columns}
          onConfirm={handleMappingConfirm}
          onClose={() => setShowMappingModal(false)}
        />
      )}
    </div>
  );
}
