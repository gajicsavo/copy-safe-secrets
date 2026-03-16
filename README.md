# 🔐 Copy-Safe Secrets

A developer security tool that prevents accidental leakage of sensitive data like API keys, tokens, and credentials in your browser.

## What It Does

Copy-Safe Secrets automatically detects and masks sensitive information on web pages, helping developers avoid accidentally exposing:

- API Keys (Stripe, AWS, OpenAI, Anthropic, etc.)
- Authentication Tokens (GitHub, JWT, OAuth)
- Cryptocurrency Addresses (BTC, ETH, DOGE, etc.)
- Database Connection Strings
- Private Keys
- And 40+ other secret patterns

### Key Features

- **Auto-Detection**: Scans pages in real-time for 40+ types of secrets
- **Visual Masking**: Blurs detected secrets to prevent accidental exposure
- **Secure Copy**: Auto-clears clipboard after a timeout when copying secrets
- **Paste Protection**: Warns you before pasting secrets into untrusted applications
- **Statistics Tracking**: Monitor detected and copied secrets by type
- **Custom Patterns**: Add your own secret patterns to detect
- **Per-Site Control**: Enable/disable protection for specific websites
- **Dark Mode**: Easy on the eyes during late-night coding sessions

## Installation

### Chrome

1. Download or clone this repository
2. Run the build:
   ```bash
   npm install
   npm run build
   ```
3. Open Chrome and navigate to `chrome://extensions/`
4. Enable **Developer mode** (top right)
5. Click **Load unpacked**
6. Select the `dist` folder

### Firefox

1. Download or clone this repository
2. Run the Firefox build:
   ```bash
   npm install
   npm run build:firefox
   ```
3. Open Firefox and navigate to `about:debugging#/runtime/this-firefox`
4. Click **Load Temporary Add-on**
5. Select the `manifest.json` file from the `dist-firefox` folder

**Note**: Firefox temporary add-ons are removed when Firefox restarts. For permanent installation, you'll need to submit to Firefox Add-ons.

## How to Use

1. **Automatic Detection**: The extension automatically scans pages and highlights detected secrets
2. **Badge Counter**: Shows the number of secrets found on the current page
3. **Popup Dashboard**: Click the extension icon to view:
   - Statistics of detected/copied secrets
   - Per-site enable/disable controls
   - Settings and custom pattern management
4. **Right-Click Menu**: Right-click selected text to:
   - Check if it's a secret
   - Copy securely with auto-clear
   - Scan the current page

## Keyboard Shortcuts

- **Ctrl+Shift+E** (or **Cmd+Shift+E** on Mac): Open extension popup

## Development

Built with:
- React 19
- Vite 5
- Chrome Extension Manifest V3 (Chrome)
- Firefox Extension Manifest V2 (Firefox)

### Build Commands

```bash
# Install dependencies
npm install

# Build for Chrome
npm run build

# Build for Firefox
npm run build:firefox

# Development mode
npm run dev
```

## Privacy Policy

**Last Updated: March 16, 2025**

Copy-Safe Secrets is committed to protecting your privacy. This privacy policy explains our data practices.

### Data Collection
This extension does **NOT** collect, transmit, or share any personal data. Specifically:

- ✅ **No Data Transmission**: All processing happens locally in your browser. No data is sent to external servers.
- ✅ **No Analytics**: We don't track your usage, pages visited, or secrets detected.
- ✅ **No Third-Party Services**: The extension doesn't communicate with any external services.
- ✅ **No Account Required**: No registration, login, or personal information needed.

### Local Storage
The extension stores the following data **locally** in your browser using Chrome's storage API:

- **Settings**: Your preferences (clipboard timeout, masking enabled, etc.)
- **Statistics**: Count of secrets detected/copied (stored locally only)
- **Custom Patterns**: Secret patterns you create
- **Disabled Sites**: List of websites where you've disabled the extension

This data:
- Remains on your device only
- Is never transmitted anywhere
- Can be cleared by uninstalling the extension or clearing browser data

### Permissions Explained
The extension requires these permissions:

- **`storage`**: Store your settings and statistics locally
- **`clipboardWrite`**: Enable secure copy feature with auto-clear
- **`clipboardRead`**: Detect secrets in clipboard for paste protection
- **`activeTab`**: Scan the current page for secrets
- **`notifications`**: Show alerts when copying/revealing secrets (currently disabled)
- **`alarms`**: Periodic cleanup of old detection logs
- **`contextMenus`**: Right-click menu options
- **`<all_urls>`**: Scan any webpage for secrets (only when you're actively viewing it)

### Security
- All secret detection happens locally in your browser
- No secrets are ever logged, transmitted, or stored in any identifiable form
- Statistics only store counts, never actual secret values
- Source code is open-source and auditable

### Changes to Privacy Policy
We may update this privacy policy. Changes will be reflected in the README with an updated date.

### Contact
For privacy concerns or questions, please open an issue on our GitHub repository.

## License

MIT License - Free and open-source

**Built with 🔐 by developers, for developers**

No rights reserved. Use, modify, and distribute freely.

## Contributing

Contributions welcome! Feel free to:
- Report bugs
- Suggest features
- Submit pull requests
- Add new secret patterns

---

**Stay safe, code secure!** 🛡️
