import { useEffect, useState } from 'react';
import './App.css';

// Helper function for Firefox compatibility - sendMessage may not return Promise
function sendRuntimeMessage(message) {
  return new Promise((resolve, reject) => {
    try {
      chrome.runtime.sendMessage(message, (response) => {
        if (chrome.runtime.lastError) {
          reject(chrome.runtime.lastError);
        } else {
          resolve(response);
        }
      });
    } catch (error) {
      reject(error);
    }
  });
}

// Helper function for Firefox compatibility - tabs.sendMessage may not return Promise
function sendTabMessage(tabId, message) {
  return new Promise((resolve, reject) => {
    try {
      chrome.tabs.sendMessage(tabId, message, (response) => {
        if (chrome.runtime.lastError) {
          reject(chrome.runtime.lastError);
        } else {
          resolve(response);
        }
      });
    } catch (error) {
      reject(error);
    }
  });
}

function App() {
  // Detect if we're running in Firefox
  const isFirefox = typeof navigator !== 'undefined' && navigator.userAgent.toLowerCase().includes('firefox');

  const [settings, setSettings] = useState({
    clipboardTimeout: 30,
    autoHideTimeout: 20,
    enablePasteProtection: true,
    enableSecretMasking: true,
    enableAutoScan: true,
    enableNotifications: true
  });

  const [stats, setStats] = useState({
    secretsDetected: 0,
    isEnabled: true
  });

  const [currentHostname, setCurrentHostname] = useState('');
  const [isSiteDisabled, setIsSiteDisabled] = useState(false);

  const [activeTab, setActiveTab] = useState('settings');

  // Pattern management state
  const [customPatterns, setCustomPatterns] = useState([]);

  // Statistics state
  const [statistics, setStatistics] = useState({
    totalSecretsDetected: 0,
    totalSecretsCopied: 0,
    detectionsByType: {},
    lastReset: Date.now()
  });

  // Dark mode state
  const [darkMode, setDarkMode] = useState(false);

  // Load settings on mount
  useEffect(() => {
    loadSettings();
    loadStats();
    loadCurrentSiteStatus();
    loadCustomPatterns();
    loadStatistics();
    loadDarkMode();
  }, []);

  // Apply dark mode
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark-mode');
    } else {
      document.documentElement.classList.remove('dark-mode');
    }
  }, [darkMode]);

  const loadSettings = async () => {
    try {
      const response = await sendRuntimeMessage({ type: 'GET_SETTINGS' });
      if (response?.settings) {
        setSettings(response.settings);
      }
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  };

  const loadStats = async () => {
    console.log("load stats")
    try {
      const tabs = await chrome.tabs.query({ active: true, currentWindow: true }) || [];
      const tab = tabs[0];

      // Don't try to load stats from chrome:// pages or extension pages
      if (!tab?.id || tab.url?.startsWith('chrome://') || tab.url?.startsWith('chrome-extension://') || tab.url?.startsWith('moz-extension://')) {
        setStats({ secretsDetected: 0, isEnabled: true });
        return;
      }

      // Ask background script for the badge count
      const response = await sendRuntimeMessage({
        type: 'GET_BADGE_COUNT',
        tabId: tab.id
      });

      if (response && typeof response.count === 'number') {
        setStats({ secretsDetected: response.count, isEnabled: true });
      } else {
        setStats({ secretsDetected: 0, isEnabled: true });
      }
    } catch (error) {
      // Content script not loaded or tab doesn't support it - use defaults
      setStats({ secretsDetected: 0, isEnabled: true });
    }
  };

  const loadCurrentSiteStatus = async () => {
    try {
      const tabs = await chrome.tabs.query({ active: true, currentWindow: true }) || [];
      const tab = tabs[0];

      // Don't process chrome:// pages or extension pages
      if (!tab?.id || tab.url?.startsWith('chrome://') || tab.url?.startsWith('chrome-extension://')) {
        setCurrentHostname('');
        setIsSiteDisabled(false);
        return;
      }

      const url = new URL(tab.url);
      const hostname = url.hostname;
      setCurrentHostname(hostname);

      // Check if this site is disabled
      const response = await sendRuntimeMessage({
        type: 'CHECK_SITE_STATUS',
        hostname: hostname
      });

      if (response) {
        setIsSiteDisabled(response.isDisabled);
      }
    } catch (error) {
      console.error('Error loading site status:', error);
      setCurrentHostname('');
      setIsSiteDisabled(false);
    }
  };

  const loadStatistics = async () => {
    try {
      const response = await sendRuntimeMessage({ type: 'GET_STATISTICS' });
      if (response?.statistics) {
        setStatistics(response.statistics);
      }
    } catch (error) {
      console.error('Error loading statistics:', error);
    }
  };

  const loadDarkMode = () => {
    const savedDarkMode = localStorage.getItem('darkMode') === 'true';
    setDarkMode(savedDarkMode);
  };

  const toggleDarkMode = () => {
    const newDarkMode = !darkMode;
    setDarkMode(newDarkMode);
    localStorage.setItem('darkMode', newDarkMode.toString());
  };

  const resetStatistics = async () => {
    if (!confirm('Are you sure you want to reset all statistics?')) return;

    try {
      await sendRuntimeMessage({ type: 'RESET_STATISTICS' });
      await loadStatistics();
    } catch (error) {
      console.error('Error resetting statistics:', error);
    }
  };

  const handleSettingChange = async (key, value) => {
    const newSettings = { ...settings, [key]: value };
    setSettings(newSettings);

    try {
      await sendRuntimeMessage({
        type: 'UPDATE_SETTINGS',
        settings: newSettings
      });
    } catch (error) {
      console.error('Error updating settings:', error);
    }
  };

  const handleScanPage = async () => {
    console.log("SCAN PAGE")
    try {
      const tabs = await chrome.tabs.query({ active: true, currentWindow: true }) || [];
      const tab = tabs[0];
      if (!tab?.id || tab.url?.startsWith('chrome://') || tab.url?.startsWith('chrome-extension://')) {
        return;
      }

      await sendTabMessage(tab.id, { type: 'SCAN_PAGE' });
      setTimeout(loadStats, 500);
    } catch (error) {
      // Content script not available - ignore
    }
  };

  const toggleExtension = async () => {
    const newEnabled = !stats.isEnabled;
    setStats({ ...stats, isEnabled: newEnabled });

    try {
      const tabs = await chrome.tabs.query({ active: true, currentWindow: true }) || [];
      const tab = tabs[0];
      if (!tab?.id || tab.url?.startsWith('chrome://') || tab.url?.startsWith('chrome-extension://')) {
        return;
      }

      await sendTabMessage(tab.id, {
        type: 'TOGGLE_EXTENSION',
        enabled: newEnabled
      });
    } catch (error) {
      // Content script not available - ignore
    }
  };

  const toggleCurrentSite = async () => {
    if (!currentHostname) return;

    try {
      const response = await sendRuntimeMessage({
        type: 'TOGGLE_SITE',
        hostname: currentHostname
      });

      if (response?.success) {
        setIsSiteDisabled(response.isDisabled);

        // Prompt user to reload the page
        const action = response.isDisabled ? 'disabled' : 'enabled';
        if (confirm(`Extension ${action} for ${currentHostname}.\n\nReload this page now?`)) {
          const tabs = await chrome.tabs.query({ active: true, currentWindow: true }) || [];
          const tab = tabs[0];
          if (tab?.id) {
            await chrome.tabs.reload(tab.id);
          }
        }
      }
    } catch (error) {
      console.error('Error toggling site:', error);
    }
  };

  // Pattern management functions
  const loadCustomPatterns = async () => {
    try {
      const response = await sendRuntimeMessage({ type: 'GET_CUSTOM_PATTERNS' });
      if (response?.patterns) {
        setCustomPatterns(response.patterns);
      }
    } catch (error) {
      console.error('Error loading custom patterns:', error);
    }
  };

  const handleImportPatterns = async (event) => {
    const file = event.target.files[0];
    if (!file) {
      alert('No file selected. Please try again.');
      return;
    }

    alert('Reading file: ' + file.name);

    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const data = JSON.parse(e.target.result);

        // Validate structure
        if (!data.patterns || !Array.isArray(data.patterns)) {
          alert('Invalid JSON format. Expected {patterns: [...]}');
          return;
        }

        // Validate each pattern
        const validatedPatterns = [];
        const invalidPatterns = [];


        for (const pattern of data.patterns) {
          if (validatePattern(pattern)) {
            validatedPatterns.push({
              ...pattern,
              id: `imported_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
              enabled: pattern.enabled !== false,
              createdAt: new Date().toISOString()
            });
          } else {
            console.log('Pattern invalid:', pattern.name);
            invalidPatterns.push(pattern.name || 'Unnamed pattern');
          }
        }


        if (validatedPatterns.length === 0) {
          const errorMsg = invalidPatterns.length > 0
            ? `No valid patterns found in file.\n\nInvalid patterns:\n- ${invalidPatterns.join('\n- ')}\n\nCheck browser console for details.`
            : 'No valid patterns found in file';
          alert(errorMsg);
          return;
        }

        // Show warning if some patterns were invalid
        if (invalidPatterns.length > 0) {
          console.warn('Some patterns were invalid and skipped:', invalidPatterns);
        }

        // Ask merge or replace
        const shouldReplace = confirm(
          `Found ${validatedPatterns.length} valid pattern(s).\n\n` +
          `OK = Replace all custom patterns\n` +
          `Cancel = Merge with existing patterns`
        );

        const finalPatterns = shouldReplace
          ? validatedPatterns
          : [...customPatterns, ...validatedPatterns];


        const response = await sendRuntimeMessage({
          type: 'SAVE_CUSTOM_PATTERNS',
          patterns: finalPatterns
        });


        if (response?.success) {
          setCustomPatterns(finalPatterns);
          alert(`Successfully imported ${validatedPatterns.length} pattern(s)`);
        } else {
          console.error('Failed to save patterns');
          alert('Failed to save patterns. Check console for details.');
        }
      } catch (error) {
        alert('Import failed: ' + error.message);
      }
    };

    reader.readAsText(file);
    event.target.value = ''; // Reset input
  };

  const handleExportPatterns = (exportAll = false) => {
    const patternsToExport = exportAll
      ? customPatterns
      : customPatterns.filter(p => p.id && p.id.startsWith('custom_'));

    if (patternsToExport.length === 0) {
      alert('No patterns to export');
      return;
    }

    const exportData = {
      version: '1.0',
      exportDate: new Date().toISOString(),
      patterns: patternsToExport.map(p => ({
        name: p.name,
        website: p.website || '',
        pattern: p.pattern,
        regexFlags: p.regexFlags || 'g',
        category: p.category,
        severity: p.severity,
        enabled: p.enabled !== false
      }))
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)],
      { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = `copy-safe-secrets-patterns-${Date.now()}.json`;
    a.click();

    URL.revokeObjectURL(url);
  };

  const validatePattern = (pattern) => {
    // Check required fields
    if (!pattern.name || !pattern.pattern || !pattern.category || !pattern.severity) {
      console.error('Pattern validation failed - missing required fields:', pattern);
      return false;
    }

    // Validate regex
    try {
      const flags = pattern.regexFlags || 'g';
      new RegExp(pattern.pattern, flags);
    } catch (e) {
      console.error('Invalid regex:', pattern.pattern, e);
      return false;
    }

    // Validate severity (accept critical, high, medium, low)
    if (!['critical', 'high', 'medium', 'low'].includes(pattern.severity)) {
      console.error('Invalid severity level:', pattern.severity);
      return false;
    }

    return true;
  };

  const handleDeletePattern = async (patternId) => {
    if (!confirm('Delete this pattern? This cannot be undone.')) return;

    try {
      const response = await sendRuntimeMessage({
        type: 'DELETE_CUSTOM_PATTERN',
        patternId: patternId
      });

      if (response?.success) {
        setCustomPatterns(customPatterns.filter(p => p.id !== patternId));
      }
    } catch (error) {
      console.error('Error deleting pattern:', error);
    }
  };

  const handleTogglePattern = async (patternId) => {
    const pattern = customPatterns.find(p => p.id === patternId);
    if (!pattern) return;

    try {
      const response = await sendRuntimeMessage({
        type: 'UPDATE_CUSTOM_PATTERN',
        patternId: patternId,
        pattern: { enabled: !pattern.enabled }
      });

      if (response?.success) {
        setCustomPatterns(customPatterns.map(p =>
          p.id === patternId ? { ...p, enabled: !p.enabled } : p
        ));
      }
    } catch (error) {
      console.error('Error toggling pattern:', error);
    }
  };

  return (
    <div className="app-container">
      <div className="header">
        <div className="logo">
          <span className="icon">🔒</span>
          <h1>Copy-Safe Secrets</h1>
        </div>
        <div className="status">
          <button
            className={`toggle-btn ${stats.isEnabled ? 'active' : ''}`}
            onClick={toggleExtension}
          >
            {stats.isEnabled ? '✓ Enabled' : '✗ Disabled'}
          </button>
        </div>
      </div>

      {!isFirefox && (
        <div className="stats-bar">
          <div className="stat">
            <span className="stat-value">{stats.secretsDetected}</span>
            <span className="stat-label">Secrets Found</span>
          </div>
          <button className="scan-btn" onClick={handleScanPage}>
            🔍 Scan Page
          </button>
        </div>
      )}

      {currentHostname && (
        <div className="site-control">
          <div className="site-info">
            <span className="site-label">Current site:</span>
            <span className="site-hostname">{currentHostname}</span>
          </div>
          <button
            className={`toggle-site-btn ${isSiteDisabled ? 'disabled' : 'enabled'}`}
            onClick={toggleCurrentSite}
            title={isSiteDisabled ? 'Enable extension for this site' : 'Disable extension for this site'}
          >
            {isSiteDisabled ? '🚫 Disabled' : '✓ Enabled'}
          </button>
        </div>
      )}

      <div className="tabs">
        <button
          className={`tab ${activeTab === 'settings' ? 'active' : ''}`}
          onClick={() => setActiveTab('settings')}
        >
          Settings
        </button>
        <button
          className={`tab ${activeTab === 'patterns' ? 'active' : ''}`}
          onClick={() => setActiveTab('patterns')}
        >
          Patterns
        </button>
        <button
          className={`tab ${activeTab === 'statistics' ? 'active' : ''}`}
          onClick={() => setActiveTab('statistics')}
        >
          Statistics
        </button>
        <button
          className={`tab ${activeTab === 'about' ? 'active' : ''}`}
          onClick={() => setActiveTab('about')}
        >
          About
        </button>
      </div>

      {activeTab === 'settings' && (
        <div className="content">
          <div className="setting-group">
            <div className="setting-header">
              <h3>Clipboard Protection</h3>
            </div>

            <div className="setting-item">
              <div className="setting-info">
                <label>Auto-clear timeout (seconds)</label>
                <p className="setting-description">
                  Clipboard will be cleared after this many seconds
                </p>
              </div>
              <input
                type="number"
                min="5"
                max="300"
                value={settings.clipboardTimeout}
                onChange={(e) => handleSettingChange('clipboardTimeout', parseInt(e.target.value))}
                className="timeout-input"
              />
            </div>

            <div className="setting-item">
              <div className="setting-info">
                <label>Auto-hide timeout (seconds)</label>
                <p className="setting-description">
                  Revealed secrets will be masked again after this many seconds
                </p>
              </div>
              <input
                type="number"
                min="5"
                max="300"
                value={settings.autoHideTimeout}
                onChange={(e) => handleSettingChange('autoHideTimeout', parseInt(e.target.value))}
                className="timeout-input"
              />
            </div>
          </div>

          <div className="setting-group">
            <div className="setting-header">
              <h3>Protection Features</h3>
            </div>

            <div className="setting-item">
              <div className="setting-info">
                <label>Paste Protection</label>
                <p className="setting-description">
                  Warn before pasting secrets into applications
                </p>
              </div>
              <label className="switch">
                <input
                  type="checkbox"
                  checked={settings.enablePasteProtection}
                  onChange={(e) => handleSettingChange('enablePasteProtection', e.target.checked)}
                />
                <span className="slider"></span>
              </label>
            </div>

            <div className="setting-item">
              <div className="setting-info">
                <label>Secret Masking</label>
                <p className="setting-description">
                  Automatically mask detected secrets on page
                </p>
              </div>
              <label className="switch">
                <input
                  type="checkbox"
                  checked={settings.enableSecretMasking}
                  onChange={(e) => handleSettingChange('enableSecretMasking', e.target.checked)}
                />
                <span className="slider"></span>
              </label>
            </div>

            <div className="setting-item">
              <div className="setting-info">
                <label>Auto-Scan Pages</label>
                <p className="setting-description">
                  Automatically scan pages for secrets
                </p>
              </div>
              <label className="switch">
                <input
                  type="checkbox"
                  checked={settings.enableAutoScan}
                  onChange={(e) => handleSettingChange('enableAutoScan', e.target.checked)}
                />
                <span className="slider"></span>
              </label>
            </div>

            <div className="setting-item">
              <div className="setting-info">
                <label>Notifications</label>
                <p className="setting-description">
                  Show notifications for clipboard events
                </p>
              </div>
              <label className="switch">
                <input
                  type="checkbox"
                  checked={settings.enableNotifications}
                  onChange={(e) => handleSettingChange('enableNotifications', e.target.checked)}
                />
                <span className="slider"></span>
              </label>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'patterns' && (
        <div className="content">
          <div className="patterns-section">
            {/* Import/Export Section */}
            <div className="setting-group">
              <div className="setting-header">
                <h3>Import / Export Patterns</h3>
              </div>

              <div className="import-export-controls">
                <div className="control-item">
                  <input
                    id="file-upload"
                    type="file"
                    accept=".json"
                    onChange={handleImportPatterns}
                    style={{ display: 'none' }}
                  />
                  <label htmlFor="file-upload" className="file-upload-btn">
                    📂 Import JSON File
                  </label>
                </div>

                <div className="control-item">
                  <button
                    className="export-btn"
                    onClick={() => handleExportPatterns(true)}
                    disabled={customPatterns.length === 0}
                  >
                    💾 Export All
                  </button>
                </div>
              </div>

              <p className="helper-text">
                Import custom secret patterns from JSON file or export your current patterns.
                Merge with existing or replace all on import.
              </p>
            </div>

            {/* Custom Patterns List */}
            <div className="setting-group">
              <div className="setting-header">
                <h3>Custom Patterns ({customPatterns.length})</h3>
              </div>

              {customPatterns.length === 0 ? (
                <div className="empty-state">
                  <p>No custom patterns yet.</p>
                  <p className="helper-text">
                    Import patterns from a JSON file to get started.
                  </p>
                </div>
              ) : (
                <div className="patterns-list">
                  {customPatterns.map((pattern) => (
                    <div key={pattern.id} className="pattern-item">
                      <div className="pattern-header">
                        <div className="pattern-info">
                          <label className="pattern-name">
                            <input
                              type="checkbox"
                              checked={pattern.enabled !== false}
                              onChange={() => handleTogglePattern(pattern.id)}
                            />
                            <span>{pattern.name}</span>
                          </label>
                          <span className={`severity-badge severity-${pattern.severity}`}>
                            {pattern.severity}
                          </span>
                        </div>
                        <button
                          className="delete-btn"
                          onClick={() => handleDeletePattern(pattern.id)}
                          title="Delete pattern"
                        >
                          ✕
                        </button>
                      </div>
                      <div className="pattern-details">
                        <div className="pattern-field">
                          <span className="field-label">Category:</span>
                          <span className="field-value">{pattern.category}</span>
                        </div>
                        {pattern.website && (
                          <div className="pattern-field">
                            <span className="field-label">Website:</span>
                            <a
                              href={pattern.website}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="field-value pattern-link"
                            >
                              {pattern.website}
                            </a>
                          </div>
                        )}
                        <div className="pattern-field">
                          <span className="field-label">Pattern:</span>
                          <code className="field-value pattern-code">{pattern.pattern}</code>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* JSON Format Example */}
            <div className="setting-group">
              <div className="setting-header">
                <h3>JSON Format Example</h3>
              </div>
              <pre className="json-example">{`{
  "version": "1.0",
  "patterns": [
    {
      "name": "My Custom Token",
      "pattern": "\\\\b(mytoken_[A-Za-z0-9]{32})\\\\b",
      "regexFlags": "g",
      "category": "generic",
      "severity": "high",
      "enabled": true
    }
  ]
}`}</pre>
              <p className="helper-text">
                <strong>Required fields:</strong> name, pattern, category, severity<br />
                <strong>Categories:</strong> payment, cloud, vcs, auth, ai, chat, email, communication, database, generic<br />
                <strong>Severity levels:</strong> critical, high, medium, low
              </p>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'statistics' && (
        <div className="content">
          <div className="statistics-section">
            <div className="section-header">
              <h3>Usage Statistics</h3>
              <button className="reset-stats-btn" onClick={resetStatistics} title="Reset all statistics">
                🔄 Reset
              </button>
            </div>

            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-card-value">{statistics.totalSecretsDetected}</div>
                <div className="stat-card-label">Total Secrets Detected</div>
              </div>
              <div className="stat-card">
                <div className="stat-card-value">{statistics.totalSecretsCopied}</div>
                <div className="stat-card-label">Total Secrets Copied</div>
              </div>
            </div>

            <div className="section-group">
              <h4>Detections by Type</h4>
              {Object.keys(statistics.detectionsByType).length > 0 ? (
                <div className="detection-types">
                  {Object.entries(statistics.detectionsByType)
                    .sort((a, b) => b[1] - a[1])
                    .slice(0, 10)
                    .map(([type, count]) => (
                      <div key={type} className="detection-type-item">
                        <span className="type-name">{type}</span>
                        <span className="type-count">{count}</span>
                      </div>
                    ))}
                </div>
              ) : (
                <p className="no-data">No detections yet</p>
              )}
            </div>

            <div className="stats-footer">
              <small>
                Statistics since: {new Date(statistics.lastReset).toLocaleDateString()}
              </small>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'about' && (
        <div className="content">
          <div className="about-section">
            <h3>About Copy-Safe Secrets</h3>
            <p>
              A developer security tool that prevents accidental leakage of sensitive
              data like API keys, tokens, and credentials while working in the browser.
            </p>

            <h4>Protected Secret Types</h4>
            <ul className="features-list">
              <li>Stripe API Keys</li>
              <li>AWS Access Keys</li>
              <li>GitHub Tokens</li>
              <li>JWT Tokens</li>
              <li>OpenAI & Anthropic API Keys</li>
              <li>Database Connection Strings</li>
              <li>OAuth Tokens</li>
              <li>Crypto addresses</li>
              <li>And many more...</li>
            </ul>

            <h4>Key Features</h4>
            <ul className="features-list">
              <li>🔍 Automatic secret detection</li>
              <li>🔒 Secure copy with auto-clear</li>
              <li>⚠️ Paste protection warnings</li>
              <li>👁️ Secret masking for screen sharing</li>
              <li>🚀 Real-time DOM scanning</li>
            </ul>

            <div className="security-note">
              <strong>🔐 Privacy First:</strong> All processing happens locally.
              No data is ever sent to external servers.
            </div>

            <h4>Quick Actions</h4>
            <div className="quick-actions">
              <button className="action-btn" onClick={toggleDarkMode}>
                {darkMode ? '☀️ Light Mode' : '🌙 Dark Mode'}
              </button>
            </div>

            <h4>Keyboard Shortcut</h4>
            <div className="shortcuts">
              <div className="shortcut-item">
                <kbd>Ctrl+Shift+E</kbd>
                <span>Open popup (Cmd+Shift+E on Mac)</span>
              </div>
            </div>

            <h4>Support Development</h4>
            <div className="donation-section">
              <p className="donation-text">
                If you find this extension helpful, consider supporting its development!
              </p>
              <div className="crypto-addresses">
                <div className="crypto-address-item">
                  <div className="crypto-label">
                    <span className="crypto-icon">₿</span>
                    <span>Bitcoin (BTC)</span>
                  </div>
                  <div className="crypto-address" title="Click to copy">
                    <code>bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh</code>
                    <button
                      className="copy-address-btn"
                      onClick={() => {
                        navigator.clipboard.writeText('bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh');
                        alert('BTC address copied to clipboard!');
                      }}
                    >
                      📋
                    </button>
                  </div>
                </div>
                <div className="crypto-address-item">
                  <div className="crypto-label">
                    <span className="crypto-icon">Ξ</span>
                    <span>Ethereum (ETH)</span>
                  </div>
                  <div className="crypto-address" title="Click to copy">
                    <code>0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb</code>
                    <button
                      className="copy-address-btn"
                      onClick={() => {
                        navigator.clipboard.writeText('0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb');
                        alert('ETH address copied to clipboard!');
                      }}
                    >
                      📋
                    </button>
                  </div>
                </div>
              </div>
              <p className="donation-note">
                <small>🙏 Thank you for your support!</small>
              </p>
            </div>

            <div className="footer">
              <div className="version">
                <span>Version 1.0.0</span>
              </div>
              <a
                href="https://github.com/anthropics/claude-code/issues"
                target="_blank"
                rel="noopener noreferrer"
                className="report-link"
              >
                🐛 Report Issue
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
