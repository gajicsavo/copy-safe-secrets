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

## Privacy

This extension:
- ✅ Works completely offline (no data sent to external servers)
- ✅ Only scans visible page content
- ✅ Stores settings and statistics locally in your browser
- ✅ Open-source and transparent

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
