import { useState } from 'react';

export default function FieldMappingModal({ columns, onConfirm, onClose }) {
  const [pipelineId, setPipelineId] = useState('');
  const [statusId, setStatusId] = useState('');
  const [mappings, setMappings] = useState(() => {
    const m = {};
    columns.forEach(col => {
      if (col !== 'Lead Name' && col !== 'Phone Number' && col !== 'Work email') {
        m[col] = '';
      }
    });
    return m;
  });

  const handleMappingChange = (col, value) => {
    setMappings(prev => ({ ...prev, [col]: value }));
  };

  const handleConfirm = () => {
    if (!pipelineId || !statusId) return;
    const cleanMap = {};
    Object.entries(mappings).forEach(([col, id]) => {
      if (id && id.trim()) {
        cleanMap[col] = id.trim();
      }
    });
    onConfirm(cleanMap, pipelineId.trim(), statusId.trim());
  };

  const autoCols = columns.filter(c => c === 'Lead Name' || c === 'Phone Number' || c === 'Work email');
  const manualCols = columns.filter(c => c !== 'Lead Name' && c !== 'Phone Number' && c !== 'Work email');

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">
            <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
              <path d="M11 2L2 7V15L11 20L20 15V7L11 2Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
              <path d="M2 7L11 12M11 12L20 7M11 12V20" stroke="currentColor" strokeWidth="1.5"/>
            </svg>
            Field Mapping
          </h2>
          <button className="modal-close" onClick={onClose}>
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <path d="M4 4L14 14M14 4L4 14" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </button>
        </div>

        <div className="modal-body">
          <div className="mapping-section">
            <h3 className="mapping-section-title">Pipeline & Stage</h3>
            <div className="mapping-row">
              <div className="mapping-col-name">Pipeline ID</div>
              <div className="mapping-col-arrow">→</div>
              <input
                type="text"
                className="mapping-input"
                placeholder="e.g. 9451467"
                value={pipelineId}
                onChange={(e) => setPipelineId(e.target.value)}
              />
            </div>
            <div className="mapping-row">
              <div className="mapping-col-name">Stage ID</div>
              <div className="mapping-col-arrow">→</div>
              <input
                type="text"
                className="mapping-input"
                placeholder="e.g. 59048381"
                value={statusId}
                onChange={(e) => setStatusId(e.target.value)}
              />
            </div>
          </div>

          {autoCols.length > 0 && (
            <div className="mapping-section">
              <h3 className="mapping-section-title">Auto-mapped</h3>
              {autoCols.map(col => (
                <div key={col} className="mapping-row mapping-auto">
                  <div className="mapping-col-name">{col}</div>
                  <div className="mapping-col-arrow">→</div>
                  <span className="mapping-badge">
                    {col === 'Lead Name' ? 'Lead name + Contact name' : col === 'Phone Number' ? 'Contact phone' : 'Contact email'}
                  </span>
                </div>
              ))}
            </div>
          )}

          {manualCols.length > 0 && (
            <div className="mapping-section">
              <h3 className="mapping-section-title">Custom Fields</h3>
              <p className="mapping-hint">Enter the Kommo field ID for each column. Leave blank to skip.</p>
              {manualCols.map(col => (
                <div key={col} className="mapping-row">
                  <div className="mapping-col-name" title={col}>{col}</div>
                  <div className="mapping-col-arrow">→</div>
                  <input
                    type="text"
                    className="mapping-input"
                    placeholder="Field ID"
                    value={mappings[col]}
                    onChange={(e) => handleMappingChange(col, e.target.value)}
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button
            className="btn btn-primary"
            onClick={handleConfirm}
            disabled={!pipelineId || !statusId}
          >
            Analyze Leads
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M3 8H13M13 8L9 4M13 8L9 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
