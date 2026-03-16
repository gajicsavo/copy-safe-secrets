/**
 * Secret Detection Module
 * Provides pattern-based detection of sensitive data like API keys, tokens, and credentials
 */

// Secret pattern definitions with metadata
export const SECRET_PATTERNS = [
  {
    name: 'Stripe API Key',
    pattern: /\b(sk_live_[0-9a-zA-Z]{24,})\b/g,
    category: 'payment',
    severity: 'critical'
  },
  {
    name: 'Stripe Restricted Key',
    pattern: /\b(rk_live_[0-9a-zA-Z]{24,})\b/g,
    category: 'payment',
    severity: 'critical'
  },
  {
    name: 'Stripe Test Key',
    pattern: /\b(sk_test_[0-9a-zA-Z]{24,})\b/g,
    category: 'payment',
    severity: 'high'
  },
  {
    name: 'AWS Access Key',
    pattern: /\b(AKIA[0-9A-Z]{16})\b/g,
    category: 'cloud',
    severity: 'critical'
  },
  {
    name: 'AWS Secret Key',
    pattern: /\b([A-Za-z0-9/+=]{40})\b/g,
    category: 'cloud',
    severity: 'critical',
    contextRequired: true // Needs additional validation
  },
  {
    name: 'GitHub Token',
    pattern: /\b(ghp_[0-9A-Za-z]{36,})\b/g,
    category: 'vcs',
    severity: 'critical'
  },
  {
    name: 'GitHub OAuth Token',
    pattern: /\b(gho_[0-9A-Za-z]{36,})\b/g,
    category: 'vcs',
    severity: 'critical'
  },
  {
    name: 'GitHub App Token',
    pattern: /\b(ghu_[0-9A-Za-z]{36,})\b/g,
    category: 'vcs',
    severity: 'critical'
  },
  {
    name: 'GitHub Refresh Token',
    pattern: /\b(ghr_[0-9A-Za-z]{36,})\b/g,
    category: 'vcs',
    severity: 'critical'
  },
  {
    name: 'JWT Token',
    pattern: /\b(eyJ[A-Za-z0-9-_]+\.eyJ[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+)\b/g,
    category: 'auth',
    severity: 'high'
  },
  {
    name: 'Google API Key',
    pattern: /\b(AIza[0-9A-Za-z-_]{35})\b/g,
    category: 'cloud',
    severity: 'critical'
  },
  {
    name: 'Google OAuth',
    pattern: /\b([0-9]+-[0-9A-Za-z_]{32}\.apps\.googleusercontent\.com)\b/g,
    category: 'auth',
    severity: 'high'
  },
  {
    name: 'Slack Token',
    pattern: /\b(xox[baprs]-[0-9A-Za-z-]{10,})\b/g,
    category: 'chat',
    severity: 'critical'
  },
  {
    name: 'Slack Webhook',
    pattern: /https:\/\/hooks\.slack\.com\/services\/T[A-Z0-9]{8,}\/B[A-Z0-9]{8,}\/[A-Za-z0-9]{24,}/g,
    category: 'chat',
    severity: 'critical'
  },
  {
    name: 'OpenAI API Key',
    pattern: /\b(sk-[A-Za-z0-9]{48,})\b/g,
    category: 'ai',
    severity: 'critical'
  },
  {
    name: 'Anthropic API Key',
    pattern: /\b(sk-ant-[A-Za-z0-9-_]{95,})\b/g,
    category: 'ai',
    severity: 'critical'
  },
  {
    name: 'SendGrid API Key',
    pattern: /\b(SG\.[A-Za-z0-9_-]{22}\.[A-Za-z0-9_-]{43})\b/g,
    category: 'email',
    severity: 'critical'
  },
  {
    name: 'Twilio API Key',
    pattern: /\b(SK[a-z0-9]{32})\b/g,
    category: 'communication',
    severity: 'critical'
  },
  {
    name: 'NPM Token',
    pattern: /\b(npm_[A-Za-z0-9]{36})\b/g,
    category: 'package',
    severity: 'critical'
  },
  {
    name: 'Generic API Key',
    pattern: /\b(api[_-]?key[_-]?[=:]\s*['\"]?[A-Za-z0-9_-]{20,}['\"]?)\b/gi,
    category: 'generic',
    severity: 'medium'
  },
  {
    name: 'Bearer Token',
    pattern: /\b(Bearer\s+[A-Za-z0-9_-]{20,})\b/g,
    category: 'auth',
    severity: 'high'
  },
  {
    name: 'Private Key Header',
    pattern: /-----BEGIN\s+(RSA\s+)?PRIVATE\s+KEY-----/g,
    category: 'crypto',
    severity: 'critical'
  },
  {
    name: 'Database Connection String',
    pattern: /(mongodb|postgresql|mysql):\/\/[^\s<>"]+/gi,
    category: 'database',
    severity: 'critical'
  }
];

/**
 * Calculate entropy of a string (used for high-entropy detection)
 */
export function calculateEntropy(str) {
  if (!str || str.length === 0) return 0;

  const frequencies = {};
  for (let char of str) {
    frequencies[char] = (frequencies[char] || 0) + 1;
  }

  let entropy = 0;
  const len = str.length;

  for (let char in frequencies) {
    const p = frequencies[char] / len;
    entropy -= p * Math.log2(p);
  }

  return entropy;
}

/**
 * Check if a string is a high-entropy secret candidate
 */
export function isHighEntropyString(str, minLength = 20, minEntropy = 4.5) {
  if (str.length < minLength) return false;

  const entropy = calculateEntropy(str);

  // Additional heuristics
  const hasNumbers = /\d/.test(str);
  const hasLetters = /[a-zA-Z]/.test(str);
  const hasSpecialChars = /[^a-zA-Z0-9]/.test(str);

  return entropy >= minEntropy && hasNumbers && hasLetters;
}

/**
 * Detect secrets in text using all patterns
 * Returns array of detected secrets with metadata
 */
export function detectSecrets(text) {
  if (!text || typeof text !== 'string') return [];

  const detected = [];
  const seenSecrets = new Set(); // Avoid duplicates

  // Check each pattern
  for (const patternDef of SECRET_PATTERNS) {
    const regex = new RegExp(patternDef.pattern);
    let match;

    while ((match = regex.exec(text)) !== null) {
      const secret = match[1] || match[0];

      // Skip if already detected
      if (seenSecrets.has(secret)) continue;

      // Skip if contextRequired and not validated
      if (patternDef.contextRequired) {
        // Additional validation can be added here
        continue;
      }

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

  return detected;
}

/**
 * Detect secrets in DOM text nodes
 * Returns array of secrets with their DOM locations
 */
export function detectSecretsInDOM(rootElement = document.body) {
  const secrets = [];
  const walker = document.createTreeWalker(
    rootElement,
    NodeFilter.SHOW_TEXT,
    {
      acceptNode: (node) => {
        // Skip script and style nodes
        const parent = node.parentElement;
        if (!parent) return NodeFilter.FILTER_REJECT;

        const tagName = parent.tagName.toLowerCase();
        if (['script', 'style', 'noscript'].includes(tagName)) {
          return NodeFilter.FILTER_REJECT;
        }

        // Skip if text is too short
        if (!node.textContent || node.textContent.trim().length < 10) {
          return NodeFilter.FILTER_REJECT;
        }

        return NodeFilter.FILTER_ACCEPT;
      }
    }
  );

  let currentNode;
  while ((currentNode = walker.nextNode())) {
    const text = currentNode.textContent;
    const detectedSecrets = detectSecrets(text);

    if (detectedSecrets.length > 0) {
      detectedSecrets.forEach(secret => {
        secrets.push({
          ...secret,
          textNode: currentNode,
          element: currentNode.parentElement
        });
      });
    }
  }

  return secrets;
}

/**
 * Check if clipboard content contains secrets
 */
export function checkClipboardForSecrets(text) {
  const detected = detectSecrets(text);
  return {
    hasSecrets: detected.length > 0,
    secrets: detected
  };
}

/**
 * Mask a secret for display
 */
export function maskSecret(secret, visibleChars = 4) {
  if (!secret || secret.length <= visibleChars) {
    return '*'.repeat(secret.length);
  }

  const visible = secret.substring(0, visibleChars);
  const masked = '*'.repeat(Math.min(secret.length - visibleChars, 20));

  return `${visible}${masked}`;
}

/**
 * Get user-friendly description for secret type
 */
export function getSecretDescription(secretName) {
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

export default {
  SECRET_PATTERNS,
  detectSecrets,
  detectSecretsInDOM,
  checkClipboardForSecrets,
  maskSecret,
  getSecretDescription,
  calculateEntropy,
  isHighEntropyString
};
