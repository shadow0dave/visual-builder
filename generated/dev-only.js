/**
 * DEV-ONLY UTILITIES
 * 
 * This file contains development-only utilities.
 * It should only be loaded in development mode and will be excluded from production builds.
 */

// Check if we're in development mode
const isDev = import.meta?.env?.DEV;

if (!isDev) {
  console.warn('dev-only.js should not be loaded in production!');
}

if (typeof window !== 'undefined') {
  // Trusted preview hosts should be provided in the format "https://example.design.webflow.com"
  window.TRUSTED_PREVIEW_HOSTS = ['https://my-dev-tools.design.webflow.com'];
}