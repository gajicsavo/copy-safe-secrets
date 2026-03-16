/**
 * Pattern Loader - Loads default patterns from config
 */

import defaultPatternsData from '../../config/default-patterns.json';

/**
 * Load and convert default patterns from JSON to runtime format
 * @returns {Array} Array of pattern objects with RegExp instances
 */
export function loadDefaultPatterns() {
  return defaultPatternsData
    .filter(p => p.enabled !== false)
    .map(p => {
      try {
        const flags = p.regexFlags || 'g';
        return {
          name: p.name,
          website: p.website || '',
          pattern: new RegExp(p.pattern, flags),
          category: p.category,
          severity: p.severity,
          contextRequired: p.contextRequired || false
        };
      } catch (error) {
        console.error(`[Pattern Loader] Invalid pattern: ${p.name}`, error);
        return null;
      }
    })
    .filter(p => p !== null);
}

/**
 * Get count of default patterns
 * @returns {number} Number of enabled default patterns
 */
export function getDefaultPatternsCount() {
  return defaultPatternsData.filter(p => p.enabled !== false).length;
}

/**
 * Get raw default patterns data (without RegExp conversion)
 * Useful for export/display purposes
 * @returns {Array} Array of raw pattern objects
 */
export function getRawDefaultPatterns() {
  return defaultPatternsData;
}
