# YouTube Speed Control Extension

A simple Firefox extension to control YouTube video playback speed.

## Installation

1. Open Firefox and go to `about:debugging`
2. Click "This Firefox"
3. Click "Load Temporary Add-on"
4. Select the `manifest.json` file from this directory

## Features

- **Preset speed buttons**: [1x, 1.5x, 2x, 2.5x, 3x]
- **Fine control**: Decrease/increase speed by 0.25 increments
- **Reset button**: Quickly reset to 1x speed
- **Current speed display**: Shows the active playback rate

## Usage

1. Navigate to a YouTube video
2. Click the extension icon in the toolbar
3. Use the popup to control playback speed

## Files

- `manifest.json` - Extension configuration
- `popup.html` - UI layout and styling
- `popup.js` - Popup interaction logic
- `background.js` - Background script
- `icon48.png`, `icon128.png` - Extension icons (placeholders)