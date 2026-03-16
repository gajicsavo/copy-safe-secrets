/**
 * Content Script - Copy-Safe Secrets (Bundled)
 * Non-invasive detection that doesn't break page functionality
 */

// ============================================================================
// SECRET DETECTION MODULE (Inlined)
// ============================================================================

// Secret pattern definitions with metadata
/**
 * AUTO-GENERATED FILE - DO NOT EDIT MANUALLY
 * Generated from config/default-patterns.json
 * Total patterns: 41
 */

const SECRET_PATTERNS = [
  {
    name: "Stripe API Key",
    website: "https://stripe.com",
    pattern: new RegExp("\\b(sk_live_[0-9a-zA-Z]{24,})\\b", "g"),
    category: "payment",
    severity: "critical",
    contextRequired: false
  },
  {
    name: "Stripe Restricted Key",
    website: "https://stripe.com",
    pattern: new RegExp("\\b(rk_live_[0-9a-zA-Z]{24,})\\b", "g"),
    category: "payment",
    severity: "critical",
    contextRequired: false
  },
  {
    name: "Stripe Test Key",
    website: "https://stripe.com",
    pattern: new RegExp("\\b(sk_test_[0-9a-zA-Z]{24,})\\b", "g"),
    category: "payment",
    severity: "high",
    contextRequired: false
  },
  {
    name: "AWS Access Key",
    website: "https://aws.amazon.com",
    pattern: new RegExp("\\b(AKIA[0-9A-Z]{16})\\b", "g"),
    category: "cloud",
    severity: "critical",
    contextRequired: false
  },
  {
    name: "GitHub Token",
    website: "https://github.com",
    pattern: new RegExp("\\b(ghp_[0-9A-Za-z]{36,})\\b", "g"),
    category: "vcs",
    severity: "critical",
    contextRequired: false
  },
  {
    name: "GitHub OAuth Token",
    website: "https://github.com",
    pattern: new RegExp("\\b(gho_[0-9A-Za-z]{36,})\\b", "g"),
    category: "vcs",
    severity: "critical",
    contextRequired: false
  },
  {
    name: "GitHub App Token",
    website: "https://github.com",
    pattern: new RegExp("\\b(ghu_[0-9A-Za-z]{36,})\\b", "g"),
    category: "vcs",
    severity: "critical",
    contextRequired: false
  },
  {
    name: "GitHub Refresh Token",
    website: "https://github.com",
    pattern: new RegExp("\\b(ghr_[0-9A-Za-z]{36,})\\b", "g"),
    category: "vcs",
    severity: "critical",
    contextRequired: false
  },
  {
    name: "JWT Token",
    website: "https://jwt.io",
    pattern: new RegExp("\\b(eyJ[A-Za-z0-9-_]+\\.eyJ[A-Za-z0-9-_]+\\.[A-Za-z0-9-_]+)\\b", "g"),
    category: "auth",
    severity: "high",
    contextRequired: false
  },
  {
    name: "Google API Key",
    website: "https://cloud.google.com",
    pattern: new RegExp("\\b(AIza[0-9A-Za-z-_]{35})\\b", "g"),
    category: "cloud",
    severity: "critical",
    contextRequired: false
  },
  {
    name: "Google OAuth",
    website: "https://cloud.google.com",
    pattern: new RegExp("\\b([0-9]+-[0-9A-Za-z_]{32}\\.apps\\.googleusercontent\\.com)\\b", "g"),
    category: "auth",
    severity: "high",
    contextRequired: false
  },
  {
    name: "Slack Token",
    website: "https://slack.com",
    pattern: new RegExp("\\b(xox[baprs]-[0-9A-Za-z-]{10,})\\b", "g"),
    category: "chat",
    severity: "critical",
    contextRequired: false
  },
  {
    name: "Slack Webhook",
    website: "https://slack.com",
    pattern: new RegExp("https:\\/\\/hooks\\.slack\\.com\\/services\\/T[A-Z0-9]{8,}\\/B[A-Z0-9]{8,}\\/[A-Za-z0-9]{24,}", "g"),
    category: "chat",
    severity: "critical",
    contextRequired: false
  },
  {
    name: "OpenAI API Key",
    website: "https://openai.com",
    pattern: new RegExp("\\b(sk-[A-Za-z0-9]{48,})\\b", "g"),
    category: "ai",
    severity: "critical",
    contextRequired: false
  },
  {
    name: "Anthropic API Key",
    website: "https://anthropic.com",
    pattern: new RegExp("\\b(sk-ant-[A-Za-z0-9-_]{95,})\\b", "g"),
    category: "ai",
    severity: "critical",
    contextRequired: false
  },
  {
    name: "SendGrid API Key",
    website: "https://sendgrid.com",
    pattern: new RegExp("\\b(SG\\.[A-Za-z0-9_-]{22}\\.[A-Za-z0-9_-]{43})\\b", "g"),
    category: "email",
    severity: "critical",
    contextRequired: false
  },
  {
    name: "Twilio API Key",
    website: "https://twilio.com",
    pattern: new RegExp("\\b(SK[a-z0-9]{32})\\b", "g"),
    category: "communication",
    severity: "critical",
    contextRequired: false
  },
  {
    name: "NPM Token",
    website: "https://npmjs.com",
    pattern: new RegExp("\\b(npm_[A-Za-z0-9]{36})\\b", "g"),
    category: "package",
    severity: "critical",
    contextRequired: false
  },
  {
    name: "Bearer Token",
    website: "",
    pattern: new RegExp("\\b(Bearer\\s+[A-Za-z0-9_-]{20,})\\b", "g"),
    category: "auth",
    severity: "high",
    contextRequired: false
  },
  {
    name: "Database Connection String",
    website: "",
    pattern: new RegExp("(mongodb|postgresql|mysql):\\/\\/[^\\s<>\"]+", "gi"),
    category: "database",
    severity: "critical",
    contextRequired: false
  },
  {
    name: "BTC",
    website: "https://bitcoin.org/",
    pattern: new RegExp("^(bc1[qpzry9x8gf2tvdw0s3jn54khce6mua7l]{11,71}|[13][a-km-zA-HJ-NP-Z1-9]{25,33})$", "g"),
    category: "crypto",
    severity: "low",
    contextRequired: false
  },
  {
    name: "BTC-MAIN",
    website: "https://bitcoin.org/",
    pattern: new RegExp("^(bc1[qpzry9x8gf2tvdw0s3jn54khce6mua7l]{11,71}|[13][a-km-zA-HJ-NP-Z1-9]{25,33})$", "g"),
    category: "crypto",
    severity: "low",
    contextRequired: false
  },
  {
    name: "DOGE",
    website: "http://dogecoin.com/",
    pattern: new RegExp("^[DA][1-9A-HJ-NP-Za-km-z]{25,34}$", "g"),
    category: "crypto",
    severity: "low",
    contextRequired: false
  },
  {
    name: "DOGE-MAIN",
    website: "http://dogecoin.com/",
    pattern: new RegExp("^[DA][1-9A-HJ-NP-Za-km-z]{25,34}$", "g"),
    category: "crypto",
    severity: "low",
    contextRequired: false
  },
  {
    name: "BCH",
    website: "https://bch.info/",
    pattern: new RegExp("^(?:[1]{1}[a-km-zA-HJ-NP-Z1-9]{26,33}|(bitcoincash:)?(q|p)[a-z0-9]{41})$", "g"),
    category: "crypto",
    severity: "low",
    contextRequired: false
  },
  {
    name: "BCH-MAIN",
    website: "https://bch.info/",
    pattern: new RegExp("^(?:[1]{1}[a-km-zA-HJ-NP-Z1-9]{26,33}|(bitcoincash:)?(q|p)[a-z0-9]{41})$", "g"),
    category: "crypto",
    severity: "low",
    contextRequired: false
  },
  {
    name: "LTC",
    website: "http://litecoin.org",
    pattern: new RegExp("^(ltc1[qpzry9x8gf2tvdw0s3jn54khce6mua7l]{11,71}|[LM3][a-km-zA-HJ-NP-Z1-9]{25,33})$", "g"),
    category: "crypto",
    severity: "low",
    contextRequired: false
  },
  {
    name: "LTC-MAIN",
    website: "http://litecoin.org",
    pattern: new RegExp("^(ltc1[qpzry9x8gf2tvdw0s3jn54khce6mua7l]{11,71}|[LM3][a-km-zA-HJ-NP-Z1-9]{25,33})$", "g"),
    category: "crypto",
    severity: "low",
    contextRequired: false
  },
  {
    name: "SOL",
    website: "https://solana.com/",
    pattern: new RegExp("^[1-9A-HJ-NP-Za-km-z]{32,44}$", "g"),
    category: "crypto",
    severity: "low",
    contextRequired: false
  },
  {
    name: "SOL-MAIN",
    website: "https://solana.com/",
    pattern: new RegExp("^[1-9A-HJ-NP-Za-km-z]{32,44}$", "g"),
    category: "crypto",
    severity: "low",
    contextRequired: false
  },
  {
    name: "W-SOL",
    website: "https://wormhole.com/",
    pattern: new RegExp("^[1-9A-HJ-NP-Za-km-z]{32,44}$", "g"),
    category: "crypto",
    severity: "low",
    contextRequired: false
  },
  {
    name: "EVM Address (BSC/ETH/Polygon/etc)",
    website: "https://ethereum.org",
    pattern: new RegExp("^0x[a-fA-F0-9]{40}$", "g"),
    category: "crypto",
    severity: "low",
    contextRequired: false
  },
  {
    name: "Generic API Key",
    website: "",
    pattern: new RegExp("\\b(api[_-]?key[_-]?[=:]\\s*['\"]?[A-Za-z0-9_-]{20,}['\"]?)\\b", "gi"),
    category: "generic",
    severity: "medium",
    contextRequired: false
  },
  {
    name: "USDC-SOL",
    website: "https://www.circle.com/en/usdc",
    pattern: new RegExp("^[1-9A-HJ-NP-Za-km-z]{32,44}$", "g"),
    category: "crypto",
    severity: "low",
    contextRequired: false
  },
  {
    name: "USDT-SOL",
    website: "https://tether.to",
    pattern: new RegExp("^[1-9A-HJ-NP-Za-km-z]{32,44}$", "g"),
    category: "crypto",
    severity: "low",
    contextRequired: false
  },
  {
    name: "ADA",
    website: "https://www.cardano.org/en/home/",
    pattern: new RegExp("^addr1[0-9A-Za-z]{93,98}$", "g"),
    category: "crypto",
    severity: "low",
    contextRequired: false
  },
  {
    name: "ADA-MAIN",
    website: "https://www.cardano.org/en/home/",
    pattern: new RegExp("^addr1[0-9A-Za-z]{93,98}$", "g"),
    category: "crypto",
    severity: "low",
    contextRequired: false
  },
  {
    name: "DOT",
    website: "https://polkadot.network/",
    pattern: new RegExp("^[1-9A-HJ-NP-Za-km-z]{47,50}$", "g"),
    category: "crypto",
    severity: "low",
    contextRequired: false
  },
  {
    name: "USDT-TRC20",
    website: "https://tether.to",
    pattern: new RegExp("^T[a-zA-Z0-9]{33}$", "g"),
    category: "crypto",
    severity: "low",
    contextRequired: false
  },
  {
    name: "XRP",
    website: "https://ripple.com/currency/",
    pattern: new RegExp("^(r[1-9A-HJ-NP-Za-km-z]{25,34}|[XT][1-9A-HJ-NP-Za-km-z]{46,90})$", "g"),
    category: "crypto",
    severity: "low",
    contextRequired: false
  },
  {
    name: "XRP-MAIN",
    website: "https://ripple.com/currency/",
    pattern: new RegExp("^(r[1-9A-HJ-NP-Za-km-z]{25,34}|[XT][1-9A-HJ-NP-Za-km-z]{46,90})$", "g"),
    category: "crypto",
    severity: "low",
    contextRequired: false
  }
];




function detectSecrets(text) {
  if (!text || typeof text !== 'string') return [];

  const detected = [];
  const seenSecrets = new Set();

  // Use merged patterns (default + custom)
  for (const patternDef of mergedPatterns) {
    const regex = patternDef.pattern;
    const patternStr = regex.source;

    // Check if pattern uses anchors (^ or $) - these are word/token patterns
    const usesAnchors = patternStr.startsWith('^') || patternStr.endsWith('$');

    if (usesAnchors) {
      // For patterns with anchors, split text into tokens and test each one
      // Split by whitespace and common delimiters
      const tokens = text.split(/[\s,;:()[\]{}<>'"]+/);

      for (const token of tokens) {
        if (!token || token.length < 10) continue; // Skip short tokens

        // Test token against pattern
        const tokenRegex = new RegExp(patternStr, regex.flags);
        const match = tokenRegex.exec(token);

        if (match) {
          const secret = match[1] || match[0];

          if (seenSecrets.has(secret)) continue;
          if (patternDef.contextRequired) continue;

          seenSecrets.add(secret);

          // Find the position in original text
          const startIndex = text.indexOf(secret);

          detected.push({
            value: secret,
            name: patternDef.name,
            category: patternDef.category,
            severity: patternDef.severity,
            startIndex: startIndex,
            endIndex: startIndex + secret.length
          });
        }
      }
    } else {
      // For patterns without anchors, scan the entire text as before
      const globalRegex = new RegExp(patternStr, regex.flags);
      let match;

      while ((match = globalRegex.exec(text)) !== null) {
        const secret = match[1] || match[0];

        if (seenSecrets.has(secret)) continue;
        if (patternDef.contextRequired) continue;

        seenSecrets.add(secret);

        detected.push({
          value: secret,
          name: patternDef.name,
          category: patternDef.category,
          severity: patternDef.severity,
          startIndex: match.index,
          endIndex: match.index + secret.length
        });
      }
    }
  }

  return detected;
}

function checkClipboardForSecrets(text) {
  const detected = detectSecrets(text);
  return {
    hasSecrets: detected.length > 0,
    secrets: detected
  };
}

function maskSecret(secret, visibleChars = 4) {
  if (!secret || secret.length <= visibleChars) {
    return '*'.repeat(secret.length);
  }

  const visible = secret.substring(0, visibleChars);
  const masked = '*'.repeat(Math.min(secret.length - visibleChars, 20));

  return `${visible}${masked}`;
}

function getSecretDescription(secretName) {
  const descriptions = {
    'Stripe API Key': 'Stripe live API key - grants full access to Stripe account',
    'AWS Access Key': 'AWS access key - provides programmatic access to AWS services',
    'GitHub Token': 'GitHub personal access token - grants access to repositories',
    'JWT Token': 'JSON Web Token - may contain authentication credentials',
    'OpenAI API Key': 'OpenAI API key - provides access to OpenAI services',
    'Anthropic API Key': 'Anthropic API key - provides access to Claude API',
    'Database Connection String': 'Database connection string - contains database credentials'
  };

  return descriptions[secretName] || 'Potentially sensitive credential or token';
}

// ============================================================================
// CONTENT SCRIPT LOGIC - NON-INVASIVE OVERLAY APPROACH
// ============================================================================

let isEnabled = true;
let scanInterval = null;
let detectedSecrets = [];
let isContextInvalidated = false;
let revealTimers = new Map(); // Track auto-hide timers for revealed secrets
let customPatterns = []; // Custom patterns from user
let mergedPatterns = [...SECRET_PATTERNS]; // Default + custom patterns
let countedSecrets = new Set(); // Track which secrets have been counted for statistics
let settings = {
  clipboardTimeout: 30,
  enablePasteProtection: true,
  enableSecretMasking: true,
  enableAutoScan: true,
  autoHideTimeout: 20 // Auto-hide revealed secrets after N seconds
};

const SCAN_DEBOUNCE_MS = 2000;

// Check if extension context is valid
function isExtensionContextValid() {
  if (isContextInvalidated) return false;

  try {
    // Try to access chrome.runtime
    if (!chrome.runtime || !chrome.runtime.id) {
      isContextInvalidated = true;
      return false;
    }
    return true;
  } catch (e) {
    isContextInvalidated = true;
    return false;
  }
}

async function init() {
  console.log('[Copy-Safe Secrets] Content script initialized');

  // Clear counted secrets on page load (new page = fresh statistics)
  countedSecrets.clear();

  // Check if extension is disabled for this site
  const hostname = window.location.hostname;
  try {
    const response = await chrome.runtime.sendMessage({
      type: 'CHECK_SITE_STATUS',
      hostname: hostname
    });

    if (response?.isDisabled) {
      console.log(`[Copy-Safe Secrets] Extension disabled for ${hostname}`);
      isEnabled = false;
      return; // Don't initialize anything
    }
  } catch (error) {
    console.error('[Copy-Safe Secrets] Error checking site status:', error);
  }

  // Load custom patterns
  await loadCustomPatterns();

  loadSettings().then(() => {
    if (settings.enableAutoScan) {
      startScanning();
    }

    if (settings.enablePasteProtection) {
      setupPasteProtection();
    }
  });

  chrome.runtime.onMessage.addListener(handleMessage);
  setupMutationObserver();
}

/**
 * Load custom patterns and merge with defaults
 */
async function loadCustomPatterns() {
  try {
    const response = await chrome.runtime.sendMessage({ type: 'GET_CUSTOM_PATTERNS' });
    if (response?.patterns) {
      customPatterns = response.patterns.filter(p => p.enabled !== false);

      // Convert custom patterns to the format used by SECRET_PATTERNS
      const convertedCustomPatterns = customPatterns.map(p => {
        try {
          const flags = p.regexFlags || 'g';
          return {
            name: p.name,
            pattern: new RegExp(p.pattern, flags),
            category: p.category,
            severity: p.severity,
            contextRequired: p.contextRequired || false
          };
        } catch (error) {
          console.error(`[Copy-Safe Secrets] Invalid custom pattern: ${p.name}`, error);
          return null;
        }
      }).filter(p => p !== null);

      // Merge default and custom patterns
      mergedPatterns = [...SECRET_PATTERNS, ...convertedCustomPatterns];

      console.log(`[Copy-Safe Secrets] Loaded ${convertedCustomPatterns.length} custom patterns`);
    }
  } catch (error) {
    console.error('[Copy-Safe Secrets] Error loading custom patterns:', error);
    mergedPatterns = [...SECRET_PATTERNS]; // Fallback to defaults
  }
}

async function loadSettings() {
  try {
    const result = await chrome.storage.local.get(['settings']);
    if (result.settings) {
      settings = { ...settings, ...result.settings };
    }
  } catch (error) {
    console.error('[Copy-Safe Secrets] Error loading settings:', error);
  }
}

function handleMessage(message, sender, sendResponse) {
  switch (message.type) {
    case 'SCAN_PAGE':
      scanPage();
      sendResponse({ success: true });
      break;

    case 'TOGGLE_EXTENSION':
      isEnabled = message.enabled;
      if (!isEnabled) {
        clearDetectedSecrets();
      } else {
        scanPage();
      }
      sendResponse({ success: true });
      break;

    case 'UPDATE_SETTINGS':
      settings = { ...settings, ...message.settings };
      if (settings.enableAutoScan) {
        startScanning();
      } else {
        stopScanning();
      }
      sendResponse({ success: true });
      break;

    case 'GET_STATS':
      sendResponse({
        secretsDetected: detectedSecrets.length,
        isEnabled
      });
      return true; // Ensure response is sent

    case 'RELOAD_PATTERNS':
      loadCustomPatterns().then(() => {
        // Re-scan the page with updated patterns
        if (isEnabled && settings.enableAutoScan) {
          scanPage();
        }
        sendResponse({ success: true });
      });
      return true; // Async response
      break;

    case 'CLEAR_CLIPBOARD':
      navigator.clipboard.writeText('').catch(() => {});
      sendResponse({ success: true });
      break;
  }

  return true;
}

function startScanning() {
  if (scanInterval) return;

  scanPage();

  scanInterval = setInterval(() => {
    scanPage();
  }, 5000);
}

function stopScanning() {
  if (scanInterval) {
    clearInterval(scanInterval);
    scanInterval = null;
  }
}

function scanPage() {
  if (!isEnabled || !isExtensionContextValid()) {
    if (isContextInvalidated) {
      stopScanning();
    }
    return;
  }

  // Get all text content from the page
  const bodyText = document.body.innerText || document.body.textContent || '';

  const secrets = detectSecrets(bodyText);

  if (secrets.length > 0) {
    detectedSecrets = secrets;

    // Apply visual masking if enabled
    if (settings.enableSecretMasking) {
      applySecretMasking(secrets);
    }

    // Only send message if context is still valid
    if (isExtensionContextValid()) {
      chrome.runtime.sendMessage({
        type: 'SECRETS_DETECTED',
        count: secrets.length,
        url: window.location.href
      }).catch((error) => {
        // Extension context invalidated
        if (error.message && error.message.includes('Extension context invalidated')) {
          isContextInvalidated = true;
          stopScanning();
        }
      });

      // Update statistics for each detected secret (only count new ones)
      secrets.forEach(secret => {
        // Create a unique key for this secret (value + type)
        const secretKey = `${secret.name}:${secret.value}`;

        // Only count if we haven't seen this exact secret before
        if (!countedSecrets.has(secretKey)) {
          countedSecrets.add(secretKey);

          chrome.runtime.sendMessage({
            type: 'UPDATE_STATISTICS',
            statsType: 'detected',
            secretType: secret.name
          }).catch(() => {
            // Silently fail if extension context is invalidated
          });
        }
      });
    }
  }
}

/**
 * Apply CSS-based masking to secrets without modifying DOM
 */
function applySecretMasking(secrets) {
  // Remove existing style element
  const existingStyle = document.getElementById('css-secrets-mask-styles');
  if (existingStyle) {
    existingStyle.remove();
  }

  if (secrets.length === 0) return;

  // Create CSS rules to blur/hide secret text
  const styleEl = document.createElement('style');
  styleEl.id = 'css-secrets-mask-styles';

  let cssRules = '';

  // For each secret, we'll use a pseudo-element approach with text-security
  // But since that's not widely supported, we'll use a blur filter instead

  secrets.forEach((secret, index) => {
    // Escape special characters in the secret for use in CSS
    const escapedSecret = CSS.escape(secret.value);

    // Add a data attribute based approach
    cssRules += `
      /* Blur any element containing this specific secret */
      *[data-secret-masked="${index}"] {
        filter: blur(5px);
        user-select: none;
        cursor: not-allowed;
        transition: filter 0.3s ease;
      }

      *[data-secret-masked="${index}"]:hover {
        filter: blur(2px);
      }

      *[data-secret-masked="${index}"].css-revealed {
        filter: none;
        user-select: text;
        cursor: text;
      }

      /* Keep indicators visible - no blur - use transform to create new stacking context */
      *[data-secret-masked="${index}"] .css-secret-indicators {
        filter: none !important;
        backdrop-filter: none !important;
        transform: translateZ(0);
        will-change: transform;
      }

      *[data-secret-masked="${index}"] .css-secret-indicator {
        filter: none !important;
        backdrop-filter: none !important;
      }

      *[data-secret-masked="${index}"] .css-lock-indicator,
      *[data-secret-masked="${index}"] .css-copy-indicator {
        filter: none !important;
        backdrop-filter: none !important;
      }
    `;
  });

  styleEl.textContent = cssRules;
  document.head.appendChild(styleEl);

  // Now find and mark text nodes containing secrets
  markSecretsInDOM(secrets);
}

/**
 * Mark elements containing secrets with data attributes
 */
function markSecretsInDOM(secrets) {
  const walker = document.createTreeWalker(
    document.body,
    NodeFilter.SHOW_TEXT,
    null
  );

  const nodesToMark = [];

  let node;
  while ((node = walker.nextNode())) {
    const text = node.textContent;

    secrets.forEach((secret, index) => {
      if (text.includes(secret.value)) {
        // Mark the parent element
        let parent = node.parentElement;

        // Find the closest wrappable parent (not body/html)
        while (parent && ['BODY', 'HTML', 'HEAD'].includes(parent.tagName)) {
          parent = parent.parentElement;
        }

        if (parent && !parent.hasAttribute('data-secret-masked')) {
          nodesToMark.push({ element: parent, index });
        }
      }
    });
  }

  // Apply masking to marked elements
  nodesToMark.forEach(({ element, index }) => {
    element.setAttribute('data-secret-masked', index);
    element.setAttribute('data-secret-index', index); // Store index for positioning

    // Add click listener to reveal
    if (!element.hasAttribute('data-reveal-listener')) {
      element.setAttribute('data-reveal-listener', 'true');
      element.addEventListener('click', function revealHandler(e) {
        if (e.shiftKey) { // Shift+Click to reveal
          this.classList.toggle('css-revealed');

          // Show tooltip
          if (this.classList.contains('css-revealed')) {
            showTooltip(this, 'Secret revealed! Click again to hide.');
          } else {
            showTooltip(this, 'Secret hidden');
          }
        }
      });

      // Make parent position relative if needed for positioning reference
      const computedStyle = window.getComputedStyle(element);
      if (computedStyle.position === 'static') {
        element.style.position = 'relative';
      }

      // Get element position for absolutely positioned buttons outside blur context
      const rect = element.getBoundingClientRect();

      // Add visual indicators container OUTSIDE the blurred element (append to body)
      const indicatorsContainer = document.createElement('div');
      indicatorsContainer.className = 'css-secret-indicators';
      indicatorsContainer.setAttribute('data-for-secret', index);
      indicatorsContainer.style.cssText = `
        position: fixed;
        top: ${rect.top - 10}px;
        left: ${rect.right - 10}px;
        display: flex;
        gap: 4px;
        z-index: 999999;
        pointer-events: auto;
      `;

      // Lock indicator
      const lockIndicator = document.createElement('span');
      lockIndicator.className = 'css-secret-indicator css-lock-indicator';
      lockIndicator.textContent = '🔒';
      lockIndicator.title = 'Click to reveal/hide secret';
      lockIndicator.style.cssText = `
        background: #ff9800;
        color: white;
        border-radius: 50%;
        width: 20px;
        height: 20px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 12px;
        cursor: pointer;
        filter: none;
        isolation: isolate;
        transition: all 0.2s ease;
      `;

      // Add hover effect for lock indicator
      lockIndicator.addEventListener('mouseenter', () => {
        lockIndicator.style.transform = 'scale(1.1)';
        lockIndicator.style.boxShadow = '0 2px 8px rgba(255, 152, 0, 0.4)';
      });

      lockIndicator.addEventListener('mouseleave', () => {
        lockIndicator.style.transform = 'scale(1)';
        lockIndicator.style.boxShadow = 'none';
      });

      // Add click to reveal/hide
      lockIndicator.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();

        element.classList.toggle('css-revealed');

        // Update icon
        if (element.classList.contains('css-revealed')) {
          lockIndicator.textContent = '👁️';
          lockIndicator.title = 'Click to hide secret';
          showTooltip(element, 'Secret revealed! Click again to hide.');

          // Show notification
          showNotification(
            'Secret Revealed',
            `Will auto-hide in ${settings.autoHideTimeout} seconds`,
            'warning'
          );

          // Clear any existing timer for this element
          const elementId = element.getAttribute('data-secret-index') || index.toString();
          if (revealTimers.has(elementId)) {
            clearTimeout(revealTimers.get(elementId));
          }

          // Set auto-hide timer
          const timer = setTimeout(() => {
            if (element.classList.contains('css-revealed')) {
              element.classList.remove('css-revealed');
              lockIndicator.textContent = '🔒';
              lockIndicator.title = 'Click to reveal secret';
              showNotification('Secret Auto-Hidden', 'Secret masked for security', 'success');
            }
            revealTimers.delete(elementId);
          }, settings.autoHideTimeout * 1000);

          revealTimers.set(elementId, timer);
        } else {
          lockIndicator.textContent = '🔒';
          lockIndicator.title = 'Click to reveal secret';
          showTooltip(element, 'Secret hidden');

          // Show notification
          showNotification('Secret Hidden', 'Secret is now masked', 'success');

          // Clear auto-hide timer if manually hidden
          const elementId = element.getAttribute('data-secret-index') || index.toString();
          if (revealTimers.has(elementId)) {
            clearTimeout(revealTimers.get(elementId));
            revealTimers.delete(elementId);
          }
        }
      });

      // Copy button
      const copyButton = document.createElement('span');
      copyButton.className = 'css-secret-indicator css-copy-indicator';
      copyButton.textContent = '📋';
      copyButton.title = 'Click to copy securely';
      copyButton.style.cssText = `
        background: #4caf50;
        color: white;
        border-radius: 50%;
        width: 20px;
        height: 20px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 12px;
        cursor: pointer;
        transition: all 0.2s ease;
        filter: none;
        isolation: isolate;
      `;

      // Add hover effect
      copyButton.addEventListener('mouseenter', () => {
        copyButton.style.transform = 'scale(1.1)';
        copyButton.style.boxShadow = '0 2px 8px rgba(76, 175, 80, 0.4)';
      });

      copyButton.addEventListener('mouseleave', () => {
        copyButton.style.transform = 'scale(1)';
        copyButton.style.boxShadow = 'none';
      });

      // Add copy functionality
      copyButton.addEventListener('click', async (e) => {
        e.preventDefault();
        e.stopPropagation();

        const secret = detectedSecrets[index];
        if (!secret || !isExtensionContextValid()) return;

        try {
          await navigator.clipboard.writeText(secret.value);

          // Visual feedback
          copyButton.textContent = '✓';
          copyButton.style.background = '#2196F3';
          showTooltip(element, `Copied! Will clear in ${settings.clipboardTimeout}s`);

          // Show notification
          showNotification(
            'Secret Copied Securely',
            `Clipboard will auto-clear in ${settings.clipboardTimeout} seconds`,
            'success'
          );

          // Start clipboard timer
          if (isExtensionContextValid()) {
            chrome.runtime.sendMessage({
              type: 'START_CLIPBOARD_TIMER',
              secret: secret.value,
              timeout: settings.clipboardTimeout
            }).catch((error) => {
              if (error.message && error.message.includes('Extension context invalidated')) {
                isContextInvalidated = true;
              }
            });

            // Update statistics for copied secret
            chrome.runtime.sendMessage({
              type: 'UPDATE_STATISTICS',
              statsType: 'copied',
              secretType: secret.name
            }).catch(() => {
              // Silently fail if extension context is invalidated
            });
          }

          // Reset icon after 2 seconds
          setTimeout(() => {
            copyButton.textContent = '📋';
            copyButton.style.background = '#4caf50';
          }, 2000);

        } catch (error) {
          console.error('[Copy-Safe Secrets] Error copying secret:', error);
          showTooltip(element, 'Copy failed!');
          showNotification('Copy Failed', 'Could not copy to clipboard', 'error');
        }
      });

      indicatorsContainer.appendChild(lockIndicator);
      indicatorsContainer.appendChild(copyButton);

      // Append to body (outside the blurred element hierarchy)
      document.body.appendChild(indicatorsContainer);

      // Update position on scroll/resize
      const scrollableParentsRef = []; // Will be populated later
      const updatePosition = () => {
        // Check if element still exists in DOM
        if (!document.body.contains(element)) {
          // Element was removed, clean up indicators
          indicatorsContainer.remove();
          window.removeEventListener('scroll', updatePosition);
          window.removeEventListener('resize', updatePosition);
          // Clean up scroll listeners on parents
          scrollableParentsRef.forEach(p => {
            p.removeEventListener('scroll', updatePosition);
          });
          return;
        }

        const rect = element.getBoundingClientRect();

        // Hide if element is not visible (zero size or scrolled out)
        if (rect.width === 0 && rect.height === 0) {
          indicatorsContainer.style.display = 'none';
          return;
        }

        // Check if element is visible within all scrollable parent containers
        let isVisibleInContainers = true;
        for (const parent of scrollableParentsRef) {
          const parentRect = parent.getBoundingClientRect();

          // Check if element is clipped by scrollable parent
          if (rect.bottom < parentRect.top ||
              rect.top > parentRect.bottom ||
              rect.right < parentRect.left ||
              rect.left > parentRect.right) {
            isVisibleInContainers = false;
            break;
          }
        }

        // Hide if element is outside any scrollable container
        if (!isVisibleInContainers) {
          indicatorsContainer.style.display = 'none';
        } else {
          indicatorsContainer.style.display = 'flex';
          indicatorsContainer.style.top = `${rect.top - 10}px`;
          indicatorsContainer.style.left = `${rect.right - 10}px`;
        }
      };

      // Listen to scroll events on window and all scrollable parent containers
      window.addEventListener('scroll', updatePosition, { passive: true });
      window.addEventListener('resize', updatePosition, { passive: true });

      // Find all scrollable parents and add scroll listeners
      let parent = element.parentElement;
      while (parent && parent !== document.body) {
        const style = window.getComputedStyle(parent);
        const overflowY = style.overflowY;
        const overflowX = style.overflowX;

        if (overflowY === 'auto' || overflowY === 'scroll' || overflowX === 'auto' || overflowX === 'scroll') {
          scrollableParentsRef.push(parent);
          parent.addEventListener('scroll', updatePosition, { passive: true });
        }
        parent = parent.parentElement;
      }

      // Store reference to indicators for cleanup
      element.setAttribute('data-has-indicators', 'true');
      element._indicatorsContainer = indicatorsContainer;
      element._scrollableParents = scrollableParentsRef;

      // Observe element removal
      const observer = new MutationObserver(() => {
        if (!document.body.contains(element)) {
          indicatorsContainer.remove();
          window.removeEventListener('scroll', updatePosition);
          window.removeEventListener('resize', updatePosition);
          // Clean up scroll listeners on parents
          scrollableParentsRef.forEach(p => {
            p.removeEventListener('scroll', updatePosition);
          });
          observer.disconnect();
        }
      });

      observer.observe(element.parentElement || document.body, {
        childList: true,
        subtree: true
      });
    }
  });
}

/**
 * Show temporary tooltip
 */
function showTooltip(element, message) {
  const tooltip = document.createElement('div');
  tooltip.className = 'css-secret-tooltip';
  tooltip.textContent = message;
  tooltip.style.cssText = `
    position: absolute;
    background: rgba(0, 0, 0, 0.8);
    color: white;
    padding: 8px 12px;
    border-radius: 4px;
    font-size: 12px;
    z-index: 9999999;
    pointer-events: none;
    white-space: nowrap;
    top: -40px;
    left: 50%;
    transform: translateX(-50%);
  `;

  element.style.position = 'relative';
  element.appendChild(tooltip);

  setTimeout(() => {
    tooltip.remove();
  }, 2000);
}

// Functions removed - no UI needed, paste protection only

function clearDetectedSecrets() {
  detectedSecrets = [];

  // Remove masking styles
  const styleEl = document.getElementById('css-secrets-mask-styles');
  if (styleEl) {
    styleEl.remove();
  }

  // Remove all indicators from body
  document.querySelectorAll('.css-secret-indicators').forEach(indicator => {
    indicator.remove();
  });

  // Remove data attributes
  document.querySelectorAll('[data-secret-masked]').forEach(el => {
    el.removeAttribute('data-secret-masked');
    el.removeAttribute('data-secret-index');
    el.removeAttribute('data-has-indicators');
    el.classList.remove('css-revealed');
  });
}

function setupPasteProtection() {
  document.addEventListener('paste', handlePaste, true);
}

async function handlePaste(event) {
  if (!settings.enablePasteProtection) return;

  try {
    const clipboardText = event.clipboardData.getData('text');
    if (!clipboardText) return;

    const result = checkClipboardForSecrets(clipboardText);

    if (result.hasSecrets) {
      event.preventDefault();
      event.stopPropagation();

      showPasteWarning(clipboardText, event.target, result.secrets);
    }
  } catch (error) {
    console.error('[Copy-Safe Secrets] Error in paste protection:', error);
  }
}

function showPasteWarning(text, targetElement, secrets) {
  const secretsList = secrets.map(s => `<li>${s.name} (${s.severity})</li>`).join('');

  const modal = createModal({
    title: '⚠️ Secret Detected in Clipboard',
    content: `
      <div class="css-paste-warning">
        <p>You are about to paste content that contains sensitive information:</p>
        <ul class="css-secrets-list">
          ${secretsList}
        </ul>
        <p><strong>Are you sure you want to continue?</strong></p>
        <p class="css-warning-text">
          Pasting secrets into chat applications, email, or public text editors can lead to security breaches.
        </p>
      </div>
    `,
    buttons: [
      {
        text: 'Cancel',
        class: 'css-btn-secondary',
        onClick: () => modal.remove()
      },
      {
        text: 'Paste Anyway',
        class: 'css-btn-danger',
        onClick: () => {
          // Use execCommand for better compatibility
          document.execCommand('insertText', false, text);
          modal.remove();
        }
      }
    ]
  });

  document.body.appendChild(modal);
}

function createModal({ title, content, buttons = [] }) {
  const overlay = document.createElement('div');
  overlay.className = 'css-modal-overlay';

  const modal = document.createElement('div');
  modal.className = 'css-modal';

  const header = document.createElement('div');
  header.className = 'css-modal-header';
  header.innerHTML = `<h3>${title}</h3>`;

  const body = document.createElement('div');
  body.className = 'css-modal-body';
  body.innerHTML = content;

  const footer = document.createElement('div');
  footer.className = 'css-modal-footer';

  buttons.forEach(btn => {
    const button = document.createElement('button');
    button.className = `css-modal-btn ${btn.class || ''}`;
    button.textContent = btn.text;
    button.onclick = btn.onClick;
    footer.appendChild(button);
  });

  modal.appendChild(header);
  modal.appendChild(body);
  modal.appendChild(footer);
  overlay.appendChild(modal);

  return overlay;
}

function showNotification(title, message, type = 'success') {
  const notification = document.createElement('div');
  notification.className = `css-notification css-notification-${type}`;
  notification.innerHTML = `
    <div class="css-notification-title">${title}</div>
    <div class="css-notification-message">${message}</div>
  `;

  document.body.appendChild(notification);

  setTimeout(() => {
    notification.classList.add('css-notification-show');
  }, 10);

  setTimeout(() => {
    notification.classList.remove('css-notification-show');
    setTimeout(() => notification.remove(), 300);
  }, 3000);
}

function setupMutationObserver() {
  let debounceTimer;

  const observer = new MutationObserver((mutations) => {
    if (!isEnabled || !settings.enableAutoScan || !isExtensionContextValid()) {
      if (isContextInvalidated) {
        observer.disconnect();
      }
      return;
    }

    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      if (isExtensionContextValid()) {
        scanPage();
      } else {
        observer.disconnect();
      }
    }, SCAN_DEBOUNCE_MS);
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true,
    characterData: true
  });
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
