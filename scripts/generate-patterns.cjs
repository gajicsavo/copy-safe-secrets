#!/usr/bin/env node
/**
 * Generate patterns.js from default-patterns.json
 */

const fs = require('fs');
const path = require('path');

const configPath = path.join(__dirname, '../config/default-patterns.json');
const outputPath = path.join(__dirname, '../src/content/generated-patterns.js');

const patterns = JSON.parse(fs.readFileSync(configPath, 'utf8'));

const enabledPatterns = patterns.filter(p => p.enabled !== false);

// Generate JavaScript code
const code = `/**
 * AUTO-GENERATED FILE - DO NOT EDIT MANUALLY
 * Generated from config/default-patterns.json
 * Total patterns: ${enabledPatterns.length}
 */

export const SECRET_PATTERNS = [
${enabledPatterns.map(p => {
  const flags = p.regexFlags || 'g';
  return `  {
    name: ${JSON.stringify(p.name)},
    website: ${JSON.stringify(p.website || '')},
    pattern: new RegExp(${JSON.stringify(p.pattern)}, ${JSON.stringify(flags)}),
    category: ${JSON.stringify(p.category)},
    severity: ${JSON.stringify(p.severity)},
    contextRequired: ${p.contextRequired || false}
  }`;
}).join(',\n')}
];

export const PATTERN_COUNT = ${enabledPatterns.length};
`;

fs.writeFileSync(outputPath, code);

console.log(`✅ Generated ${enabledPatterns.length} patterns to ${outputPath}`);
