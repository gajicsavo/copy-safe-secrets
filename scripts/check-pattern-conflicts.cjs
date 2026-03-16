#!/usr/bin/env node
/**
 * Pattern Conflict Checker
 * Detects overlapping patterns and suggests reordering
 */

const fs = require('fs');
const path = require('path');

const configPath = path.join(__dirname, '../config/default-patterns.json');
const patterns = JSON.parse(fs.readFileSync(configPath, 'utf8'));

const testCases = [
  // Test cases to check pattern conflicts
  { value: '0x136a216923979e0073be803ef8c153fb10ecc6a0', expected: 'BSC/Ethereum Address', type: 'EVM' },
  { value: 'DCphzp4JH3DGBFDHn9zrbUNFmRsAquyfKR', expected: 'Dogecoin', type: 'DOGE' },
  { value: '1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa', expected: 'Bitcoin', type: 'BTC' },
  { value: 'bc1qar0srrr7xfkvy5l643lydnw9re59gtzzwf5mdq', expected: 'Bitcoin', type: 'BTC' },
  { value: 'sk_live_51234567890abcdefghij', expected: 'Stripe API Key', type: 'API' },
];

console.log('\n🔍 Checking pattern conflicts...\n');

let hasConflicts = false;
const conflicts = [];

// Check each test case
testCases.forEach(test => {
  const matches = [];

  patterns.forEach((pattern, index) => {
    if (pattern.enabled === false) return;

    try {
      const flags = pattern.regexFlags || 'g';
      const regex = new RegExp(pattern.pattern, flags);

      if (regex.test(test.value)) {
        matches.push({ name: pattern.name, index, severity: pattern.severity });
      }
    } catch (e) {
      // Invalid regex, skip
    }
  });

  if (matches.length > 1) {
    hasConflicts = true;
    conflicts.push({
      test,
      matches
    });

    console.log(`❌ CONFLICT for ${test.type}: "${test.value}"`);
    console.log(`   Expected: ${test.expected}`);
    console.log(`   Matches:  ${matches.map((m, i) => `\n     ${i+1}. ${m.name} (position ${m.index})`).join('')}`);
    console.log(`   ⚠️  First match wins: "${matches[0].name}"\n`);
  } else if (matches.length === 1) {
    const matched = matches[0].name;
    if (matched === test.expected || test.expected.includes(matched) || matched.includes(test.expected)) {
      console.log(`✅ ${test.type}: "${matched}" (correct)`);
    } else {
      console.log(`⚠️  ${test.type}: Expected "${test.expected}", got "${matched}"`);
    }
  } else {
    console.log(`❌ ${test.type}: NO MATCH (expected "${test.expected}")`);
  }
});

console.log('\n' + '='.repeat(60) + '\n');

if (hasConflicts) {
  console.log('⚠️  FOUND CONFLICTS! Patterns need reordering.\n');
  console.log('Recommendations:');
  console.log('1. Move specific patterns BEFORE generic ones');
  console.log('2. Fix overly broad patterns (e.g., BEAM)');
  console.log('3. Add missing patterns (e.g., Dogecoin)');
  console.log('4. Consolidate duplicate patterns (e.g., EVM addresses)\n');
} else {
  console.log('✅ No conflicts found!\n');
}

// Find overly generic patterns
console.log('🔎 Scanning for overly generic patterns...\n');

const genericPatterns = patterns.filter(p => {
  const pattern = p.pattern;
  // Detect patterns that match almost anything
  return (
    pattern.includes('[A-Za-z0-9\\-]{20,200}') || // BEAM
    pattern.includes('[A-Za-z0-9]{20,}') ||
    pattern === '^[A-Za-z0-9]+$'
  );
});

if (genericPatterns.length > 0) {
  console.log(`⚠️  Found ${genericPatterns.length} overly generic pattern(s):`);
  genericPatterns.forEach(p => {
    console.log(`   - ${p.name}: ${p.pattern}`);
  });
  console.log('\n   These patterns will match almost any string!\n');
}

process.exit(hasConflicts ? 1 : 0);
