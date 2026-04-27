export default function AnalysisTable({ results, loading, onConfirm, onManualId }) {
  const found = results.filter(r => r.found || r.manual_id);
  const notFound = results.filter(r => !r.found && !r.manual_id);

  return (
    <div className="card analysis-card">
      <div className="analysis-header">
        <h2 className="section-title">
          <span className="title-icon">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <circle cx="10" cy="10" r="8" stroke="currentColor" strokeWidth="1.5"/>
              <path d="M10 6V10L13 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
          </span>
          Analysis Results
        </h2>
        <div className="analysis-stats">
          <div className="stat stat-found">
            <span className="stat-num">{found.length}</span>
            <span className="stat-label">Found</span>
          </div>
          <div className="stat stat-notfound">
            <span className="stat-num">{notFound.length}</span>
            <span className="stat-label">Not Found</span>
          </div>
          <div className="stat stat-total">
            <span className="stat-num">{results.length}</span>
            <span className="stat-label">Total</span>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="loading-state">
          <div className="spinner" />
          <p>Analyzing leads against Kommo...</p>
        </div>
      ) : (
        <>
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th className="col-status">Status</th>
                  <th className="col-name">Lead Name</th>
                  <th className="col-phone">Phone Number</th>
                  <th className="col-kommo">Kommo Match</th>
                  <th className="col-id">Lead ID</th>
                </tr>
              </thead>
              <tbody>
                {results.map((r, i) => {
                  const isFound = r.found || r.manual_id;
                  return (
                    <tr key={i} className={isFound ? 'row-found' : 'row-notfound'}>
                      <td className="col-status">
                        <span className={`status-badge ${isFound ? 'badge-found' : 'badge-notfound'}`}>
                          {isFound ? (
                            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                              <path d="M3 7L6 10L11 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                            </svg>
                          ) : (
                            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                              <path d="M4 4L10 10M10 4L4 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                            </svg>
                          )}
                          {isFound ? 'Found' : 'Not Found'}
                        </span>
                      </td>
                      <td className="col-name">{r.lead_name}</td>
                      <td className="col-phone">{r.row?.["Phone Number"] || '—'}</td>
                      <td className="col-kommo">{r.kommo_name || '—'}</td>
                      <td className="col-id">
                        {r.lead_id ? (
                          <a
                            href={`https://${r.lead_id}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="lead-link"
                          >
                            {r.lead_id}
                          </a>
                        ) : r.found ? (
                          '—'
                        ) : (
                          <input
                            type="text"
                            className="manual-id-input"
                            placeholder="Enter Kommo ID"
                            value={r.manual_id || ''}
                            onChange={(e) => onManualId(i, e.target.value)}
                          />
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {notFound.length > 0 && (
            <div className="analysis-actions">
              <button className="btn btn-primary btn-import" onClick={onConfirm}>
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                  <path d="M9 3V12M9 12L5 8M9 12L13 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M3 15H15" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                </svg>
                Import {notFound.length} New Lead{notFound.length > 1 ? 's' : ''}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
