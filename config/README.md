# Default Patterns Configuration

This directory contains the default secret detection patterns for the Copy-Safe Secrets extension.

## Files

- **`default-patterns.json`** - Main configuration file with all detection patterns

## Pattern Schema

Each pattern in `default-patterns.json` follows this structure:

```json
{
  "name": "Pattern Name",
  "website": "https://official-website.com",
  "pattern": "\\b(regex_pattern)\\b",
  "regexFlags": "g",
  "category": "category_name",
  "severity": "critical|high|medium|low",
  "enabled": true
}
```

### Fields

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `name` | string | ✅ | Human-readable pattern name |
| `website` | string | ❌ | Official website URL (for reference) |
| `pattern` | string | ✅ | Regex pattern (escape backslashes: `\\b` not `\b`) |
| `regexFlags` | string | ❌ | Regex flags (default: "g") |
| `category` | string | ✅ | Pattern category (see categories below) |
| `severity` | string | ✅ | Risk level (critical, high, medium, low) |
| `enabled` | boolean | ❌ | Whether pattern is active (default: true) |

### Categories

- `payment` - Payment processor credentials (Stripe, PayPal, etc.)
- `cloud` - Cloud provider keys (AWS, Google Cloud, Azure)
- `vcs` - Version control tokens (GitHub, GitLab, Bitbucket)
- `auth` - Authentication tokens (JWT, Bearer, OAuth)
- `ai` - AI service API keys (OpenAI, Anthropic, etc.)
- `chat` - Chat platform tokens (Slack, Discord, etc.)
- `email` - Email service credentials (SendGrid, Mailgun, etc.)
- `communication` - Communication APIs (Twilio, etc.)
- `database` - Database connection strings
- `package` - Package manager tokens (NPM, PyPI, etc.)
- `crypto` - Cryptocurrency wallet addresses
- `generic` - Generic API keys and secrets

### Severity Levels

- `critical` - Immediate high-value risk (full account access)
- `high` - Significant risk (limited but serious exposure)
- `medium` - Moderate risk (contextual exposure)
- `low` - Low risk (informational or minimal exposure)

## Adding New Patterns

1. Edit `config/default-patterns.json`
2. Add your pattern following the schema above
3. Run `npm run build` to regenerate patterns
4. Test the extension

## Pattern Count

**Current total: 672 patterns**
- 22 API/Token patterns
- 650 Cryptocurrency address patterns

## Build Process

The build system automatically:
1. Generates `src/content/generated-patterns.js` from this config
2. Inlines patterns into `src/content/content-bundle.js`
3. Copies config to `dist/config/` for reference

## Notes

- Patterns use JavaScript RegExp syntax
- Backslashes must be escaped in JSON (`\\b` not `\b`)
- The `website` field is optional but helpful for documentation
- Patterns are compiled to RegExp objects at build time
