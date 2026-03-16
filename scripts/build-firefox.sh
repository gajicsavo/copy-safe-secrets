#!/bin/bash

echo "🦊 Building Firefox extension..."

# Create Firefox dist folder
rm -rf dist-firefox
mkdir -p dist-firefox

# Copy Chrome dist files to Firefox dist (Chrome build happens before this script)
cp -r dist/* dist-firefox/

# Replace manifest with Firefox version
cp public/manifest-firefox.json dist-firefox/manifest.json

echo "✅ Firefox extension built successfully!"
echo "📁 Output directory: dist-firefox/"
echo ""
echo "📌 To load in Firefox:"
echo "   1. Open Firefox and navigate to about:debugging#/runtime/this-firefox"
echo "   2. Click 'Load Temporary Add-on'"
echo "   3. Select the 'manifest.json' file from 'dist-firefox' folder"
