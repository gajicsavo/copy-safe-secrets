#!/usr/bin/env node
/**
 * Inline generated patterns into content-bundle.js
 */

const fs = require('fs');
const path = require('path');

const generatedPath = path.join(__dirname, '../src/content/generated-patterns.js');
const bundlePath = path.join(__dirname, '../src/content/content-bundle.js');

// Read generated patterns
let generated = fs.readFileSync(generatedPath, 'utf8');

// Remove export statement and convert to const
generated = generated.replace('export const SECRET_PATTERNS', 'const SECRET_PATTERNS');

// Remove the PATTERN_COUNT export line
generated = generated.replace(/export const PATTERN_COUNT.*\n/, '');

// Read bundle
let bundle = fs.readFileSync(bundlePath, 'utf8');

// Find the SECRET_PATTERNS section and replace it
const startMarker = '// Secret pattern definitions with metadata';
const endMarker = '\n\nfunction detectSecrets(text) {';

const startIndex = bundle.indexOf(startMarker);
const endIndex = bundle.indexOf(endMarker);

if (startIndex === -1 || endIndex === -1) {
  console.error('❌ Could not find pattern markers in content-bundle.js');
  process.exit(1);
}

// Replace the patterns section
const before = bundle.substring(0, startIndex + startMarker.length);
const after = bundle.substring(endIndex);

const newBundle = before + '\n' + generated + '\n' + after;

// Write back
fs.writeFileSync(bundlePath, newBundle);

console.log('✅ Patterns inlined into content-bundle.js');
