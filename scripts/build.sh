#!/bin/bash

# Copy files for Copy-Safe Secrets Chrome Extension

echo "📋 Copying extension files..."

# Copy bundled content script and CSS
cp src/content/content-bundle.js dist/content.js
cp src/content/content.css dist/content.css

# Note: background.js is built by Vite, no need to copy

# Copy secret detector utility
mkdir -p dist/utils
cp src/utils/secretDetector.js dist/utils/secretDetector.js

# Copy config files
mkdir -p dist/config
cp config/default-patterns.json dist/config/default-patterns.json

# Copy manifest
cp public/manifest.json dist/manifest.json

# Copy icons
cp public/icon-*.svg dist/ 2>/dev/null || echo "⚠️  SVG icons not found"

echo ""
echo "✅ Extension files copied successfully!"
echo "📁 Output directory: dist/"
echo ""
echo "📌 To load the extension:"
echo "   1. Open Chrome and navigate to chrome://extensions/"
echo "   2. Enable 'Developer mode'"
echo "   3. Click 'Load unpacked'"
echo "   4. Select the 'dist' folder"
echo ""
