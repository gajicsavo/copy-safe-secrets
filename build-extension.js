/**
 * Build script for Copy-Safe Secrets Chrome Extension
 * Handles bundling of content scripts, background worker, and popup
 */

import { build } from 'vite';
import { copyFileSync, mkdirSync, existsSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

async function buildExtension() {
  console.log('🔨 Building Copy-Safe Secrets Extension...\n');

  try {
    // Build popup (main bundle with React)
    console.log('📦 Building popup UI...');
    await build({
      configFile: resolve(__dirname, 'vite.config.js'),
      build: {
        rollupOptions: {
          input: {
            popup: resolve(__dirname, 'index.html')
          }
        }
      }
    });

    // Build content script
    console.log('📦 Building content script...');
    await build({
      configFile: false,
      build: {
        outDir: 'dist',
        emptyOutDir: false,
        lib: {
          entry: resolve(__dirname, 'src/content/content.js'),
          name: 'content',
          formats: ['iife'],
          fileName: () => 'content.js'
        },
        rollupOptions: {
          output: {
            inlineDynamicImports: true
          }
        }
      }
    });

    // Build background service worker
    console.log('📦 Building background service worker...');
    await build({
      configFile: false,
      build: {
        outDir: 'dist',
        emptyOutDir: false,
        lib: {
          entry: resolve(__dirname, 'src/background/background.js'),
          name: 'background',
          formats: ['iife'],
          fileName: () => 'background.js'
        },
        rollupOptions: {
          output: {
            inlineDynamicImports: true
          }
        }
      }
    });

    // Copy static files
    console.log('📋 Copying static files...');
    const distDir = resolve(__dirname, 'dist');
    const publicDir = resolve(__dirname, 'public');

    // Ensure dist directory exists
    if (!existsSync(distDir)) {
      mkdirSync(distDir, { recursive: true });
    }

    // Copy manifest
    copyFileSync(
      resolve(publicDir, 'manifest.json'),
      resolve(distDir, 'manifest.json')
    );

    // Copy content.css
    copyFileSync(
      resolve(__dirname, 'src/content/content.css'),
      resolve(distDir, 'content.css')
    );

    // Copy icons (if they exist, otherwise create placeholders)
    const icons = ['icon-16.png', 'icon-48.png', 'icon-128.png'];
    icons.forEach(icon => {
      const srcPath = resolve(publicDir, icon);
      if (existsSync(srcPath)) {
        copyFileSync(srcPath, resolve(distDir, icon));
      }
    });

    console.log('\n✅ Extension built successfully!');
    console.log('📁 Output directory: dist/');
    console.log('\n📌 To load the extension:');
    console.log('   1. Open Chrome and navigate to chrome://extensions/');
    console.log('   2. Enable "Developer mode"');
    console.log('   3. Click "Load unpacked"');
    console.log('   4. Select the "dist" folder\n');

  } catch (error) {
    console.error('❌ Build failed:', error);
    process.exit(1);
  }
}

buildExtension();
