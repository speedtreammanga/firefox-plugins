# Firefox Extension Development Guide

## Build/Test Commands
This is a load-and-go extension with no build system:
- Install via Firefox `about:debugging#/runtime/this-firefox` → Load Temporary Add-on → select `manifest.json`
- No compilation, bundling, or testing framework currently set up

## Code Style Guidelines

### JavaScript Patterns
- Use IIFE wrapper: `(function() { 'use strict'; })()`
- ES6+ features preferred (const/let, arrow functions, template literals)
- Vanilla DOM APIs, avoid jQuery
- Event-driven architecture with browser.* APIs

### Naming Conventions
- camelCase for variables and functions
- UPPER_CASE for constants (HINT_CHARS, scrollStep)
- Descriptive function names (generateHintLabels, getClickableElements)

### Extension Development
- Manifest V2 (consider migrating to V3)
- Content scripts for DOM manipulation
- Background scripts for tab management
- Use browser.* APIs for WebExtensions compatibility

### Error Handling
- Minimal explicit error handling
- Basic null checks: `if (activeElement && ...)`
- Rely on browser APIs failing gracefully

## File Structure
- `manifest.json` - Extension configuration and permissions
- `content.js` - Main user interaction and DOM manipulation
- `background.js` - Tab management and command handling
- `hints.css` - Hint overlay styling
- `README.md` - Keyboard shortcuts documentation