#!/usr/bin/env node
/**
 * Crypto Pattern Curation Tool
 * Choose which crypto patterns to keep
 */

const fs = require('fs');
const path = require('path');
const readline = require('readline');

const configPath = path.join(__dirname, '../config/default-patterns.json');
let patterns = JSON.parse(fs.readFileSync(configPath, 'utf8'));

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

console.log('\n🔧 Crypto Pattern Curation Tool\n');
console.log('Choose your preferred strategy:\n');
console.log('1. Keep ONLY major cryptocurrencies (BTC, ETH, DOGE, SOL, etc.) - RECOMMENDED');
console.log('2. Disable ALL crypto patterns (keep only API/token patterns)');
console.log('3. Keep EVERYTHING (current state - has conflicts)');
console.log('4. Custom - I\'ll choose manually\n');

rl.question('Enter your choice (1-4): ', (answer) => {
  const choice = parseInt(answer);

  switch (choice) {
    case 1:
      keepMajorCryptos();
      break;
    case 2:
      disableAllCryptos();
      break;
    case 3:
      console.log('\n✅ No changes made. Keeping everything.');
      break;
    case 4:
      console.log('\n📝 Manual curation:');
      console.log('   Edit config/default-patterns.json');
      console.log('   Set "enabled": false for patterns you don\'t want');
      break;
    default:
      console.log('\n❌ Invalid choice. No changes made.');
  }

  rl.close();
});

function keepMajorCryptos() {
  console.log('\n🎯 Keeping only major cryptocurrencies...\n');

  const majorCryptos = [
    // Top cryptocurrencies by market cap
    'BTC', 'BTC-MAIN',
    'ETH', 'ETH-MAIN', 'ETH-ARBITRUM', 'ETH-BASECHAIN', 'ETH-OP',
    'EVM Address', // All EVM chains
    'DOGE', 'DOGE-MAIN',
    'SOL', 'SOL-MAIN',
    'LTC', 'LTC-MAIN',
    'BCH', 'BCH-MAIN',
    'XRP', 'XRP-MAIN',
    'ADA', 'ADA-MAIN',
    'DOT',
    'AVAX', 'AVAX-CCHAIN',
    'MATIC', 'POL',
    'BNB', 'BNB-BSC',
    'USDT', 'USDT-ERC20', 'USDT-BEP20',
    'USDC', 'USDC-ERC20', 'USDC-BEP20',
  ];

  let keptCount = 0;
  let disabledCount = 0;

  patterns = patterns.map(p => {
    // Keep all API/token patterns
    if (p.category === 'payment' || p.category === 'cloud' || p.category === 'vcs' ||
        p.category === 'ai' || p.category === 'email' || p.category === 'communication' ||
        p.category === 'package' || p.category === 'auth' || p.category === 'database' ||
        p.category === 'chat' || p.category === 'generic') {
      keptCount++;
      return p;
    }

    // For crypto patterns, keep only major ones
    if (p.category === 'crypto') {
      if (majorCryptos.some(major => p.name.includes(major) || major.includes(p.name))) {
        keptCount++;
        return { ...p, enabled: true };
      } else {
        disabledCount++;
        return { ...p, enabled: false };
      }
    }

    return p;
  });

  fs.writeFileSync(configPath, JSON.stringify(patterns, null, 2));

  console.log(`✅ Done!\n`);
  console.log(`   Kept: ${keptCount} patterns (API/tokens + major cryptos)`);
  console.log(`   Disabled: ${disabledCount} obscure crypto tokens\n`);
  console.log('   Run "npm run build" to apply changes.\n');
}

function disableAllCryptos() {
  console.log('\n🚫 Disabling ALL crypto patterns...\n');

  let keptCount = 0;
  let disabledCount = 0;

  patterns = patterns.map(p => {
    // Keep only API/token patterns
    if (p.category === 'payment' || p.category === 'cloud' || p.category === 'vcs' ||
        p.category === 'ai' || p.category === 'email' || p.category === 'communication' ||
        p.category === 'package' || p.category === 'auth' || p.category === 'database' ||
        p.category === 'chat' || p.category === 'generic') {
      keptCount++;
      return { ...p, enabled: true };
    }

    // Disable all crypto
    if (p.category === 'crypto') {
      disabledCount++;
      return { ...p, enabled: false };
    }

    return p;
  });

  fs.writeFileSync(configPath, JSON.stringify(patterns, null, 2));

  console.log(`✅ Done!\n`);
  console.log(`   Kept: ${keptCount} patterns (API/tokens only)`);
  console.log(`   Disabled: ${disabledCount} crypto patterns\n`);
  console.log('   Your extension now focuses on API keys and tokens only.\n');
  console.log('   Run "npm run build" to apply changes.\n');
}
