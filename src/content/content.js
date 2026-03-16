/**
 * Content Script - Copy-Safe Secrets
 * Handles DOM scanning, secret highlighting, secure copy, and paste protection
 */

import { detectSecretsInDOM, maskSecret, getSecretDescription, checkClipboardForSecrets } from '../utils/secretDetector.js';

// Extension state
let isEnabled = true;
let scanInterval = null;
let detectedSecrets = new Map();
let settings = {
  clipboardTimeout: 30,
  enablePasteProtection: true,
  enableSecretMasking: true,
  enableAutoScan: true
};

// Constants
const SCAN_DEBOUNCE_MS = 1000;
const SECRET_HIGHLIGHT_CLASS = 'css-secret-highlight';
const SECRET_MASKED_CLASS = 'css-secret-masked';
const COPY_BUTTON_CLASS = 'css-copy-button';

/**
 * Initialize content script
 */
function init() {
  console.log('[Copy-Safe Secrets] Content script initialized');

  // Load settings
  loadSettings().then(() => {
    if (settings.enableAutoScan) {
      startScanning();
    }

    if (settings.enablePasteProtection) {
      setupPasteProtection();
    }
  });

  // Listen for messages from background/popup
  chrome.runtime.onMessage.addListener(handleMessage);

  // Observe DOM changes
  setupMutationObserver();
}

/**
 * Load settings from storage
 */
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

/**
 * Handle messages from background script or popup
 */
function handleMessage(message, sender, sendResponse) {
  switch (message.type) {
    case 'SCAN_PAGE':
      scanPage();
      sendResponse({ success: true });
      break;

    case 'TOGGLE_EXTENSION':
      isEnabled = message.enabled;
      if (!isEnabled) {
        removeAllHighlights();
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
        secretsDetected: detectedSecrets.size,
        isEnabled
      });
      break;
  }

  return true; // Keep channel open for async response
}

/**
 * Start scanning for secrets
 */
function startScanning() {
  if (scanInterval) return;

  // Initial scan
  scanPage();

  // Periodic scan
  scanInterval = setInterval(() => {
    scanPage();
  }, 5000);
}

/**
 * Stop scanning
 */
function stopScanning() {
  if (scanInterval) {
    clearInterval(scanInterval);
    scanInterval = null;
  }
}

/**
 * Scan page for secrets
 */
function scanPage() {
  if (!isEnabled) return;

  const secrets = detectSecretsInDOM();

  secrets.forEach(secret => {
    const key = `${secret.value}_${secret.startIndex}`;

    if (!detectedSecrets.has(key)) {
      detectedSecrets.set(key, secret);
      highlightSecret(secret);
    }
  });

  // Notify background about detected secrets
  if (secrets.length > 0) {
    chrome.runtime.sendMessage({
      type: 'SECRETS_DETECTED',
      count: detectedSecrets.size,
      url: window.location.href
    });
  }
}

/**
 * Highlight a secret in the DOM
 */
function highlightSecret(secret) {
  const { textNode, value, name, severity, element } = secret;

  if (!textNode || !textNode.parentElement) return;

  try {
    const text = textNode.textContent;
    const startIndex = text.indexOf(value);

    if (startIndex === -1) return;

    // Create wrapper elements
    const wrapper = document.createElement('span');
    wrapper.className = SECRET_HIGHLIGHT_CLASS;
    wrapper.dataset.secretName = name;
    wrapper.dataset.secretSeverity = severity;
    wrapper.dataset.secretValue = value;

    // Create secret display (masked or revealed)
    const secretDisplay = document.createElement('span');
    secretDisplay.className = SECRET_MASKED_CLASS;

    if (settings.enableSecretMasking) {
      secretDisplay.textContent = maskSecret(value);
      secretDisplay.dataset.masked = 'true';
    } else {
      secretDisplay.textContent = value;
      secretDisplay.dataset.masked = 'false';
    }

    wrapper.appendChild(secretDisplay);

    // Create action buttons container
    const actions = createActionButtons(secret);
    wrapper.appendChild(actions);

    // Split text node and insert wrapper
    const beforeText = text.substring(0, startIndex);
    const afterText = text.substring(startIndex + value.length);

    const beforeNode = document.createTextNode(beforeText);
    const afterNode = document.createTextNode(afterText);

    const parent = textNode.parentElement;
    parent.insertBefore(beforeNode, textNode);
    parent.insertBefore(wrapper, textNode);
    parent.insertBefore(afterNode, textNode);
    parent.removeChild(textNode);

  } catch (error) {
    console.error('[Copy-Safe Secrets] Error highlighting secret:', error);
  }
}

/**
 * Create action buttons for a secret
 */
function createActionButtons(secret) {
  const container = document.createElement('span');
  container.className = 'css-secret-actions';

  // Reveal/Hide button
  if (settings.enableSecretMasking) {
    const revealBtn = document.createElement('button');
    revealBtn.className = `${COPY_BUTTON_CLASS} css-reveal-btn`;
    revealBtn.textContent = '👁️';
    revealBtn.title = 'Reveal secret';
    revealBtn.onclick = (e) => {
      e.preventDefault();
      e.stopPropagation();
      toggleSecretVisibility(revealBtn.closest(`.${SECRET_HIGHLIGHT_CLASS}`));
    };
    container.appendChild(revealBtn);
  }

  // Secure copy button
  const copyBtn = document.createElement('button');
  copyBtn.className = `${COPY_BUTTON_CLASS} css-secure-copy-btn`;
  copyBtn.textContent = '🔒 Copy Securely';
  copyBtn.title = 'Copy with auto-clear';
  copyBtn.onclick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    handleSecureCopy(secret);
  };
  container.appendChild(copyBtn);

  // Info button
  const infoBtn = document.createElement('button');
  infoBtn.className = `${COPY_BUTTON_CLASS} css-info-btn`;
  infoBtn.textContent = 'ℹ️';
  infoBtn.title = getSecretDescription(secret.name);
  infoBtn.onclick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    showSecretInfo(secret);
  };
  container.appendChild(infoBtn);

  return container;
}

/**
 * Toggle secret visibility (reveal/mask)
 */
function toggleSecretVisibility(wrapper) {
  const display = wrapper.querySelector(`.${SECRET_MASKED_CLASS}`);
  const value = wrapper.dataset.secretValue;

  if (display.dataset.masked === 'true') {
    display.textContent = value;
    display.dataset.masked = 'false';
    const revealBtn = wrapper.querySelector('.css-reveal-btn');
    if (revealBtn) {
      revealBtn.textContent = '🙈';
      revealBtn.title = 'Hide secret';
    }
  } else {
    display.textContent = maskSecret(value);
    display.dataset.masked = 'true';
    const revealBtn = wrapper.querySelector('.css-reveal-btn');
    if (revealBtn) {
      revealBtn.textContent = '👁️';
      revealBtn.title = 'Reveal secret';
    }
  }
}

/**
 * Handle secure copy with auto-clear
 */
async function handleSecureCopy(secret) {
  try {
    // Copy to clipboard
    await navigator.clipboard.writeText(secret.value);

    // Show notification
    showNotification('Secret copied securely', `Clipboard will be cleared in ${settings.clipboardTimeout} seconds`);

    // Send message to background to start timer
    chrome.runtime.sendMessage({
      type: 'START_CLIPBOARD_TIMER',
      secret: secret.value,
      timeout: settings.clipboardTimeout
    });

    // Visual feedback
    const wrapper = document.querySelector(`[data-secret-value="${secret.value}"]`);
    if (wrapper) {
      wrapper.classList.add('css-copied');
      setTimeout(() => {
        wrapper.classList.remove('css-copied');
      }, 2000);
    }

  } catch (error) {
    console.error('[Copy-Safe Secrets] Error copying secret:', error);
    showNotification('Copy failed', 'Could not copy to clipboard', 'error');
  }
}

/**
 * Show secret information modal
 */
function showSecretInfo(secret) {
  const modal = createModal({
    title: secret.name,
    content: `
      <div class="css-secret-info">
        <p><strong>Type:</strong> ${secret.name}</p>
        <p><strong>Category:</strong> ${secret.category}</p>
        <p><strong>Severity:</strong> <span class="css-severity-${secret.severity}">${secret.severity.toUpperCase()}</span></p>
        <p><strong>Description:</strong></p>
        <p>${getSecretDescription(secret.name)}</p>
        <div class="css-warning">
          ⚠️ Never share this secret publicly or paste it into untrusted applications.
        </div>
      </div>
    `,
    buttons: [
      {
        text: 'Close',
        class: 'css-btn-primary',
        onClick: () => modal.remove()
      }
    ]
  });

  document.body.appendChild(modal);
}

/**
 * Setup paste protection
 */
function setupPasteProtection() {
  document.addEventListener('paste', handlePaste, true);
}

/**
 * Handle paste events and check for secrets
 */
async function handlePaste(event) {
  if (!settings.enablePasteProtection) return;

  try {
    const clipboardText = event.clipboardData.getData('text');

    if (!clipboardText) return;

    const result = checkClipboardForSecrets(clipboardText);

    if (result.hasSecrets) {
      event.preventDefault();
      event.stopPropagation();

      // Show warning modal
      showPasteWarning(clipboardText, event.target, result.secrets);
    }
  } catch (error) {
    console.error('[Copy-Safe Secrets] Error in paste protection:', error);
  }
}

/**
 * Show paste warning modal
 */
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
          // Allow paste
          if (targetElement && targetElement.isContentEditable) {
            targetElement.textContent += text;
          } else if (targetElement && targetElement.tagName === 'INPUT' || targetElement.tagName === 'TEXTAREA') {
            const start = targetElement.selectionStart;
            const end = targetElement.selectionEnd;
            const value = targetElement.value;
            targetElement.value = value.substring(0, start) + text + value.substring(end);
          }
          modal.remove();
        }
      }
    ]
  });

  document.body.appendChild(modal);
}

/**
 * Create a modal dialog
 */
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

/**
 * Show notification
 */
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

/**
 * Remove all highlights
 */
function removeAllHighlights() {
  document.querySelectorAll(`.${SECRET_HIGHLIGHT_CLASS}`).forEach(el => {
    const text = el.dataset.secretValue;
    const textNode = document.createTextNode(text);
    el.parentNode.replaceChild(textNode, el);
  });

  detectedSecrets.clear();
}

/**
 * Setup mutation observer for dynamic content
 */
function setupMutationObserver() {
  let debounceTimer;

  const observer = new MutationObserver((mutations) => {
    if (!isEnabled || !settings.enableAutoScan) return;

    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      scanPage();
    }, SCAN_DEBOUNCE_MS);
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true,
    characterData: false
  });
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
