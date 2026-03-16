/**
 * AUTO-GENERATED FILE - DO NOT EDIT MANUALLY
 * Generated from config/default-patterns.json
 * Total patterns: 41
 */

export const SECRET_PATTERNS = [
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

export const PATTERN_COUNT = 41;
