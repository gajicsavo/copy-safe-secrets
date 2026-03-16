/**
 * Background Service Worker - Copy-Safe Secrets
 * Handles clipboard timeout, notifications, and extension state management
 */

// Browser compatibility - Firefox uses browserAction (Manifest V2), Chrome uses action (Manifest V3)
const badgeAPI = chrome.browserAction || chrome.action;
const iconAPI = chrome.browserAction || chrome.action;

// Helper function for Firefox compatibility - sendMessage doesn't return Promise in Firefox
function sendMessage(tabId, message) {
  try {
    const result = chrome.tabs.sendMessage(tabId, message);
    // If it returns undefined (Firefox), return a resolved promise
    return result || Promise.resolve();
  } catch (error) {
    return Promise.resolve();
  }
}

// Extension state
let clipboardTimer = null;
let currentSecret = null;
let extensionEnabled = true;
let disabledSites = []; // List of sites where extension is disabled

// Statistics update queue to prevent race conditions
let statsUpdateQueue = Promise.resolve();
let cachedStats = null;

// Default settings
const DEFAULT_SETTINGS = {
  clipboardTimeout: 30,
  autoHideTimeout: 20,
  enablePasteProtection: true,
  enableSecretMasking: true,
  enableAutoScan: true,
  enableNotifications: true
};

/**
 * Initialize background script
 */
chrome.runtime.onInstalled.addListener(async (details) => {
  console.log('[Copy-Safe Secrets] Extension installed/updated');

  if (details.reason === 'install') {
    // Set default settings
    await chrome.storage.local.set({
      settings: DEFAULT_SETTINGS,
      disabledSites: [],
      customPatterns: [],
      statistics: {
        totalSecretsDetected: 0,
        totalSecretsCopied: 0,
        detectionsByType: {},
        lastReset: Date.now()
      }
    });

    // Note: Notifications disabled - iconUrl is required but SVG not supported
    // Users can see the extension is active via the popup
    console.log('[Copy-Safe Secrets] Extension installed successfully');
  }

  // Load disabled sites on startup
  const result = await chrome.storage.local.get(['disabledSites']) || {};
  disabledSites = result.disabledSites || [];

  // Load and cache statistics on startup
  await getStatistics();

  // Create context menus
  createContextMenus();
});

/**
 * Listen for messages from content scripts and popup
 */
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  switch (message.type) {
    case 'START_CLIPBOARD_TIMER':
      handleClipboardTimer(message.secret, message.timeout);
      sendResponse({ success: true });
      break;

    case 'CANCEL_CLIPBOARD_TIMER':
      cancelClipboardTimer();
      sendResponse({ success: true });
      break;

    case 'GET_EXTENSION_STATE':
      sendResponse({
        enabled: extensionEnabled,
        hasActiveTimer: clipboardTimer !== null,
        currentSecret: currentSecret ? '***' : null
      });
      break;

    case 'TOGGLE_EXTENSION':
      extensionEnabled = message.enabled;
      updateExtensionIcon(extensionEnabled);
      sendResponse({ success: true });
      break;

    case 'SECRETS_DETECTED':
      handleSecretsDetected(message.count, message.url, sender.tab);
      sendResponse({ success: true });
      break;

    case 'GET_SETTINGS':
      getSettings().then(settings => sendResponse({ settings }));
      return true; // Async response

    case 'UPDATE_SETTINGS':
      updateSettings(message.settings).then(() => {
        sendResponse({ success: true });
      });
      return true; // Async response

    case 'TOGGLE_SITE':
      toggleSiteStatus(message.hostname).then((isDisabled) => {
        sendResponse({ success: true, isDisabled });
      });
      return true; // Async response

    case 'CHECK_SITE_STATUS':
      checkSiteStatus(message.hostname).then((isDisabled) => {
        sendResponse({ isDisabled });
      });
      return true; // Async response

    case 'GET_DISABLED_SITES':
      getDisabledSites().then((sites) => {
        sendResponse({ sites });
      });
      return true; // Async response

    case 'GET_CUSTOM_PATTERNS':
      getCustomPatterns().then((patterns) => {
        sendResponse({ patterns });
      });
      return true; // Async response

    case 'SAVE_CUSTOM_PATTERNS':
      saveCustomPatterns(message.patterns).then((success) => {
        sendResponse({ success });
      });
      return true; // Async response

    case 'ADD_CUSTOM_PATTERN':
      addCustomPattern(message.pattern).then((success) => {
        sendResponse({ success });
      });
      return true; // Async response

    case 'DELETE_CUSTOM_PATTERN':
      deleteCustomPattern(message.patternId).then((success) => {
        sendResponse({ success });
      });
      return true; // Async response

    case 'UPDATE_CUSTOM_PATTERN':
      updateCustomPattern(message.patternId, message.pattern).then((success) => {
        sendResponse({ success });
      });
      return true; // Async response

    case 'GET_STATISTICS':
      getStatistics().then((stats) => {
        sendResponse({ statistics: stats });
      });
      return true; // Async response

    case 'UPDATE_STATISTICS':
      updateStatistics(message.statsType, message.secretType).then(() => {
        sendResponse({ success: true });
      });
      return true; // Async response

    case 'RESET_STATISTICS':
      resetStatistics().then(() => {
        sendResponse({ success: true });
      });
      return true; // Async response

    case 'GET_BADGE_COUNT':
      getBadgeCount(message.tabId).then((count) => {
        sendResponse({ count });
      });
      return true; // Async response
  }

  return true;
});

/**
 * Handle clipboard timer
 */
async function handleClipboardTimer(secret, timeout) {
  // Cancel existing timer
  if (clipboardTimer) {
    clearTimeout(clipboardTimer);
  }

  currentSecret = secret;

  // Set new timer
  clipboardTimer = setTimeout(async () => {
    await clearClipboard();
    currentSecret = null;
    clipboardTimer = null;
  }, timeout * 1000);

  // Note: Browser notifications disabled - using badge and in-page tooltips instead

  // Update badge
  updateBadge(timeout);
}

/**
 * Update badge with countdown
 */
function updateBadge(remainingSeconds) {
  if (remainingSeconds <= 0) {
    badgeAPI.setBadgeText({ text: '' });
    return;
  }

  badgeAPI.setBadgeText({ text: remainingSeconds.toString() });
  badgeAPI.setBadgeBackgroundColor({ color: '#FF9800' });

  setTimeout(() => {
    updateBadge(remainingSeconds - 1);
  }, 1000);
}

/**
 * Cancel clipboard timer
 */
function cancelClipboardTimer() {
  if (clipboardTimer) {
    clearTimeout(clipboardTimer);
    clipboardTimer = null;
    currentSecret = null;
    badgeAPI.setBadgeText({ text: '' });
  }
}

/**
 * Clear clipboard
 */
async function clearClipboard() {
  try {
    // Get current clipboard content
    const currentClipboard = await chrome.storage.local.get(['lastClipboard']) || {};

    // Only clear if it still contains our secret
    if (currentSecret && currentClipboard.lastClipboard === currentSecret) {
      // Clear by copying empty string (best we can do in service worker context)
      await chrome.storage.local.set({ lastClipboard: '' });

      // Send message to active tab to clear clipboard
      const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
      if (tabs[0]) {
        sendMessage(tabs[0].id, {
          type: 'CLEAR_CLIPBOARD'
        }).catch(() => {
          // Tab might not have content script, that's okay
        });
      }
    }

    // Note: Browser notifications disabled - badge cleared below indicates success

    // Clear badge
    badgeAPI.setBadgeText({ text: '' });

  } catch (error) {
    console.error('[Copy-Safe Secrets] Error clearing clipboard:', error);
  }
}

/**
 * Handle secrets detected event
 */
function handleSecretsDetected(count, url, tab) {
  if (!tab) return;

  // Update badge to show count
  if (count > 0) {
    badgeAPI.setBadgeText({ text: count.toString(), tabId: tab.id });
    badgeAPI.setBadgeBackgroundColor({ color: '#F44336', tabId: tab.id });
  }

  // Log detection event
  logSecretDetection(url, count);
}

/**
 * Log secret detection for analytics
 */
async function logSecretDetection(url, count) {
  try {
    const logs = await chrome.storage.local.get(['detectionLogs']) || { detectionLogs: [] };
    const detectionLogs = logs.detectionLogs || [];

    detectionLogs.push({
      url,
      count,
      timestamp: Date.now()
    });

    // Keep only last 100 entries
    if (detectionLogs.length > 100) {
      detectionLogs.splice(0, detectionLogs.length - 100);
    }

    await chrome.storage.local.set({ detectionLogs });
  } catch (error) {
    console.error('[Copy-Safe Secrets] Error logging detection:', error);
  }
}

/**
 * Get settings from storage
 */
async function getSettings() {
  try {
    const result = await chrome.storage.local.get(['settings']) || {};
    return { ...DEFAULT_SETTINGS, ...result.settings };
  } catch (error) {
    console.error('[Copy-Safe Secrets] Error getting settings:', error);
    return DEFAULT_SETTINGS;
  }
}

/**
 * Update settings in storage
 */
async function updateSettings(newSettings) {
  try {
    const currentSettings = await getSettings();
    const updatedSettings = { ...currentSettings, ...newSettings };
    await chrome.storage.local.set({ settings: updatedSettings });

    // Notify all tabs about settings change
    const tabs = await chrome.tabs.query({});
    tabs.forEach(tab => {
      sendMessage(tab.id, {
        type: 'UPDATE_SETTINGS',
        settings: updatedSettings
      }).catch(() => {
        // Tab might not have content script
      });
    });

  } catch (error) {
    console.error('[Copy-Safe Secrets] Error updating settings:', error);
  }
}

/**
 * Update extension icon based on state
 */
function updateExtensionIcon(enabled) {
  const iconPath = enabled ? 'icon-128.png' : 'icon-128-disabled.png';
  iconAPI.setIcon({
    path: {
      16: iconPath,
      48: iconPath,
      128: iconPath
    }
  });
}

/**
 * Handle tab updates - rescan page when URL changes
 */
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && extensionEnabled) {
    // Clear badge
    badgeAPI.setBadgeText({ text: '', tabId });

    // Trigger scan
    sendMessage(tabId, {
      type: 'SCAN_PAGE'
    }).catch(() => {
      // Content script might not be loaded yet
    });
  }
});

/**
 * Handle extension icon click - open popup
 */
iconAPI.onClicked.addListener((tab) => {
  // This won't fire if popup is defined, but keeping for reference
  iconAPI.openPopup();
});

/**
 * Alarm for periodic cleanup
 */
chrome.alarms.create('cleanup', { periodInMinutes: 60 });

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === 'cleanup') {
    cleanupOldLogs();
  }
});

/**
 * Cleanup old detection logs
 */
async function cleanupOldLogs() {
  try {
    const result = await chrome.storage.local.get(['detectionLogs']) || {};
    const logs = result.detectionLogs || [];

    // Remove logs older than 7 days
    const sevenDaysAgo = Date.now() - (7 * 24 * 60 * 60 * 1000);
    const filteredLogs = logs.filter(log => log.timestamp > sevenDaysAgo);

    await chrome.storage.local.set({ detectionLogs: filteredLogs });
  } catch (error) {
    console.error('[Copy-Safe Secrets] Error cleaning up logs:', error);
  }
}

/**
 * Toggle site enabled/disabled status
 */
async function toggleSiteStatus(hostname) {
  try {
    const result = await chrome.storage.local.get(['disabledSites']) || {};
    disabledSites = result.disabledSites || [];

    const index = disabledSites.indexOf(hostname);
    if (index > -1) {
      // Remove from disabled list (enable it)
      disabledSites.splice(index, 1);
    } else {
      // Add to disabled list
      disabledSites.push(hostname);
    }

    await chrome.storage.local.set({ disabledSites });

    const isDisabled = index === -1; // If it wasn't in the list, it's now disabled
    return isDisabled;
  } catch (error) {
    console.error('[Copy-Safe Secrets] Error toggling site:', error);
    return false;
  }
}

/**
 * Check if site is disabled
 */
async function checkSiteStatus(hostname) {
  try {
    const result = await chrome.storage.local.get(['disabledSites']) || {};
    disabledSites = result.disabledSites || [];
    return disabledSites.includes(hostname);
  } catch (error) {
    console.error('[Copy-Safe Secrets] Error checking site status:', error);
    return false;
  }
}

/**
 * Get all disabled sites
 */
async function getDisabledSites() {
  try {
    const result = await chrome.storage.local.get(['disabledSites']) || {};
    return result.disabledSites || [];
  } catch (error) {
    console.error('[Copy-Safe Secrets] Error getting disabled sites:', error);
    return [];
  }
}

/**
 * Get custom patterns
 */
async function getCustomPatterns() {
  try {
    const result = await chrome.storage.local.get(['customPatterns']) || {};
    return result.customPatterns || [];
  } catch (error) {
    console.error('[Copy-Safe Secrets] Error getting custom patterns:', error);
    return [];
  }
}

/**
 * Save custom patterns (bulk replace)
 */
async function saveCustomPatterns(patterns) {
  try {
    await chrome.storage.local.set({ customPatterns: patterns });

    // Notify all tabs to reload patterns
    const tabs = await chrome.tabs.query({});
    tabs.forEach(tab => {
      chrome.tabs.sendMessage(tab.id, {
        type: 'RELOAD_PATTERNS'
      }).catch(() => {
        // Tab might not have content script
      });
    });

    return true;
  } catch (error) {
    console.error('[Copy-Safe Secrets] Error saving custom patterns:', error);
    return false;
  }
}

/**
 * Add a single custom pattern
 */
async function addCustomPattern(pattern) {
  try {
    const patterns = await getCustomPatterns();

    // Generate unique ID
    const newPattern = {
      ...pattern,
      id: `custom_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      enabled: true,
      createdAt: new Date().toISOString()
    };

    patterns.push(newPattern);
    await chrome.storage.local.set({ customPatterns: patterns });

    // Notify content scripts
    const tabs = await chrome.tabs.query({});
    tabs.forEach(tab => {
      sendMessage(tab.id, {
        type: 'RELOAD_PATTERNS'
      }).catch(() => {});
    });

    return true;
  } catch (error) {
    console.error('[Copy-Safe Secrets] Error adding custom pattern:', error);
    return false;
  }
}

/**
 * Delete a custom pattern by ID
 */
async function deleteCustomPattern(patternId) {
  try {
    const patterns = await getCustomPatterns();
    const filtered = patterns.filter(p => p.id !== patternId);

    await chrome.storage.local.set({ customPatterns: filtered });

    // Notify content scripts
    const tabs = await chrome.tabs.query({});
    tabs.forEach(tab => {
      sendMessage(tab.id, {
        type: 'RELOAD_PATTERNS'
      }).catch(() => {});
    });

    return true;
  } catch (error) {
    console.error('[Copy-Safe Secrets] Error deleting custom pattern:', error);
    return false;
  }
}

/**
 * Update a custom pattern
 */
async function updateCustomPattern(patternId, updatedPattern) {
  try {
    const patterns = await getCustomPatterns();
    const index = patterns.findIndex(p => p.id === patternId);

    if (index > -1) {
      patterns[index] = {
        ...patterns[index],
        ...updatedPattern,
        id: patternId, // Keep original ID
        updatedAt: new Date().toISOString()
      };

      await chrome.storage.local.set({ customPatterns: patterns });

      // Notify content scripts
      const tabs = await chrome.tabs.query({});
      tabs.forEach(tab => {
        chrome.tabs.sendMessage(tab.id, {
          type: 'RELOAD_PATTERNS'
        }).catch(() => {});
      });

      return true;
    }

    return false;
  } catch (error) {
    console.error('[Copy-Safe Secrets] Error updating custom pattern:', error);
    return false;
  }
}

/**
 * Create context menus
 */
function createContextMenus() {
  // Remove all existing menus first
  chrome.contextMenus.removeAll(() => {
    // Main menu
    chrome.contextMenus.create({
      id: 'copy-safe-secrets-main',
      title: 'Copy-Safe Secrets',
      contexts: ['selection', 'page']
    });

    // Check if selection is a secret
    chrome.contextMenus.create({
      id: 'check-secret',
      parentId: 'copy-safe-secrets-main',
      title: 'Check if this is a secret',
      contexts: ['selection']
    });

    // Copy securely
    chrome.contextMenus.create({
      id: 'copy-secure',
      parentId: 'copy-safe-secrets-main',
      title: 'Copy securely (auto-clear)',
      contexts: ['selection']
    });

    // Separator
    chrome.contextMenus.create({
      id: 'separator1',
      parentId: 'copy-safe-secrets-main',
      type: 'separator',
      contexts: ['page', 'selection']
    });

    // Scan page
    chrome.contextMenus.create({
      id: 'scan-page',
      parentId: 'copy-safe-secrets-main',
      title: 'Scan page for secrets',
      contexts: ['page']
    });
  });
}

/**
 * Handle context menu clicks
 */
chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  switch (info.menuItemId) {
    case 'check-secret':
      if (info.selectionText) {
        sendMessage(tab.id, {
          type: 'CHECK_IF_SECRET',
          text: info.selectionText
        });
      }
      break;

    case 'copy-secure':
      if (info.selectionText) {
        sendMessage(tab.id, {
          type: 'COPY_SECURE',
          text: info.selectionText
        });
      }
      break;

    case 'scan-page':
      sendMessage(tab.id, {
        type: 'SCAN_PAGE'
      });
      break;
  }
});

/**
 * Handle keyboard shortcuts
 * Note: Only _execute_action (Ctrl+Shift+E) is defined, which opens the popup automatically
 */

/**
 * Get statistics
 */
async function getStatistics() {
  try {
    // Return cached stats if available
    if (cachedStats) {
      return { ...cachedStats };
    }

    const result = await chrome.storage.local.get(['statistics']) || {};
    const stats = result.statistics || {
      totalSecretsDetected: 0,
      totalSecretsCopied: 0,
      detectionsByType: {},
      lastReset: Date.now()
    };

    // Cache it
    cachedStats = stats;
    return { ...stats };
  } catch (error) {
    console.error('[Copy-Safe Secrets] Error getting statistics:', error);
    return {
      totalSecretsDetected: 0,
      totalSecretsCopied: 0,
      detectionsByType: {},
      lastReset: Date.now()
    };
  }
}

/**
 * Update statistics - using queue to prevent race conditions
 */
async function updateStatistics(type, secretType = null) {
  // Add to queue to ensure sequential updates
  statsUpdateQueue = statsUpdateQueue.then(async () => {
    try {
      // Use cached stats if available, otherwise fetch from storage
      let stats;
      if (cachedStats) {
        // Clone the cached stats to avoid modifying the cache directly
        stats = {
          ...cachedStats,
          detectionsByType: { ...cachedStats.detectionsByType }
        };
      } else {
        const result = await chrome.storage.local.get(['statistics']) || {};
        stats = result.statistics || {
          totalSecretsDetected: 0,
          totalSecretsCopied: 0,
          detectionsByType: {},
          lastReset: Date.now()
        };
      }

      if (type === 'detected') {
        stats.totalSecretsDetected++;
        if (secretType) {
          stats.detectionsByType[secretType] = (stats.detectionsByType[secretType] || 0) + 1;
        }
      } else if (type === 'copied') {
        stats.totalSecretsCopied++;
      }

      // Update cache and storage
      cachedStats = stats;
      await chrome.storage.local.set({ statistics: stats });
    } catch (error) {
      console.error('[Copy-Safe Secrets] Error updating statistics:', error);
    }
  });

  return statsUpdateQueue;
}

/**
 * Reset statistics
 */
async function resetStatistics() {
  try {
    const freshStats = {
      totalSecretsDetected: 0,
      totalSecretsCopied: 0,
      detectionsByType: {},
      lastReset: Date.now()
    };
    cachedStats = freshStats; // Update cache
    await chrome.storage.local.set({ statistics: freshStats });
  } catch (error) {
    console.error('[Copy-Safe Secrets] Error resetting statistics:', error);
  }
}

/**
 * Get badge count for a specific tab
 */
async function getBadgeCount(tabId) {
  console.log("tabId", tabId)
  try {
    return new Promise((resolve) => {
      badgeAPI.getBadgeText({ tabId }, (text) => {
        if (chrome.runtime.lastError) {
          resolve(0);
        } else {
          const count = text && !isNaN(parseInt(text)) ? parseInt(text) : 0;
          resolve(count);
        }
      });
    });
  } catch (error) {
    console.error('[Copy-Safe Secrets] Error getting badge count:', error);
    return 0;
  }
}

console.log('[Copy-Safe Secrets] Background service worker initialized');
