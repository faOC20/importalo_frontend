export default function AnalysisTable({ results, loading, onConfirm, onManualId }) {
  const leadFound = results.filter(r => r.found && r.lead_id);
  const contactFound = results.filter(r => r.found && r.existing_contact_id && !r.lead_id);
  const willImport = results.filter(r => (!r.found && !r.manual_id) || (r.found && r.existing_contact_id && !r.lead_id));
  const notImportable = results.filter(r => r.found && r.lead_id);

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
            <span className="stat-num">{leadFound.length}</span>
            <span className="stat-label">Lead Found</span>
          </div>
          <div className="stat stat-contact">
            <span className="stat-num">{contactFound.length}</span>
            <span className="stat-label">Contact Found</span>
          </div>
          <div className="stat stat-notfound">
            <span className="stat-num">{willImport.length}</span>
            <span className="stat-label">To Import</span>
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
                  <th className="col-phone">Kommo Phone</th>
                  <th className="col-kommo">Kommo Match</th>
                  <th className="col-id">Lead ID</th>
                </tr>
              </thead>
              <tbody>
                {results.map((r, i) => {
                  const isLeadFound = r.found && r.lead_id;
                  const isContactFound = r.found && r.existing_contact_id && !r.lead_id;
                  const isFound = isLeadFound || isContactFound;
                  const rowClass = isLeadFound
                    ? 'row-found'
                    : isContactFound
                    ? 'row-contact'
                    : 'row-notfound';
                  const badgeClass = isLeadFound
                    ? 'badge-found'
                    : isContactFound
                    ? 'badge-contact'
                    : 'badge-notfound';
                  return (
                    <tr key={i} className={rowClass}>
                      <td className="col-status">
                        <span className={`status-badge ${badgeClass}`}>
                          {isLeadFound ? (
                            <>
                              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                                <path d="M3 7L6 10L11 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                              </svg>
                              Found
                            </>
                          ) : isContactFound ? (
                            <>
                              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                                <circle cx="7" cy="7" r="5" stroke="currentColor" strokeWidth="1.5"/>
                                <path d="M7 4V7L9 9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                              </svg>
                              Contact
                            </>
                          ) : (
                            <>
                              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                                <path d="M4 4L10 10M10 4L4 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                              </svg>
                              Not Found
                            </>
                          )}
                        </span>
                      </td>
                      <td className="col-name">{r.lead_name}</td>
                      <td className="col-phone">{r.row?.["Phone Number"] || '—'}</td>
                      <td className="col-phone">{r.kommo_phone || '—'}</td>
                      <td className="col-kommo">
                        {r.kommo_name || '—'}
                        {isContactFound && r.existing_contact_id && (
                          <span className="contact-id-hint"> (c#{r.existing_contact_id})</span>
                        )}
                      </td>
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
                        ) : isContactFound ? (
                          <span className="muted">—</span>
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

          {willImport.length > 0 && (
            <div className="analysis-actions">
              <button className="btn btn-primary btn-import" onClick={onConfirm}>
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                  <path d="M9 3V12M9 12L5 8M9 12L13 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M3 15H15" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                </svg>
                Import {willImport.length} Item{willImport.length > 1 ? 's' : ''}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}