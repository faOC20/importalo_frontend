import { useState, useRef } from 'react';
import * as XLSX from 'xlsx';

function FileUploader({ onFileParsed, hasData, disabled }) {
  const [dragging, setDragging] = useState(false);
  const [fileName, setFileName] = useState('');
  const inputRef = useRef(null);

  const parseFile = (file) => {
    if (!file || disabled) return;
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const workbook = XLSX.read(e.target.result, { type: 'array', cellDates: true });
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        const jsonData = XLSX.utils.sheet_to_json(sheet, { defval: '' });
        if (jsonData.length > 0) {
          const cols = Object.keys(jsonData[0]);
          const parsedRows = jsonData.map(row => {
            const clean = {};
            cols.forEach(c => {
              let val = row[c];
              if (val instanceof Date) {
                val = val.toISOString().split('T')[0];
              } else if (typeof val === 'number' && c.toLowerCase().includes('phone')) {
                val = String(val);
              } else {
                val = String(val).trim();
              }
              clean[c] = val;
            });
            return clean;
          });
          onFileParsed(cols, parsedRows);
        }
      } catch (err) {
        console.error('Parse error:', err);
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    if (disabled) return;
    const file = e.dataTransfer.files[0];
    if (file && (file.name.endsWith('.xlsx') || file.name.endsWith('.xls'))) {
      parseFile(file);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    if (!disabled) setDragging(true);
  };

  const handleDragLeave = () => setDragging(false);

  return (
    <div
      className={`drop-zone ${dragging ? 'dragging' : ''} ${hasData ? 'has-file' : ''} ${disabled ? 'drop-zone-disabled' : ''}`}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onClick={() => !hasData && !disabled && inputRef.current?.click()}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".xlsx,.xls"
        hidden
        onChange={(e) => parseFile(e.target.files[0])}
        disabled={hasData || disabled}
      />
      {hasData ? (
        <div className="file-info">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path d="M14 2H6C4.9 2 4 2.9 4 4V20C4 21.1 4.9 22 6 22H18C19.1 22 20 21.1 20 20V8L14 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M14 2V8H20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M9 15L11 17L15 13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          <span>{fileName}</span>
        </div>
      ) : (
        <>
          <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
            <path d="M20 28V12M20 12L14 18M20 12L26 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <rect x="4" y="4" width="32" height="32" rx="4" stroke="currentColor" strokeWidth="2"/>
          </svg>
          <p className="drop-text">{disabled ? 'Configure credentials first' : 'Drop XLSX file here or click to browse'}</p>
          <p className="drop-hint">.xlsx or .xls</p>
        </>
      )}
    </div>
  );
}

export default function ConfigPanel({ token, setToken, subdomain, setSubdomain, onFileParsed, hasData }) {
  const credentialsReady = token && subdomain;

  return (
    <div className="card config-panel">
      <h2 className="section-title">
        <span className="title-icon">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <rect x="3" y="7" width="14" height="10" rx="2" stroke="currentColor" strokeWidth="1.5"/>
            <path d="M7 7V5C7 3.34 8.34 2 10 2C11.66 2 13 3.34 13 5V7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            <circle cx="10" cy="12" r="1.5" fill="currentColor"/>
          </svg>
        </span>
        Configuration
      </h2>
      <div className="config-grid">
        <div className={`field-group ${!subdomain && hasData ? 'field-invalid' : ''}`}>
          <label className="field-label">Subdomain</label>
          <div className="input-wrapper">
            <input
              type="text"
              className="field-input"
              placeholder="yourcompany"
              value={subdomain}
              onChange={(e) => setSubdomain(e.target.value.trim())}
            />
            <span className="input-suffix">.kommo.com</span>
          </div>
        </div>
        <div className={`field-group ${!token && hasData ? 'field-invalid' : ''}`}>
          <label className="field-label">Long-lived Token</label>
          <input
            type="password"
            className="field-input"
            placeholder="eyJhbGci..."
            value={token}
            onChange={(e) => setToken(e.target.value.trim())}
          />
        </div>
      </div>
      {!credentialsReady && (
        <p className="config-hint">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M7 13C10.3137 13 13 10.3137 13 7C13 3.68629 10.3137 1 7 1C3.68629 1 1 3.68629 1 7C1 10.3137 3.68629 13 7 13Z" stroke="currentColor" strokeWidth="1.5"/>
            <path d="M7 4V8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            <circle cx="7" cy="10.5" r="0.75" fill="currentColor"/>
          </svg>
          Enter your Kommo credentials before uploading a file
        </p>
      )}
      <div className="divider" />
      <div className={`drop-wrapper ${!credentialsReady && hasData ? 'drop-disabled' : ''}`}>
        <FileUploader onFileParsed={onFileParsed} hasData={hasData} disabled={!credentialsReady && !hasData} />
      </div>
    </div>
  );
}
